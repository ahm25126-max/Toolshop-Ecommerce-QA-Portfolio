import { test, expect, type Page } from '@playwright/test';

const BASE_URL = 'https://practicesoftwaretesting.com/';

async function openHammerProduct(page: Page) {
  await page.goto(BASE_URL);

  const searchInput = page.getByPlaceholder('Search');
  await searchInput.fill('Hammer');
  await searchInput.press('Enter');

  const productLink = page.locator('a').filter({
    hasText: /Hammer/i
  }).first();

  await expect(productLink).toBeVisible();
  await productLink.click();
}

async function addHammerToCart(page: Page) {
  await openHammerProduct(page);

  await page.getByRole('button', {
    name: /add to cart/i
  }).click();

  await expect(
    page.getByText(/product added|added to cart/i)
  ).toBeVisible();
}

async function openCartWithHammer(page: Page) {
  await addHammerToCart(page);

  await page.locator('a[href="/checkout"]').click();
  await expect(page).toHaveURL(/\/checkout/);
}


// ==========================================
// TC-001: Verify Homepage Loading
// ==========================================

test('TC-001 - Verify Homepage Loading', async ({ page }) => {
  await page.goto(BASE_URL);

  await expect(page).toHaveTitle(/Practice Software Testing/i);
  await expect(page).toHaveURL(/practicesoftwaretesting\.com/);
  await expect(page.locator('body')).toBeVisible();
});


// ==========================================
// TC-002: Verify Product Search
// ==========================================

test('TC-002 - Verify Product Search', async ({ page }) => {
  await page.goto(BASE_URL);

  const searchInput = page.getByPlaceholder('Search');
  await searchInput.fill('Hammer');
  await searchInput.press('Enter');

  await expect(
    page.getByText('Hammer', { exact: false }).first()
  ).toBeVisible();
});


// ==========================================
// TC-003: Verify Product Details
// ==========================================

test('TC-003 - Verify Product Details', async ({ page }) => {
  await openHammerProduct(page);

  await expect(page).toHaveURL(/\/product\/[A-Z0-9]+/);

  await expect(
    page.getByRole('button', { name: /add to cart/i })
  ).toBeVisible();
});


// ==========================================
// TC-004: Add Product to Cart
// ==========================================

test('TC-004 - Add Product to Cart', async ({ page }) => {
  await addHammerToCart(page);
});


// ==========================================
// TC-005: Update Cart Quantity
// ==========================================

test('TC-005 - Update Cart Quantity', async ({ page }) => {
  await openCartWithHammer(page);

  const quantityInput = page.locator('input[type="number"]');

  await expect(quantityInput).toHaveValue('1');

  await quantityInput.fill('2');
  await quantityInput.press('Tab');

  await expect(quantityInput).toHaveValue('2');
  await expect(page.locator('body')).toContainText('$26.82');
});


// ==========================================
// TC-006: Verify Maximum Cart Quantity
// ==========================================

test('TC-006 - Verify Maximum Cart Quantity', async ({ page }) => {
  await openCartWithHammer(page);

  const quantityInput = page.locator('input[type="number"]');

  await quantityInput.fill('99');
  await quantityInput.press('Tab');
  await expect(quantityInput).toHaveValue('99');

  await quantityInput.fill('100');
  await quantityInput.press('Tab');

  await expect(quantityInput).toHaveValue('99');
  await expect(page.locator('body')).toContainText(
    'You can order at most 99 of this product.'
  );
});


// ==========================================
// TC-007: Verify Minimum Cart Quantity
// ==========================================

test('TC-007 - Verify Minimum Cart Quantity', async ({ page }) => {
  await openCartWithHammer(page);

  const quantityInput = page.locator('input[type="number"]');

  await quantityInput.fill('0');
  await quantityInput.press('Tab');

  await expect(quantityInput).toHaveValue('1');
});


// ==========================================
// TC-008: Inspect Negative Cart Quantity
// ==========================================

test('TC-008 - Inspect Negative Cart Quantity', async ({ page }) => {
  await openCartWithHammer(page);

  const quantityInput = page.locator('input[type="number"]');

  await quantityInput.fill('-5');
  await quantityInput.press('Tab');

  console.log(
    'Quantity after trying -5:',
    await quantityInput.inputValue()
  );

  console.log(
    'Cart after trying -5:',
    (await page.locator('body').innerText()).slice(0, 1200)
  );
});


// ==========================================
// TC-009: Inspect Empty Cart Quantity
// ==========================================



test('TC-009 - Verify Minimum Quantity After Clearing', async ({ page }) => {
  await openCartWithHammer(page);

  const quantityInput = page.locator('input[type="number"]');

  await quantityInput.fill('');

  console.log(
    'Quantity before leaving input:',
    await quantityInput.inputValue()
  );

  await quantityInput.press('Tab');

  await expect(quantityInput).toHaveValue('1');

  console.log(
    'Quantity after leaving input:',
    await quantityInput.inputValue()
  );
});

// ==========================================
// TC-010: Sort Products by Name Z to A
// ==========================================

test('TC-010 - Sort Products by Name Z to A', async ({ page }) => {
  await page.goto(BASE_URL);

  const sortSelect = page.getByLabel('sort');
  await sortSelect.selectOption('name,desc');

  const productNames = page.locator('a[href^="/product/"] h5');
  await expect(productNames.first()).toBeVisible();

  const getProductNames = async () =>
    (await productNames.allTextContents()).map(name => name.trim());

  await expect.poll(async () => {
    const names = await getProductNames();
    const sortedNames = [...names].sort((a, b) =>
      b.localeCompare(a, undefined, { sensitivity: 'base' })
    );

    return JSON.stringify(names) === JSON.stringify(sortedNames);
  }).toBe(true);

  console.log('Products sorted Z to A:', await getProductNames());
});


// ==========================================
// TC-011: Sort Products by Price Low to High
// ==========================================

test('TC-011 - Sort Products by Price Low to High', async ({ page }) => {
  await page.goto(BASE_URL);

  const sortSelect = page.getByLabel('sort');
  await sortSelect.selectOption('price,asc');

  const productLinks = page.locator('a[href^="/product/"]');
  await expect(productLinks.first()).toBeVisible();

  const getProductPrices = async () =>
    productLinks.evaluateAll(links =>
      links.map(link => {
        const match = (link.textContent ?? '').match(/\$([\d,]+(?:\.\d{1,2})?)/);
        return match
          ? Number(match[1].replace(/,/g, ''))
          : Number.NaN;
      })
    );

  await expect.poll(async () => {
    const prices = await getProductPrices();

    return prices.length > 0
      && prices.every(Number.isFinite)
      && prices.every((price, index) =>
        index === 0 || prices[index - 1] <= price
      );
  }).toBe(true);

  console.log(
    'Product prices sorted low to high:',
    await getProductPrices()
  );
});
// ==========================================
// TC-012: Sort Products by Price High to Low
// ==========================================

test('TC-012 - Sort Products by Price High to Low', async ({ page }) => {
  await page.goto(BASE_URL);

  const sortSelect = page.getByLabel('sort');
  await sortSelect.selectOption('price,desc');

  const productLinks = page.locator('a[href^="/product/"]');
  await expect(productLinks.first()).toBeVisible();

  const getProductPrices = async () =>
    productLinks.evaluateAll(links =>
      links.map(link => {
        const match = (link.textContent ?? '').match(/\$([\d,]+(?:\.\d{1,2})?)/);
        return match
          ? Number(match[1].replace(/,/g, ''))
          : Number.NaN;
      })
    );

  await expect.poll(async () => {
    const prices = await getProductPrices();

    return prices.length > 0
      && prices.every(Number.isFinite)
      && prices.every((price, index) =>
        index === 0 || prices[index - 1] >= price
      );
  }).toBe(true);

  console.log(
    'Product prices sorted high to low:',
    await getProductPrices()
  );
});
// ==========================================
// TC-012: Verify Product Sorting
// ==========================================

test('TC-012 - Sort by Price High to Low and Name A to Z', async ({ page }) => {
  await page.goto(BASE_URL);

  const sortSelect = page.getByLabel('sort');
  const productLinks = page.locator('a[href^="/product/"]');

  // Sort products by price from high to low
  await sortSelect.selectOption('price,desc');
  await expect(productLinks.first()).toBeVisible();

  const getProductPrices = async () =>
    productLinks.evaluateAll(links =>
      links.map(link => {
        const match = (link.textContent ?? '').match(/\$([\d,]+(?:\.\d{1,2})?)/);
        return match
          ? Number(match[1].replace(/,/g, ''))
          : Number.NaN;
      })
    );

  await expect.poll(async () => {
    const prices = await getProductPrices();

    return prices.length > 0
      && prices.every(Number.isFinite)
      && prices.every((price, index) =>
        index === 0 || prices[index - 1] >= price
      );
  }).toBe(true);

  console.log('Prices sorted high to low:', await getProductPrices());

  // Sort products by name from A to Z
  await sortSelect.selectOption('name,asc');

  const productNames = page.locator('a[href^="/product/"] h5');
  await expect(productNames.first()).toBeVisible();

  const getProductNames = async () =>
    (await productNames.allTextContents()).map(name => name.trim());

  await expect.poll(async () => {
    const names = await getProductNames();
    const sortedNames = [...names].sort((a, b) =>
      a.localeCompare(b, undefined, { sensitivity: 'base' })
    );

    return JSON.stringify(names) === JSON.stringify(sortedNames);
  }).toBe(true);

  console.log('Names sorted A to Z:', await getProductNames());
});
// ==========================================
// TC-013: Sort Hammer Category by Price Low to High
// ==========================================

test('TC-013 - Sort Hammer Category by Price Low to High', async ({ page }) => {
  await page.goto(BASE_URL);

  // Filter products by the Hammer category
  const hammerFilter = page.getByRole('checkbox', { name: 'Hammer' });
  await hammerFilter.check();
  await expect(hammerFilter).toBeChecked();

  const productLinks = page.locator('a[href^="/product/"]');

  const getProductNames = async () =>
    productLinks.locator('h5').allTextContents()
      .then(names => names.map(name => name.trim()));

  await expect.poll(async () => {
    const names = await getProductNames();
    return names.length > 0 && names.every(name => /hammer/i.test(name));
  }).toBe(true);

  // Sort the Hammer products by price from low to high
  await page.getByLabel('sort').selectOption('price,asc');

  const getProductPrices = async () =>
    productLinks.evaluateAll(links =>
      links.map(link => {
        const match = (link.textContent ?? '').match(/\$([\d,]+(?:\.\d{1,2})?)/);
        return match
          ? Number(match[1].replace(/,/g, ''))
          : Number.NaN;
      })
    );

  await expect.poll(async () => {
    const prices = await getProductPrices();

    return prices.length > 0
      && prices.every(Number.isFinite)
      && prices.every((price, index) =>
        index === 0 || prices[index - 1] <= price
      );
  }).toBe(true);

  console.log('Hammer products sorted low to high:', await getProductPrices());
});
// ==========================================
// TC-014: Filter and Sort Hammer Products by Price
// ==========================================

test('TC-014 - Filter Hammer Products from $1 to $13 and Sort Low to High', async ({ page }) => {
  test.setTimeout(120000);

  await page.goto(BASE_URL);

  // Filter products by the Hammer category
  const hammerFilter = page.getByRole('checkbox', { name: 'Hammer' });
  await hammerFilter.check();
  await expect(hammerFilter).toBeChecked();

  // The minimum price defaults to 1
  const minPriceSlider = page.getByRole('slider').nth(0);
  const maxPriceSlider = page.getByRole('slider').nth(1);

  await expect(minPriceSlider).toHaveAttribute('aria-valuenow', '1');

  // Drag the maximum price handle to 13
  const sliderTrack = page.locator(
    '.ngx-slider-bar-wrapper.ngx-slider-full-bar'
  );

  await sliderTrack.scrollIntoViewIfNeeded();

  const trackBox = await sliderTrack.boundingBox();
  const handleBox = await maxPriceSlider.boundingBox();

  if (!trackBox || !handleBox) {
    throw new Error('Could not locate the price range slider.');
  }

  const rangeMin = Number(
    await maxPriceSlider.getAttribute('aria-valuemin')
  );
  const rangeMax = Number(
    await maxPriceSlider.getAttribute('aria-valuemax')
  );

  const sliderTravel = trackBox.width - handleBox.width;
  const stepSize = sliderTravel / (rangeMax - rangeMin);

  const targetX =
    trackBox.x
    + ((13 - rangeMin) / (rangeMax - rangeMin)) * sliderTravel
    + handleBox.width / 2
    + stepSize / 2;

  const handleY = handleBox.y + handleBox.height / 2;

  await page.mouse.move(
    handleBox.x + handleBox.width / 2,
    handleY
  );
  await page.mouse.down();
  await page.mouse.move(targetX, handleY, { steps: 4 });
  await page.mouse.up();

  await expect(minPriceSlider).toHaveAttribute('aria-valuenow', '1');
  await expect(maxPriceSlider).toHaveAttribute('aria-valuenow', '13');

  // Sort the filtered products by price from low to high
  await page.getByLabel('sort').selectOption('price,asc');

  const productLinks = page.locator('a[href^="/product/"]');

  const getProducts = async () =>
    productLinks.evaluateAll(links =>
      links.map(link => {
        const name = link.querySelector('h5')?.textContent?.trim() ?? '';
        const match = (link.textContent ?? '').match(
          /\$([\d,]+(?:\.\d{1,2})?)/
        );

        return {
          name,
          price: match
            ? Number(match[1].replace(/,/g, ''))
            : Number.NaN
        };
      })
    );

  await expect.poll(async () => {
    const products = await getProducts();

    return products.length > 0
      && products.every(product =>
        /hammer/i.test(product.name)
        && Number.isFinite(product.price)
        && product.price >= 1
        && product.price <= 13
      )
      && products.every((product, index) =>
        index === 0 || products[index - 1].price <= product.price
      );
  }).toBe(true);

  console.log(
    'Hammer products from $1 to $13, sorted low to high:',
    await getProducts()
  );
});
// ==========================================
// TC-015: Navigate to the Next Product Page
// ==========================================

test('TC-015 - Navigate to the Next Product Page', async ({ page }) => {
  await page.goto(BASE_URL);

  const productLinks = page.locator('a[href^="/product/"]');
  await expect(productLinks.first()).toBeVisible();

  const firstProductOnPageOne =
    await productLinks.first().getAttribute('href');

  await page.getByRole('button', { name: 'Page-2' }).click();

  await expect.poll(async () =>
    productLinks.first().getAttribute('href')
  ).not.toBe(firstProductOnPageOne);

  console.log(
    'First product on page 2:',
    await productLinks.first().innerText()
  );
});
// ==========================================
// TC-016: Search for a Product with No Results
// ==========================================

test('TC-016 - Search for a Product with No Results', async ({ page }) => {
  await page.goto(BASE_URL);

  const searchInput = page.getByPlaceholder('Search');
  await searchInput.fill('Ahmed');
  await searchInput.press('Enter');

  await expect(
    page.locator('a[href^="/product/"]')
  ).toHaveCount(0);
});
// ==========================================
// TC-017: Filter Products by Brand
// ==========================================

test('TC-017 - Filter Products by ForgeFlex Tools Brand', async ({ page }) => {
  await page.goto(BASE_URL);

  const brandFilter = page.getByRole('checkbox', {
    name: 'ForgeFlex Tools'
  });

  await brandFilter.check();
  await expect(brandFilter).toBeChecked();

  const productLinks = page.locator('a[href^="/product/"]');
  await expect(productLinks.first()).toBeVisible();
  await productLinks.first().click();

  await expect(page).toHaveURL(/\/product\//);
  await expect(page.locator('body')).toContainText('ForgeFlex Tools');
});
// ==========================================
// TC-018: Filter Eco-Friendly Products
// ==========================================

test('TC-018 - Filter Eco-Friendly Products', async ({ page }) => {
  await page.goto(BASE_URL);

  const ecoFriendlyFilter = page.getByRole('checkbox', {
    name: 'Show only eco-friendly products'
  });

  await ecoFriendlyFilter.check();
  await expect(ecoFriendlyFilter).toBeChecked();

  const productLinks = page.locator('a[href^="/product/"]');

  await expect.poll(async () => {
    const productCards = await productLinks.allInnerTexts();

    return productCards.length > 0
      && productCards.every(card => /\bECO\b/.test(card));
  }).toBe(true);

  console.log(
    'Eco-friendly products:',
    await productLinks.locator('h5').allTextContents()
  );
});
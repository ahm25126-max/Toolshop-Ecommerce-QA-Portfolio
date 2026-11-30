# Application Analysis

## 1. Application Information

- **Application Name:** Practice Software Testing - Toolshop
- **Application Type:** E-Commerce Web Application
- **Application URL:** https://practicesoftwaretesting.com/
- **API Documentation:** https://api.practicesoftwaretesting.com/api/documentation

## 2. Application Purpose

An online shopping application that allows customers to browse products, manage shopping carts, and place orders.

## 3. Application Modules

- Home Page
- Product Listing
- Product Details
- Search and Filters
- User Registration
- User Login
- Shopping Cart
- Checkout
- User Account
- Orders

## 4. User Roles

- Guest User
- Registered Customer
- Administrator

## 5. Testing Scope

- Functional Testing
- UI Testing
- Negative Testing
- API Testing
- Authentication Testing
- Authorization Testing
- Regression Testing
- Automation Testing

## 6. Testing Progress

| Testing Area | Status |
|---|---|
| Playwright UI Automation | Completed |
| API Testing | Completed |

## 7. Initial Observations

### Product Information

- Products display names and prices.
- Product details can be opened.

### Search

- No autocomplete suggestions appear while typing.
- The application requires at least 3 characters to submit a search.
- Queries with fewer than 3 characters are silently ignored without a visible validation message.
- Search results for a valid query should be checked against the minimum-length boundary.

### Sorting Options

The following sorting options are available:

- Name (A to Z)
- Name (Z to A)
- Price (High to Low)
- Price (Low to High)
- CO₂ Rating (A to E)
- CO₂ Rating (E to A)

Name sorting and price sorting were verified through Playwright automation, including price sorting from high to low.

### Filters

- Price Range
- Category
- Brand
- Sustainability

### Favorites

- Guest users cannot add products to Favorites.
- Registered users can add products to Favorites after login.
- Favorites functionality works after successful authentication.

**Status:** Working as observed.

## 8. Logged Bug

### BUG-001: Search Silently Ignores Queries Shorter Than 3 Characters

- **Module:** Search and Filters
- **Severity:** low
- **Priority:** Low
- **Status:** Open
- **Linked Test Case:** SR_005 with Fewer Than 3 Characters

**Precondition:** The Toolshop homepage is open.

**Steps to Reproduce:**

1. Enter a one- or two-character query, such as `Ha`, in the Search field.
2. Click Search or press Enter.
3. Observe the page.

**Actual Result:** The search is not submitted, and no validation message is displayed.

**Expected Result:** The search should not be submitted, and a clear message should tell the user that at least 3 characters are required.

The application source enforces a 3-character minimum and stops submission when the query is invalid. The search template does not display a validation message beside the field. [Search validation logic](https://github.com/testsmith-io/practice-software-testing/blob/main/sprint5/UI/src/app/products/overview/overview.component.ts) · [Search form template](https://github.com/testsmith-io/practice-software-testing/blob/main/sprint5/UI/src/app/products/overview/overview.component.html)

## 9. Product Details Exploration

| ID | Feature | Observation | Status |
|---|---|---|---|
| PD01 | Product Name | Product name is displayed | Passed |
| PD02 | Product Image | Product image is displayed | Passed |
| PD03 | Product Price | Product price is displayed | Passed |
| PD04 | Description | Product description is displayed | Passed |
| PD05 | Category | Product category is displayed | Passed |
| PD06 | Brand | Product brand is displayed | Passed |
| PD07 | Quantity | Quantity control is available | Passed |
| PD08 | Add to Cart | Product can be added to the cart | Passed |
| PD09 | Favorites | Favorites behavior was verified | Passed |

## 10. Shopping Cart Exploration

| ID | Feature | Observation | Status |
|---|---|---|---|
| SC01 | Open Cart | Cart page opens | Passed |
| SC02 | Product Details | Cart displays the added product | Passed |
| SC03 | Quantity | Cart displays the product quantity | Passed |
| SC04 | Unit Price | Cart displays the unit price | Passed |
| SC05 | Total Price | Cart calculates the total price | Passed |
| SC06 | Update Quantity | Cart total updates when quantity changes | Passed |
| SC07 | Remove Item | Cart item can be removed | Passed |
| SC08 | Multiple Products | Cart supports multiple products | Passed |
| SC09 | Empty Cart | Empty cart state was checked | Passed |


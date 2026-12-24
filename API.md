# API Design

The back end is Supabase. It provides a REST endpoint for each table, and two custom
database functions handle the steps that need extra safety. The app calls them from `src/services`.

Every request sends the project's publishable key. Signed-in requests also send the user's
login token, which the database uses to decide what that person may see or change.

## Custom endpoints

| Endpoint | Who | Receives | Returns |
|---|---|---|---|
| `POST /rest/v1/rpc/place_order` | Signed in | `items`: list of `{ treatId, quantity }`; `delivery`: `{ name, email, phone, address, city, zip, notes }` | The new order's ID |
| `POST /rest/v1/rpc/set_order_status` | Admin | `target_order`, `from_status`, `to_status`, `return_stock` | Nothing |

- `place_order` looks up the prices itself and takes the stock in one step. If anything is sold out, nothing is saved.
- `set_order_status` refuses if the order changed since the admin loaded it, so stock can't be returned twice.

## Accounts

| Endpoint | Receives | Returns |
|---|---|---|
| `POST /auth/v1/signup` | name, email, password | User and login token |
| `POST /auth/v1/token` | email, password | User and login token |
| `POST /auth/v1/logout` | Login token | Nothing |
| `GET /rest/v1/profiles` | User ID | The user's role (customer or admin) |

## Menu, About page, contact info and photos

| Endpoint | Who | Receives | Returns |
|---|---|---|---|
| `GET /rest/v1/treats` | Everyone | – | List of treats |
| `POST /rest/v1/treats` | Admin | name, category, price, stock, and optional details | Nothing |
| `PATCH /rest/v1/treats` | Admin | Treat ID, and only the fields that changed | ID of the changed treat |
| `DELETE /rest/v1/treats` | Admin | Treat ID | ID of the removed treat |
| `GET /rest/v1/about` | Everyone | – | name, title, quote, story, photo |
| `PATCH /rest/v1/about` | Admin | name, title, quote, story, photo | ID of the changed row |
| `GET /rest/v1/contact_info` | Everyone | – | phone, email, reply time, delivery area, hours, social links |
| `PATCH /rest/v1/contact_info` | Admin | phone, email, reply time, delivery area, hours, social links | ID of the changed row |
| `GET /storage/v1/object/public/treat-images/...` | Everyone | File name | The photo |
| `POST /storage/v1/object/treat-images/...` | Admin | A JPEG, 5 MB at most | The file's path |
| `DELETE /storage/v1/object/treat-images` | Admin | File names | The removed files |

## Customer data

| Endpoint | Who | Receives | Returns |
|---|---|---|---|
| `GET /rest/v1/favorites` | Owner | User ID | List of treat IDs |
| `POST /rest/v1/favorites` | Owner | User ID, treat ID | Nothing |
| `DELETE /rest/v1/favorites` | Owner | User ID, treat ID | Nothing |
| `GET /rest/v1/cart_items` | Owner | User ID | List of treat IDs and quantities |
| `POST /rest/v1/cart_items` | Owner | User ID, treat IDs and quantities (adds or updates) | Nothing |
| `DELETE /rest/v1/cart_items` | Owner | User ID, treat IDs | Nothing |
| `GET /rest/v1/orders` | Owner, or admin for all orders | User ID (customers) | Orders with their items, newest first |

"Owner" means the signed-in customer, who can only reach their own rows.

## Contact messages

| Endpoint | Who | Receives | Returns |
|---|---|---|---|
| `POST /rest/v1/contact_messages` | Everyone | name, email, phone (optional), message | Nothing |
| `GET /rest/v1/contact_messages` | Admin | – | List of messages, newest first |
| `PATCH /rest/v1/contact_messages` | Admin | Message ID, `is_answered` | ID of the changed message |

## Errors

| Code | Meaning | What the app does |
|---|---|---|
| `P0001` | A message written by one of the custom functions, such as "Only 1 Pecan Squares left" | Shows it to the user |
| `42501` | Not allowed | Shows a general error message |
| `23505` | Already saved (favorites) | Treats it as success |
| `23503` | The treat no longer exists (cart) | Skips that treat |

## Outside API

`GET https://dummyjson.com/quotes/random` returns a random quote for the Home page.
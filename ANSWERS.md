# Answers

## 1. In the current NestJS backend, orders are stored as an in-memory array in `OrdersService`. If this were evolved into a production QDC system with thousands of orders and concurrent users, what changes would you make to the data access layer and service design, and why?

If this evolved into a production QDC system with thousands of orders and concurrent users, the biggest change I would make is replacing the in-memory array inside `OrdersService` with a persistent database-backed data layer.

The current in-memory approach works well for a coding assignment because it is simple and fast to iterate on, but it would not scale in production since data would reset whenever the server restarts and multiple application instances would not share state.

I would introduce a database such as PostgreSQL and use a repository/data access layer between `OrdersService` and the database. `OrdersService` would continue to own business logic, but instead of directly reading an array it would call repository methods like `findAll`, `findById`, `updateStatus`, etc.

This separation improves maintainability and makes testing easier. It also allows indexing on frequently queried fields like `orderId`, `customerId`, `status`, or `createdAt`, which becomes important with thousands of records.

For concurrent users, I would also think about transactions and locking for operations where multiple updates happen together, such as status changes, billing updates, or delivery completion.

Overall, I would keep the service layer focused on business rules and move persistence concerns into a dedicated repository/database layer.

---

## 2. The `GET /api/orders/:id` endpoint currently returns either an `Order` or an `{ error: string }` object. What are the tradeoffs of this approach, and how would you improve error handling and API design for a real-world POS/ordering API?

Returning either an `Order` or `{ error: string }` from `GET /api/orders/:id` works for a small internal app because it is easy to implement, but it creates ambiguity for API consumers.

The client has to inspect the response body to determine whether it received valid data or an error, instead of relying on HTTP status codes. This makes frontend handling less predictable and harder to scale.

In a real-world POS or ordering API, I would improve this by using proper HTTP semantics.

For example:

* `200 OK` → order found
* `404 Not Found` → order does not exist
* `400 Bad Request` → invalid request format
* `500 Internal Server Error` → unexpected backend failure

In NestJS, I would likely throw built-in exceptions like `NotFoundException` from the service or controller.

That gives a consistent API contract and allows the frontend to handle errors cleanly based on status code instead of custom object shapes.

I would also standardize the error response structure with fields like:

* `message`
* `code`
* `timestamp`

so debugging and monitoring become easier.

---

## 3. The React frontend calls the backend directly with `fetch('http://localhost:3001/api/orders')` inside `useEffect`. If this UI needed to grow into a more complex dashboard (filters, pagination, multiple API calls), how would you structure the frontend code differently to keep it maintainable?

Right now the React frontend fetches orders directly inside `App.tsx` using `fetch(...)` in `useEffect`, which is fine for a small UI.

If the dashboard grows with filters, pagination, sorting, multiple API calls, and more screens, I would separate responsibilities more clearly.

First, I would move API calls into a dedicated layer such as an `api` or `services` folder. For example:

`client/src/api/orders.ts`

This keeps network logic out of UI components.

Then I would keep components focused on rendering and user interaction, while fetching and data transformation are handled elsewhere.

For state management, depending on complexity, I would consider:

* React Query for server state, caching, loading states, refetching
* Context or Zustand for shared UI state
* custom hooks such as `useOrders()`

For example:

* `useOrders()`
* `useOrderSummary()`

This makes components smaller and easier to maintain.

I would also centralize shared types and constants like garment statuses so they are reused consistently across components.

Overall my goal would be separation of:

* data fetching
* UI state
* rendering logic

which keeps the frontend scalable as the dashboard grows.

---

## 4. Orders in QDC involve multiple business workflows (garment processing, delivery, billing, prepaid packages). Given the current `Order` and `Garment` types in `OrdersService`, what potential edge cases or missing fields do you see, and how would you evolve the domain model to better support real-world laundry operations?

Given the current `Order` and `Garment` models, I see several areas where the domain model would likely need to expand for real-world laundry operations.

At the garment level, useful missing fields could include:

* garment type (shirt, saree, suit, jacket, blanket)
* fabric/material
* stain notes
* special care instructions
* urgency/express service
* damage notes before cleaning
* tag/barcode identifier
* quantity

At the order level, additional fields could include:

* billing/payment status
* payment method
* prepaid package reference
* pickup and delivery slot
* assigned staff member
* branch/store location
* invoice number
* customer contact details
* timestamps for each workflow stage

I would also consider status history instead of only current status. For example, storing when a garment moved from `received` → `in_cleaning` → `ready` → `delivered`.

That would help with operational visibility, analytics, SLA tracking, and customer updates.

Real laundry operations often have exceptions such as:

* partially delivered orders
* delayed garments
* lost/damaged items
* garments requiring re-cleaning

so the domain model would likely evolve to capture these operational realities.

---

## 5. Imagine the `OrdersService` methods were initially generated by an AI tool and then lightly edited. What specific risks do you see in relying on AI-generated code in this backend and frontend, and what review/debugging practices would you apply before shipping features to production?

AI-generated code can be very useful for speed, but I would be careful relying on it without review.

Some risks I would watch for include:

* incorrect business logic
* missing edge cases
* inconsistent naming
* duplicated code
* weak error handling
* security issues
* poor performance
* code that “looks correct” but fails in real use

AI can also generate code that fits syntax-wise but does not fully match the domain requirements.

Before shipping to production, I would review it like any human-written code.

My review/debugging process would include:

* reading every changed file manually
* validating logic against requirements
* testing edge cases
* checking API responses manually
* verifying frontend behavior in browser
* running TypeScript/compiler checks
* testing failure scenarios
* checking route behavior and state flow
* reviewing for maintainability and readability

For this assignment, for example, I manually verified:

* order list renders
* status filter works
* empty state renders correctly
* `/api/orders/summary` returns expected JSON

I see AI as a productivity tool for generating drafts faster, but not as a replacement for engineering review and testing.

---

## 6. Suppose the QDC dashboard needs to show a real-time view of garments moving through statuses (e.g., a board that updates when a garment becomes `ready`). With the current REST endpoints and architecture, how would you approach adding near real-time updates, and what tradeoffs would you consider?

For near real-time garment status updates, I would likely add WebSockets on top of the current REST architecture.

REST would still be useful for the initial page load—for example fetching all orders with `GET /api/orders`.

Then WebSockets would push incremental updates whenever a garment status changes.

Example flow:

* frontend loads current orders via REST
* client opens WebSocket connection
* garment status changes in backend
* backend emits event like `garmentStatusUpdated`
* frontend receives update and updates UI state without full page refresh

This would work well for dashboards showing active workflow movement in real time.

The tradeoffs I would consider:

### Pros

* faster updates
* better live operational visibility
* fewer manual refreshes
* better UX for staff dashboards

### Tradeoffs

* more backend complexity
* connection management
* reconnection handling
* scaling websocket connections across multiple instances
* keeping state synchronized

If full WebSockets feel too heavy initially, another simpler option could be short polling or periodic refetching every few seconds.

For a production QDC operations dashboard, though, WebSockets would likely be the best long-term solution for status movement visibility.

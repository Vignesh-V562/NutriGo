### Key Open Decisions:
1. **Authentication Storage Strategy:** Should we store the access token in memory (React state) and the refresh token in an HTTP-only secure cookie, or store both in cookies?

Access Token
    ↓
Memory

Refresh Token
    ↓
HTTP-only Cookie
2. **Validation Library:** Do you prefer using **Zod** or **Joi** for server-side validation?
Visual Comparison
Joi
Request
   │
   ▼
Validation (Joi)
   │
   ▼
Database

TypeScript Interface
      ▲
      │
Written Separately
Zod
Request
   │
   ▼
Validation (Zod)
   │
   ▼
Database

      │
      ▼
TypeScript Type
Generated Automatically
=========
1
### Milestone 1: Custom JWT Auth Lifecycle

We will remove the Firebase authentication dependency and build a custom JWT-based authentication system with standard security practices.

#### [MODIFY] [User.js](file:///d:/MERN-FullStack/NutriGo/models/User.js)
- Add a `passwordHash` field (already exists in schema but needs validation and encryption hook).
- Add helper methods to compare passwords and verify credentials.

#### [NEW] [authMiddleware.js](file:///d:/MERN-FullStack/NutriGo/middleware/authMiddleware.js)
- Implement `protect` middleware to verify the access token from the Authorization header (`Bearer <token>`).
- Implement `restrictTo(...roles)` middleware to enforce Role-Based Access Control (RBAC) (e.g. restrict `/add-restaurant` to `admin` or `restaurantOwner`).

#### [NEW] [authRoutes.js](file:///d:/MERN-FullStack/NutriGo/routes/authRoutes.js)
- `/api/auth/signup`: Validates payload, hashes password with `bcryptjs`, and saves a new user.
- `/api/auth/login`: Verifies user credentials, generates JWT access token and refresh token, and sets the refresh token in an HTTP-only cookie.
- `/api/auth/refresh`: Verifies the refresh token, and issues a new short-lived access token.
- `/api/auth/logout`: Clears the refresh token cookie.

#### [MODIFY] [AuthProvider.jsx](file:///d:/MERN-FullStack/NutriGo/client/src/Login/auth/AuthProvider.jsx)
- Replace Firebase Auth listener (`onAuthChange`) with custom login/logout API requests.
- Configure Axios interceptors (or fetch wrappers) to automatically include the JWT access token in the `Authorization` header and request a new one via `/refresh` if a 401 Unauthorized is returned.

#### [MODIFY] [AuthPage.jsx](file:///d:/MERN-FullStack/NutriGo/client/src/Login/auth/AuthPage.jsx)
- Update registration/login UI flows to post to our backend `/api/auth/signup` and `/api/auth/login` instead of calling Firebase methods.
- Remove Google Sign-in unless we implement custom OAuth on our backend.

---

### Milestone 2: Layered Architecture & Server-side Pagination

We will restructure the backend using a clean architectural pattern: **Router/Controller ➔ Service ➔ Repository ➔ DB Model**.

```
server/
├── routes/          # Express route declarations (Thin, purely HTTP)
├── controllers/     # Extracts params, invokes Service, sends HTTP responses
├── services/        # Business logic, transitions, data calculations
└── repositories/    # Direct Mongoose queries, database indexing logic
```

#### [NEW] [UserRepository.js](file:///d:/MERN-FullStack/NutriGo/repositories/UserRepository.js) & [RestaurantRepository.js](file:///d:/MERN-FullStack/NutriGo/repositories/RestaurantRepository.js)
- Isolate Mongoose queries (`User.find`, `Restaurant.findById`) inside repository layers.

#### [NEW] [RestaurantService.js](file:///d:/MERN-FullStack/NutriGo/services/RestaurantService.js)
- Add business logic for pagination and filtering.
- Implement server-side pagination with query parameters `page`, `limit`, and `search`.
- Build compound indexes on MongoDB collections for optimization.

#### [MODIFY] [RestaurantController.js](file:///d:/MERN-FullStack/NutriGo/routes/RestaurantController.js)
- Turn routes into thin controller mappings delegating logic to the service layer.

---

### Milestone 3: Secure Razorpay Webhooks & HMAC Verification

We will secure payment confirmations using cryptographic verification and event-driven database writes.

#### [MODIFY] [paymentRoutes.js](file:///d:/MERN-FullStack/NutriGo/routes/paymentRoutes.js)
- **Order Creation**: Keep server-side Razorpay order generation.
- **Webhook Endpoint**: Create a `/api/payment/webhook` handler.
- **HMAC Verification**: Verify the request signature using `crypto.createHmac('sha256', process.env.RAZORPAY_WEBHOOK_SECRET)`.
- **Idempotency**: Record processed transaction IDs in a `payments` collection to guarantee we don't process the same webhook event twice.
- **Order Status Update**: Transition order state to `paid` or `failed` inside the webhook transaction, avoiding trusting client-reported payment status.

---

### Milestone 4: Production Hardening, Logging & Testing

#### [NEW] [logger.js](file:///d:/MERN-FullStack/NutriGo/utils/logger.js)
- Set up a structured logger using **Winston** (capturing logs in JSON format with timestamps, logging levels, and log rotation).

#### [NEW] [errorMiddleware.js](file:///d:/MERN-FullStack/NutriGo/middleware/errorMiddleware.js)
- Set up a centralized Express error handler mapping operational errors (validation, database errors, auth failures) into consistent JSON payloads: `{ success: false, message: '...' }`.

#### [NEW] [validation.js](file:///d:/MERN-FullStack/NutriGo/middleware/validationMiddleware.js)
- Request payload validation middleware using **Zod** or **Joi** to validate client inputs before routing to services.

#### [NEW] [.github/workflows/ci.yml](file:///d:/MERN-FullStack/.github/workflows/ci.yml)
- Set up a GitHub Actions workflow file that runs ESLint and runs Jest tests on every pull request.

#### [NEW] Jest Backend Test Suite
- Write integration tests for auth routes, payment webhooks, and restaurant pagination using `jest` and `supertest`.

implementation:
npm install jsonwebtoken bcryptjs cookie-parser
npm install zod winston
npm install --save-dev jest supertest
npm test

### Summary of Completed Milestones
1. **Custom JWT Auth Lifecycle**: Firebase Auth is fully removed and replaced with a custom access/refresh token cycle (stored in Memory + HttpOnly cookies) with bcrypt hashing and RBAC.
2. **Layered Architecture & Pagination**: Codebase is split into Controller ➔ Service ➔ Repository layers, and `/restaurants` supports optimized paginated indexing and fuzzy searches.
3. **Secure Razorpay Integration**: Order checkout is now server-first, and Razorpay webhook events `/api/payment/webhook` are validated using HMAC-SHA256 signatures with idempotency checks.
4. **Hardening**: Winston structured logger, global error handler, Zod request validator, and Github Actions CI configuration are successfully integrated and verified with Jest tests passing!
---
2
1. **Real-time Order Tracking (Socket.io)**: Connects customers, restaurants, and couriers in real-time. Extremely valuable for system design discussions (sticky sessions, Redis adapter).
2. **Order Status State Machine**: A state-machine class/engine to enforce legal status flow (e.g. preventing preparing an order if payment is failed).
3. **Role-Based Access Control (RBAC)**: Fine-grained middleware authorization for Customer, Restaurant Owner, Admin, and Delivery Partner roles.
4. **Secure Razorpay Integration**: Ensuring full compliance, secure webhook capturing, signature validation, and database updates.
5. **Redis Caching**: Cache-aside implementation for hot reads (menus, restaurants) and managing invalidation strategies.
6. **Admin Analytics Dashboard**: MongoDB aggregation pipelines supplying data for dashboard charts (revenue, popular items, funnel states).
7. **Server-side Search & Pagination**: Query parameters, text searches, and database index tuning.
8. **Rate Limiting & Security Hardening**: Distributed rate-limiting (using Redis) and security policies with Helmet/CORS.
9. **Geospatial "Restaurants Near Me"**: Implementing MongoDB `2dsphere` indexes and `$near` queries to find nearby vendors.
10. **Background Jobs & Queue (BullMQ)**: Offloading heavy or third-party tasks (invoice generation, image post-processing) off the request path.
11. **Notification Service**: Building an event-driven notifier (email/SMS) fed by message queues.
12. **Centralized Error Handling & Logging**: Operational error formatting and structured logger output.
13. **Reviews & Ratings**: Relational schemas for reviews, maintaining average calculations on restaurants.
14. **Recommendation System**: Simple aggregate queries ("Popular near you") or basic collaborative filtering.
15. **Idempotent Checkout & Inventory Guard**: Solving concurrency conditions using Mongo transactions/atomic decrements (preventing double checkouts).
=========
# Implementation Plan - Real-time Order Tracking (Socket.io) & Order Status State Machine

We will implement **Feature 1 (Real-time Order Tracking)** and **Feature 2 (Order Status State Machine)** together since they share the same backend routing and state context.

---
## User Review Required
> [!WARNING]
> **Port Binding changes**: Socket.io requires binding to a raw HTTP Server instance. We will update `app.js` to create and listen on an HTTP server via `http.createServer(app)` instead of directly executing `app.listen()`.

---

## Proposed Changes

```mermaid
graph TD
    A[Install socket.io & socket.io-client] --> B[Configure Socket.io Server in app.js]
    B --> C[Implement Order Status State Machine middleware/service]
    C --> D[Add PATCH /api/orders/:orderId/status route]
    D --> E[Create React Live Tracking Page]
    E --> F[Connect Socket.io Client & Test Simulation]
```

### 1. Backend Socket Server Setup & State Machine Validation

#### [MODIFY] [app.js](file:///d:/MERN-FullStack/NutriGo/app.js)
- Wrap `app` in `http.createServer` and initialize Socket.io.
- Add Socket.io handlers:
  - Join a room based on `orderId` when a tracking client connects.
- Expose the `io` instance on the `req` request object so routes can broadcast events.

#### [NEW] [orderStatusMachine.js](file:///d:/MERN-FullStack/NutriGo/utils/orderStatusMachine.js)
- Define states: `Processing`, `Preparing`, `On the way`, `Delivered`.
- Implement `validateTransition(currentStatus, targetStatus)`:
  - Valid transitions:
    - `Processing` ➔ `Preparing`
    - `Preparing` ➔ `On the way`
    - `On the way` ➔ `Delivered`
  - Rejects invalid transitions (e.g. `Processing` ➔ `Delivered`) and returns 400 Bad Request.

#### [MODIFY] [orderRoutes.js](file:///d:/MERN-FullStack/NutriGo/routes/orderRoutes.js)
- Implement `PATCH /api/orders/:orderId/status`:
  - Validates role permissions (e.g., only authorized users/admins can transition state).
  - Runs current status check against the state machine.
  - Updates DB state.
  - Broadcasts `orderStatusUpdated` payload to the order's Socket.io room: `req.io.to(orderId).emit('orderStatusUpdated', { status })`.

---

### 2. Frontend Real-time Integration

#### [NEW] [socket.js](file:///d:/MERN-FullStack/NutriGo/client/src/utils/socket.js)
- Create a single shared Socket.io client instance connecting to your backend server, supporting automatic reconnects.

#### [NEW] [TrackOrder.jsx](file:///d:/MERN-FullStack/NutriGo/client/src/Orders/TrackOrder.jsx) & [TrackOrder.css](file:///d:/MERN-FullStack/NutriGo/client/src/Orders/TrackOrder.css)
- Implement a modern tracking view.
- Displays a visual vertical or horizontal timeline with steps: `Processing` ➔ `Preparing` ➔ `On the way` ➔ `Delivered`.
- Connects to Socket.io and joins room for the order: `socket.emit('joinOrder', orderId)`.
- Listens for `orderStatusUpdated` events and updates UI state dynamically.
- Includes a temporary status changer dropdown/button (for dev testing) that patches the status to let you observe the instant changes.

#### [MODIFY] [OrdersPage.jsx](file:///d:/MERN-FullStack/NutriGo/client/src/Orders/OrdersPage.jsx)
- Update the "Track" button to redirect users to `/track-order/:id`.

#### [MODIFY] [App.jsx](file:///d:/MERN-FullStack/NutriGo/client/src/App.jsx)
- Register the new `/track-order/:id` route.

implementation:
npm install socket.io
npm install socket.io-client


---
# Implementation Plan - Role-Based Access Control (RBAC) & IDOR Security Hardening

We will implement **Feature 3 (Role-Based Access Control)** and secure our Express routes against **IDOR (Insecure Direct Object Reference)** vulnerabilities by validating resource ownership.

---

## User Review Required

> [!IMPORTANT]
> **Enforced Route Protection**: Applying authentication means the client MUST pass the JWT access token in the `Authorization: Bearer <token>` header for all protected endpoints. We have already configured the client-side `api.js` Axios client to handle this automatically.
---

## Open Questions

> [!IMPORTANT]
> - **Self vs. Admin permissions**: For routes like `/users/:id` and `/orders/user/:userId`, we will allow access if the requesting user is either the owner of the resource OR has the `admin` role. Please confirm if this is the desired access behavior.

---

## Proposed Changes

```mermaid
graph TD
    A[Review and Apply protect middleware to routes] --> B[Implement checkOwnership middleware for orders and profiles]
    B --> C[Secure Restaurant creation endpoints with restrictTo]
    C --> D[Secure Food Item creation endpoints with restrictTo]
    D --> E[Secure User queries and order lookups]
```

### 1. Security Middleware Hardening

#### [NEW] [checkOwnership.js](file:///d:/MERN-FullStack/NutriGo/middleware/checkOwnership.js)
- Implement middlewares to secure per-resource access:
  - `checkUserSelfOrAdmin`: Verifies if `req.user._id` matches the route `id` parameter (or if `req.user.role === 'admin'`).
  - `checkOrderOwnership`: Fetches the order by `orderId` and verifies if `order.userId` matches `req.user._id`, or if the user is `admin`, or if they are the `restaurantOwner` associated with `order.restaurantId`.

---

### 2. Route Securing & Role Restrictions

#### [MODIFY] [UserController.js](file:///d:/MERN-FullStack/NutriGo/routes/UserController.js)
- Protect `/users/:id` using `protect` and `checkUserSelfOrAdmin` (prevents IDOR user data leaks).
- Protect `/View-all-users` using `protect` and `restrictTo('admin')` (prevents user lists from leaking to public).

#### [MODIFY] [RestaurantController.js](file:///d:/MERN-FullStack/NutriGo/routes/RestaurantController.js)
- Protect `/add-restaurant` using `protect` and `restrictTo('admin', 'restaurantOwner')`.

#### [MODIFY] [FoodItemController.js](file:///d:/MERN-FullStack/NutriGo/routes/FoodItemController.js)
- Protect `/add-food-item` using `protect` and `restrictTo('admin', 'restaurantOwner')`.

#### [MODIFY] [orderRoutes.js](file:///d:/MERN-FullStack/NutriGo/routes/orderRoutes.js)
- Protect `/orders` (creation) using `protect` (so only authenticated users can check out).
- Protect `/orders/user/:userId` using `protect` and `checkUserSelfOrAdmin`.
- Protect `/order/:orderId` using `protect` and `checkOrderOwnership`.
- Protect `/orders/:orderId/status` using `protect` and `restrictTo('admin', 'restaurantOwner', 'deliveryPartner')`.

---

# Implementation Plan - Feature 5: Redis Caching

We will implement a robust **Cache-Aside Caching Strategy** using Redis for our restaurant listings and food item menus. This reduces MongoDB query overhead for read-heavy operations.

---

## User Review Required

> [!WARNING]
> **Graceful Degradation Policy**: If the Redis server is offline, down, or fails to connect, the application will automatically fall back to querying MongoDB directly. This ensures 100% uptime in environments without Redis.

---

## Open Questions

> [!IMPORTANT]
> - **TTL (Time to Live)**: We propose a default TTL of 3600 seconds (1 hour) for restaurant lists and menu caches. Do you want any specific endpoints to have shorter/longer TTLs?

---

## Proposed Changes

```mermaid
graph TD
    A[Install redis dependency] --> B[Create utils/cache.js helper]
    B --> C[Configure Graceful Fallback check]
    C --> D[Cache RestaurantService GET queries]
    D --> E[Add Invalidation hooks on POST/PATCH/DELETE]
    E --> F[Test with/without Redis running]
```

### 1. Redis Client & Cache Manager Creation

#### [NEW] [cache.js](file:///d:/MERN-FullStack/NutriGo/utils/cache.js)
- Import `redis` and create a client connecting to `process.env.REDIS_URL || 'redis://127.0.0.1:6379'`.
- Listen to connection events: `connect`, `error` (sets a flag `isRedisReady = false`).
- Implement cache wrapper functions:
  - `get(key)`: returns parsed JSON or null. Falls back to null on error.
  - `set(key, value, ttlSeconds)`: stores JSON string with expiry. Falls back to no-op on error.
  - `del(key)`: deletes key. Falls back to no-op on error.
  - `flushAll()`: clears entire cache (useful for global invalidations or tests).

---

### 2. Cache Integration in Service Layer

#### [MODIFY] [RestaurantService.js](file:///d:/MERN-FullStack/NutriGo/services/RestaurantService.js)
- Cache `/restaurants` list queries:
  - Generate a dynamic key based on query filters: `restaurants:list:page=${page}:limit=${limit}:search=${search}:cuisine=${cuisine}`.
  - Check Redis. If hit, return immediately.
  - If miss, query MongoDB, store in Redis with TTL, and return.
- Cache `/restaurants/:id` details:
  - Key: `restaurants:details:${id}`.
- Invalidate cache when changes occur:
  - When `createRestaurant` is called, delete all `restaurants:list:*` keys.

#### [MODIFY] [FoodItemController.js](file:///d:/MERN-FullStack/NutriGo/routes/FoodItemController.js)
- Invalidate menus when `add-food-item` is triggered.
---
npm install redis
npm install --save-dev redis-mock

---
# Implementation Plan - Feature 6: Admin Analytics Dashboard

We will implement an event/stats reporting engine driven by MongoDB Aggregation Pipelines to serve the Admin panel with vital business insights.

---

## User Review Required

> [!IMPORTANT]
> **Strict RBAC Enforcement**: The `/api/admin/analytics` route will be restricted strictly to users with the `admin` role. Unauthorized requests will be rejected with 403 Forbidden.

---

## Proposed Changes

```mermaid
graph TD
    A[Define Aggregation Pipelines in routes/analyticsRoutes.js] --> B[Implement GET /api/admin/analytics endpoint]
    B --> C[Protect route using protect & restrictTo admin]
    C --> D[Integrate routes into app.js]
    D --> E[Write Integration Tests in tests/analytics.test.js]
```

### 1. Backend Analytics Controller

#### [NEW] [analyticsRoutes.js](file:///d:/MERN-FullStack/NutriGo/routes/analyticsRoutes.js)
- Implement `GET /admin/analytics`:
  - Enforces `protect` and `restrictTo('admin')`.
  - Executes four MongoDB aggregation pipelines in parallel using `Promise.all`:
    1. **Key Statistics Summary**: Calculates total revenue (sum of paid orders), total orders count, and average order value.
    2. **Orders by Status**: Aggregates order volume count by status (`Processing`, `Preparing`, `On the way`, `Delivered`).
    3. **Popular Food Items**: Unwinds items array, aggregates quantities sold, sorts descending, and returns top 5.
    4. **Daily Sales (Last 7 Days)**: Groups sales and order counts by calendar date using `$dateToString`.
  - Returns JSON structure: `{ success: true, stats: { summary, statusDistribution, popularItems, dailyTrends } }`.

#### [MODIFY] [app.js](file:///d:/MERN-FullStack/NutriGo/app.js)
- Mount the new `analyticsRoutes` at `/api`.

---
# Implementation Plan - Feature 8: Rate Limiting & Security Hardening

We will implement API protection and request filtering on the backend using rate limiters and standard security HTTP headers.

---

## User Review Required

> [!WARNING]
> **Strict Endpoint limits**: Sensitive endpoints like `/api/auth/login` and `/api/auth/signup` will be limited to 10 requests per 5-minute window per IP to prevent brute-force attacks.

---

## Proposed Changes

```mermaid
graph TD
    A[Install express-rate-limit and helmet] --> B[Configure Helmet in app.js]
    B --> C[Set up Global Rate Limiter in app.js]
    C --> D[Set up Auth Rate Limiter on login/signup routes]
    D --> E[Write Integration Tests in tests/securityHardening.test.js]
```

### 1. Package Installation & Global Setup

#### [MODIFY] [app.js](file:///d:/MERN-FullStack/NutriGo/app.js)
- Import `helmet` and `express-rate-limit`.
- Mount `helmet()` middleware near the top of the Express app definition to set security headers (e.g. X-Content-Type-Options, X-Frame-Options, Content-Security-Policy).
- Configure a global rate limiter:
  - Max 100 requests per 15 minutes per IP.
  - Returns HTTP 429 "Too Many Requests" on breach.
  - Mount it globally: `app.use(globalLimiter)`.

---

### 2. Strict Auth Rate Limiting

#### [MODIFY] [authRoutes.js](file:///d:/MERN-FullStack/NutriGo/routes/authRoutes.js)
- Declare an authentication rate limiter:
  - Max 10 requests per 5 minutes per IP.
- Mount this limiter strictly on `POST /signup` and `POST /login` routes.

---
npm install express-rate-limit helmet

---
# Implementation Plan - Feature 9: Geospatial "Restaurants Near Me"

We will implement Location-Based Proximity Queries using MongoDB **2dsphere Geospatial Indexing** to fetch and sort restaurants near the customer's current coordinates.

---

## User Review Required

> [!CAUTION]
> **MongoDB GeoJSON Coordinate Order**: MongoDB requires GeoJSON coordinates in the order of `[longitude, latitude]`. Swapping these will point queries to completely incorrect geographic locations.

---

## Proposed Changes

```mermaid
graph TD
    A[Upgrade RestaurantSchema with locationGeo Point] --> B[Define 2dsphere index on locationGeo]
    B --> C[Adapt RestaurantService to map coordinates on creation]
    C --> D[Add $near query to getRestaurants API]
    D --> E[Write Integration Tests in tests/geospatial.test.js]
```

### 1. Database Schema Upgrade

#### [MODIFY] [Restaurant.js](file:///d:/MERN-FullStack/NutriGo/models/Restaurant.js)
- Append `locationGeo` field following the GeoJSON Point specification:
  ```javascript
  locationGeo: {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: { type: [Number] } // [lng, lat]
  }
  ```
- Build a geospatial index: `RestaurantSchema.index({ locationGeo: '2dsphere' })`.

---

### 2. Geospatial API Logic

#### [MODIFY] [RestaurantService.js](file:///d:/MERN-FullStack/NutriGo/services/RestaurantService.js)
- Map coordinates in `createRestaurant`:
  - If `location.lat` and `location.lng` are supplied, automatically construct the GeoJSON structure:
    ```javascript
    restaurantData.locationGeo = {
      type: 'Point',
      coordinates: [parseFloat(restaurantData.location.lng), parseFloat(restaurantData.location.lat)]
    };
    ```
- Implement geolocation filters in `getRestaurants`:
  - Accept query parameters `lat`, `lng`, and optional `maxDistance` (meters).
  - If `lat` and `lng` are present, add `$near` constraint:
    ```javascript
    query.locationGeo = {
      $near: {
        $geometry: {
          type: 'Point',
          coordinates: [parseFloat(lng), parseFloat(lat)]
        },
        $maxDistance: parseInt(maxDistance, 10) || 10000 // default 10km radius
      }
    };
    ```
  - *Note: We will adjust our Redis caching key to include `lat`, `lng`, and `maxDistance` to ensure location-based lists are cached correctly without collisions!*

---
Viewed task.md:1-9
Edited task.md
Viewed walkthrough.md:80-110
Viewed walkthrough.md:110-125
Edited walkthrough.md

Here is exactly what we have built to implement **Feature 10 (Background Jobs & Queue)** and **Feature 11 (Notification Service)**:

### 1. The Queue & Worker Manager ([queue.js](file:///d:/MERN-FullStack/NutriGo/utils/queue.js))
We installed `bullmq` and `ioredis` to manage a distributed task queue backed by Redis.
* **The Queue**: Created `notificationQueue` to receive job payloads asynchronously.
* **The Worker**: Instantiated a background worker (`new Worker`) that listens on the queue and executes tasks asynchronously.
* **Automatic Retries**: Configured exponential backoff (retries up to 3 times, waiting 5 seconds, then progressively longer if a task fails due to network issues).
* **Test-Friendly Fallback (Graceful Degradation)**: If Redis is offline or running under unit tests, the system automatically falls back to synchronous inline execution so that builds do not hang.

---

### 2. Event-Driven Notification Triggers
We created three distinct job handlers in [email.js](file:///d:/MERN-FullStack/NutriGo/utils/email.js) and wired them to trigger enqueued jobs automatically:

* **Signup welcome email**:
  - *Triggered in*: [authRoutes.js](file:///d:/MERN-FullStack/NutriGo/routes/authRoutes.js) during `/auth/signup`.
  - *Payload*: `{ email, name }`
  - *Handler*: Sends a welcome notification to the user.

* **Order confirmation email**:
  - *Triggered in*: [orderRoutes.js](file:///d:/MERN-FullStack/NutriGo/routes/orderRoutes.js) on order placement.
  - *Payload*: `{ email, order }`
  - *Handler*: Dispatches a purchase confirmation summary showing items and total price.

* **Live status update alerts**:
  - *Triggered in*: [orderRoutes.js](file:///d:/MERN-FullStack/NutriGo/routes/orderRoutes.js) on order status transitions (`PATCH /orders/:orderId/status`).
  - *Payload*: `{ email, orderId, status }`
  - *Handler*: Sends status updates (e.g. `'Preparing'`, `'On the way'`) corresponding with the state machine.

---

### 3. Automated Test Verification ([queue.test.js](file:///d:/MERN-FullStack/NutriGo/tests/queue.test.js))
Wrote integration tests validating that:
- Welcome jobs are correctly scheduled and call the email notifier helper.
- Order confirmation alerts are correctly processed.
- Proximity status changes enqueue status updates.

npm install bullmq ioredis
-----------
# Implementation Plan - Feature 15: Reviews & Ratings

We will harden our Reviews system by applying strict access validation, order status checks, duplicate submission blocks, and automatic restaurant rating recalculations.

---

## User Review Required

> [!IMPORTANT]
> **Average Rating Auto-Sync**: We will implement a Mongoose post-save hook on the `Review` model that recalculates the average rating for the target restaurant and updates the `Restaurant.rating` field automatically in the database.

---

## Proposed Changes

```mermaid
graph TD
    A[Upgrade Review model with calcAverageRating static] --> B[Hook statics on Review schema post-save]
    B --> C[Protect POST /reviews endpoint]
    C --> D[Enforce Order Delivered and Ownership checks]
    D --> E[Write Integration Tests in tests/reviews.test.js]
```

### 1. Database Hook Aggregations

#### [MODIFY] [Review.js](file:///d:/MERN-FullStack/NutriGo/models/Review.js)
- Implement static method `calcAverageRating(restaurantId)`:
  - Aggregates all reviews matching `restaurantId`.
  - Calculates `$avg` of `$rating`.
  - Updates the corresponding `Restaurant` record's `rating` field (or defaults to `3.5` if no reviews remain).
- Declare post-save hook `reviewSchema.post('save', function() { this.constructor.calcAverageRating(this.restaurantId); })`.

---

### 2. Route Securing & Validation Rules

#### [MODIFY] [reviewRoutes.js](file:///d:/MERN-FullStack/NutriGo/routes/reviewRoutes.js)
- Import `protect` middleware.
- Refactor `POST /reviews`:
  - Verify that the requesting user (`req.user._id`) is the owner of the `orderId` target (`order.userId`).
  - Verify that the order status is `'Delivered'`.
  - Verify that no prior review exists for this `orderId` (blocks duplicate reviews).
  - Automatically populate `userId` and `restaurantId` from the verified order document to prevent payload tampering.
- Refactor `GET /reviews/:restaurantId` to populate user details (name) to render cleanly on client views.

Highlights:
1. Average Rating Auto-Sync: Mongoose post-save hooks that aggregate reviews for the restaurant and automatically update its average rating.
2. Duplicate Blocks: Enforces that a customer can only review a delivered order, can only review their own orders, and can only review once.

---
# Implementation Plan - Features 16 & 17: Recommendation System, Idempotent Checkout, & Inventory Guard

We will implement **Feature 16 (Recommendation System)** and **Feature 17 (Idempotent Checkout & Inventory Guard)** together to complete the backend reliability features.

---

## User Review Required

> [!CAUTION]
> **Stock Attribute Addition**: We will add a `stock` field to the `FoodItem` schema (defaulting to `99`). This enables simulating out-of-stock exceptions during concurrent checkouts.
> **Idempotency Key Header**: Checkout requests (`POST /api/orders`) will inspect a unique `Idempotency-Key` header. If a duplicate key is detected within Mongoose transactions, the server will return the previous response, blocking duplicate billing.

---

## Proposed Changes

```mermaid
graph TD
    A[Add stock to FoodItem Schema] --> B[Implement unique idempotencyKey in Order Schema]
    B --> C[Write atomic stock decrement logic in POST /orders]
    C --> D[Add GET /api/restaurants/recommendations aggregation]
    D --> E[Write Integration Tests in tests/checkout.test.js]
```

### 1. Schema Upgrades & Inventory Controls

#### [MODIFY] [FoodItem.js](file:///d:/MERN-FullStack/NutriGo/models/FoodItem.js)
- Add `stock: { type: Number, default: 99, min: 0 }`.

#### [MODIFY] [Order.js](file:///d:/MERN-FullStack/NutriGo/models/Order.js)
- Add `idempotencyKey: { type: String, unique: true, sparse: true }`.

---

### 2. Transactional Checkout & Recommendation Core

#### [MODIFY] [orderRoutes.js](file:///d:/MERN-FullStack/NutriGo/routes/orderRoutes.js)
- Refactor `POST /orders`:
  - Read `Idempotency-Key` header.
  - If present, check if an Order already exists with this key. If yes, return it immediately without running a new payment checkout.
  - Start a Mongoose Session (`mongoose.startSession()`) to execute checkout inside a transaction:
    - Loop through items and decrement stock atomically using Mongoose `findOneAndUpdate`:
      ```javascript
      const food = await FoodItem.findOneAndUpdate(
        { _id: item.foodItemId, stock: { $gte: item.quantity } },
        { $inc: { stock: -item.quantity } },
        { session }
      );
      if (!food) throw new Error(`Out of stock: ${item.name}`);
      ```
    - Create and save the `Order` linked to the transaction.
    - Commit the transaction.
  - On failure, abort transaction and return 400 Out of Stock / Inconsistent data errors.

#### [NEW] [routes/recommendationRoutes.js](file:///d:/MERN-FullStack/NutriGo/routes/recommendationRoutes.js)
- Expose `GET /api/restaurants/recommendations` (protected):
  - Check user's order history.
  - If order history is present:
    - Group orders by restaurant to extract the user's top-ordered cuisines.
    - Query other restaurants serving those cuisines, sorting by highest rating.
  - If new user (no history):
    - Fallback: return the top-rated restaurants overall.
- Mount this in `app.js`.
Viewed FoodItem.js:1-30
Edited implementation_plan.md


### Highlights:
1. **Atomic Stock Updates**: Enforces race condition protection. If two users click buy on the last stock item, only one succeeds.
2. **Mongoose Transactions**: Multi-document operations are executed within a session. If stock fails, the order creation rolls back.
3. **Idempotency Keys**: Inspects the client header to block double-billing or duplicated orders.
4. **Cuisine recommendations**: Aggregates historic cuisines ordered and recommends matching vendors.

---

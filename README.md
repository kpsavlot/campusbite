# CampusBite - Restaurant Ordering and Delivery Platform

CampusBite is a full-stack web application where customers order food from campus restaurants, restaurant owners manage their menu and orders, and delivery partners deliver the orders. Every user sees only the features and data that belong to their role, and the rules are enforced on the backend, not just hidden in the interface.

- **Frontend:** React.js (Vite)
- **Backend:** FastAPI, containerized with Docker
- **Database:** SQLite, accessed through SQLAlchemy
- **AI:** OpenAI API for customer order insights

> Author: Kalpesh Sanwlot | Course project: Software Engineering with AI

## Table of contents

1. [Features](#features)
2. [Technologies used](#technologies-used)
3. [Project structure](#project-structure)
4. [Run the backend with Docker Compose](#run-the-backend-with-docker-compose)
5. [Run the frontend locally](#run-the-frontend-locally)
6. [Environment variables](#environment-variables)
7. [Database setup](#database-setup)
8. [Demo accounts](#demo-accounts)
9. [Order lifecycle and business rules](#order-lifecycle-and-business-rules)
10. [API documentation](#api-documentation)
11. [Design decisions and limitations](#design-decisions-and-limitations)
12. [Screenshots](#screenshots)

---

## Features

### Customer

- Register and log in
- Browse restaurants (search by name or cuisine) and view their menus
- Search dishes by name and filter by price range
- Cart: add, change quantity, remove (kept in the browser, one restaurant per cart)
- Place an order with a **dummy payment** (no real payment gateway)
- Order history with filters by status and date, and pagination
- Track an order: a step-by-step tracker that refreshes automatically
- Cancel an order while it is still `PLACED`
- Rate and review an order after it is delivered (one review per order)
- Request a return/refund after delivery, with a reason (one request per order)
- **AI order insights:** ask questions about your own order history

### Restaurant owner

- Log in to a dashboard with restaurant statistics: orders by status, revenue, refunds, pending returns, review count, average rating, and top-selling dishes
- Add, edit, and manage dishes, and mark them available or unavailable
- View incoming orders, filtered by status and date, with pagination
- Accept orders and update preparation status (`ACCEPTED`, `PREPARING`, `READY`)
- Assign a delivery partner to a `READY` order
- Approve or reject customer return/refund requests
- See reminders for orders left in `PLACED` or `ACCEPTED` for more than 15 minutes

### Delivery partner

- Log in and see **only the orders assigned to them**
- See the customer's name, phone, and delivery address
- Move an order to `OUT_FOR_DELIVERY` and then `DELIVERED`
- Filter deliveries by status and view a delivery history

### Platform features

- JWT authentication, bcrypt password hashing, and role-based access control (RBAC) with three roles
- Backend authorization on every protected route, including ownership checks (a user can only reach data they are allowed to see)
- An order status state machine: invalid transitions are rejected by the backend
- Dummy payment with a payment ledger and refund records
- Request logging and response-time middleware (`X-Process-Time` header)
- A background task that creates reminder records for stalled orders
- Pagination on every large list
- Responsive React interface for desktop and mobile
- Request validation, error handling, and proper HTTP status codes

---

## Technologies used

| Area | Technology |
|---|---|
| Frontend | React.js, JavaScript (ES6+), React Hooks (`useState`, `useEffect`, `useContext`), React Router DOM, Fetch API, plain CSS |
| Build tool | Vite |
| Backend | Python, FastAPI, Pydantic, SQLAlchemy ORM |
| Authentication | JWT (python-jose), bcrypt (passlib) |
| Database | SQLite (SQL relational database) |
| AI | OpenAI API |
| DevOps | Docker, Docker Compose |
| Version control | Git, GitHub |

---

## Project structure

```
campusbite/
|-- backend/
|   |-- app/
|   |   |-- main.py          FastAPI app, middleware and routes
|   |   |-- seed.py          demo data script
|   |   |-- core/            settings, security (bcrypt, JWT), auth dependencies, pagination
|   |   |-- db/              database engine, session, Base
|   |   |-- models/          SQLAlchemy models and enums
|   |   |-- schemas/         Pydantic request/response schemas
|   |   `-- services/        order state machine, reminders, AI insights
|   |-- Dockerfile
|   |-- requirements.txt
|   `-- .env.example
|-- frontend/
|   |-- src/
|   |   |-- api/             fetch helper (adds the token to requests)
|   |   |-- components/      navbar, layout, pagination, badges, loader
|   |   |-- context/         AuthContext and CartContext
|   |   |-- pages/           one file per screen
|   |   |-- routes/          ProtectedRoute (role-based navigation)
|   |   `-- utils/           helpers and shared constants
|   `-- .env.example
|-- docker-compose.yml
`-- README.md
```

---

## Run the backend with Docker Compose

**Requirements:** [Docker Desktop](https://www.docker.com/products/docker-desktop/) (running).

1. Clone the repository:

   ```bash
   git clone https://github.com/kpsavlot/campusbite.git
   cd campusbite
   ```

2. Create the backend environment file from the template:

   ```bash
   cp backend/.env.example backend/.env
   ```

3. Open `backend/.env` and set a secret for signing login tokens. Generate one with:

   ```bash
   python -c "import secrets; print(secrets.token_hex(32))"
   ```

   Paste the result as `JWT_SECRET=...` (no quotes, no spaces around `=`). To try the AI feature without an OpenAI key, set `AI_MOCK_MODE=true`. See [Environment variables](#environment-variables).

4. Build and start the backend:

   ```bash
   docker compose up --build
   ```

5. In a second terminal, load the demo data:

   ```bash
   docker compose exec backend python -m app.seed
   ```

6. The API is now running:
   - API: http://localhost:8000
   - Interactive documentation: http://localhost:8000/docs
   - Health check: http://localhost:8000/health

**Useful commands**

| Command | What it does |
|---|---|
| `docker compose up -d` | Start in the background |
| `docker compose logs -f backend` | Watch the backend's output |
| `docker compose down` | Stop and remove the container (data is kept) |
| `docker compose down -v` | Stop and also delete the database volume (start fresh) |
| `docker compose up --build` | Rebuild after changing backend code |

Secrets are never baked into the image. `backend/.env` is excluded from the image and from Git, and its values are passed to the container when it starts.

### Optional: run the backend without Docker

Requires Python 3.10 or newer.

```bash
cd backend
python -m venv .venv
# Windows PowerShell: .venv\Scripts\Activate.ps1      macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env     # then edit .env as described above
python -m app.seed
uvicorn app.main:app --reload --port 8000
```

---

## Run the frontend locally

**Requirements:** [Node.js](https://nodejs.org/) 18 or newer. The backend must already be running.

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Open http://localhost:5173.

- `frontend/.env` holds `VITE_API_URL=http://localhost:8000`, the address of the backend. Restart `npm run dev` after changing it.
- The dev server is pinned to port **5173**, because the backend only accepts requests from that address (CORS). If the port is busy, the command fails instead of switching ports.
- To check that the project compiles, run `npm run build`.

---

## Environment variables

### Backend (`backend/.env`)

Copy `backend/.env.example` and fill in the values. Never commit the real `.env` file.

| Variable | Description | Default / example |
|---|---|---|
| `DATABASE_URL` | Database address. Docker Compose overrides it to `sqlite:////data/campusbite.db` (a file on a persistent volume) | `sqlite:///./campusbite.db` |
| `JWT_SECRET` | **Required.** Secret used to sign login tokens. Generate a long random value | (none) |
| `JWT_ALGORITHM` | Token signing algorithm | `HS256` |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | How long a login stays valid | `60` |
| `OPENAI_API_KEY` | OpenAI key for the AI insights feature. Leave empty if you use mock mode | (empty) |
| `OPENAI_MODEL` | OpenAI model used for insights. Use a model available to your account | `gpt-4o-mini` |
| `AI_MOCK_MODE` | `true` returns demo answers built from your real order data, without calling OpenAI | `false` |
| `AI_RATE_LIMIT_PER_MINUTE` | Maximum AI questions per customer per minute | `10` |
| `CORS_ORIGINS` | Allowed frontend addresses | `http://localhost:5173` |
| `REMINDER_AFTER_MINUTES` | How long an order may stay in `PLACED` or `ACCEPTED` before the owner gets a reminder | `15` |
| `REMINDER_CHECK_INTERVAL_SECONDS` | How often the background task looks for stalled orders | `60` |

### Frontend (`frontend/.env`)

| Variable | Description | Default / example |
|---|---|---|
| `VITE_API_URL` | Address of the backend API | `http://localhost:8000` |

---

## Database setup

The application uses **SQLite**, a SQL relational database stored in a single file, accessed through the **SQLAlchemy ORM**. No separate database server and no manual SQL are needed.

- **Tables are created automatically** when the backend starts (`Base.metadata.create_all`).
- **Demo data** is loaded with `python -m app.seed` (inside Docker: `docker compose exec backend python -m app.seed`). The script is safe to run twice: it does nothing if data already exists.
- **Where the file lives:** with Docker, at `/data/campusbite.db` on the `sqlite_data` volume, so data survives container restarts and rebuilds. Without Docker, at `backend/campusbite.db`.
- **Starting fresh:** with Docker, `docker compose down -v` and then seed again. Without Docker, stop the server, delete `backend/campusbite.db`, and seed again.
- There are no migrations. After changing a model, reset the database as described above.

### Tables

| Table | Purpose |
|---|---|
| `users` | Customers, restaurant owners, and delivery partners (role column) |
| `restaurants` | One restaurant per owner |
| `menu_items` | Dishes of a restaurant, with price and availability |
| `orders` | Order header: customer, restaurant, delivery partner, status, total, payment and return status |
| `order_items` | The dishes in an order, with the price at the time of ordering |
| `reviews` | One review per delivered order (unique `order_id`, rating 1 to 5) |
| `payment_ledger` | Payment and refund entries for orders |
| `reminder_logs` | Reminders for owners about stalled orders |

### Relationships

- A customer has many orders; a delivery partner is assigned to many orders.
- A restaurant has many menu items and many orders.
- An order has many order items and many payment ledger entries, and at most one review.
- An owner owns one restaurant.

---

## Demo accounts

Created by the seed script. **The password for every account is `Password@123`.**

| Role | Email | Notes |
|---|---|---|
| Customer | `customer1@campusbite.com` | Also `customer2@...` and `customer3@...` |
| Restaurant owner | `owner1@campusbite.com` | Owns **Spice Garden** |
| Restaurant owner | `owner2@campusbite.com` | Owns **Pizza Corner** |
| Delivery partner | `delivery1@campusbite.com` | Also `delivery2@...` and `delivery3@...` |

New customers can register from the registration page. Restaurant owners and delivery partners are created by the seed script.

---

## Order lifecycle and business rules

```
PLACED -> ACCEPTED -> PREPARING -> READY -> ASSIGNED -> OUT_FOR_DELIVERY -> DELIVERED
   |                                                                            |
CANCELLED                                                                   REFUNDED
```

| From | To | Who can do it |
|---|---|---|
| `PLACED` | `ACCEPTED` | The restaurant owner |
| `PLACED` | `CANCELLED` | The customer who placed the order |
| `ACCEPTED` | `PREPARING` | The restaurant owner |
| `PREPARING` | `READY` | The restaurant owner |
| `READY` | `ASSIGNED` | The restaurant owner, by assigning a delivery partner |
| `ASSIGNED` | `OUT_FOR_DELIVERY` | The assigned delivery partner |
| `OUT_FOR_DELIVERY` | `DELIVERED` | The assigned delivery partner |
| `DELIVERED` | `REFUNDED` | The restaurant owner, by approving a return request |

Any other transition is rejected by the backend. Delivered orders cannot be cancelled.

**Dummy payment:** placing an order sets the payment status to `mock_paid` and writes a `PAYMENT` entry to the payment ledger. No real money is involved.

**Returns and refunds:**

- A customer can request a return only after delivery, and must give a reason.
- Only one return request is allowed per order.
- The owner approves or rejects the request.
- Approving sets the order to `REFUNDED`, the payment status to `refunded`, the return status to `APPROVED`, and adds a `REFUND` entry to the ledger.
- Rejecting sets the return status to `REJECTED`.

**Reminders:** a background task runs every minute. It creates a reminder when an order has been in `PLACED` or `ACCEPTED` for more than 15 minutes without an update, and creates only one reminder per stalled period. Owners see unread reminders on their dashboard.

**AI order insights:** a customer asks a question about their orders. The backend loads **only that customer's** last 50 orders from the database, calculates totals and counts itself, and sends them with the question to the OpenAI API. The customer is identified from the login token, never from the request, so one customer cannot reach another's data. The API key stays in the backend environment. Rate limits, timeouts, and unavailable-service errors return clear messages. Example questions:

- Summarize my last five orders.
- Which of my orders are still not delivered?
- How much did I spend this week?
- Which food items have I ordered most frequently?

---

## API documentation

The full interactive documentation (every endpoint, request body, and response, with a "Try it out" button) is generated by FastAPI:

- **Swagger UI:** http://localhost:8000/docs
- **ReDoc:** http://localhost:8000/redoc

To call protected endpoints in Swagger, log in with `POST /auth/login`, copy the `access_token`, click **Authorize**, and paste it.

All protected requests send the header `Authorization: Bearer <token>`. List endpoints are paginated with `page` and `limit`, and return `items`, `total`, `page`, `limit`, and `pages`.

### Endpoints

**Authentication and health**

| Method | Path | Description |
|---|---|---|
| POST | `/auth/register` | Register a customer |
| POST | `/auth/login` | Log in and receive a JWT |
| GET | `/auth/me` | The logged-in user |
| GET | `/health` | Health check |

**Browsing (any logged-in user)**

| Method | Path | Description |
|---|---|---|
| GET | `/restaurants` | List restaurants (`search`, `page`, `limit`) |
| GET | `/restaurants/{restaurant_id}` | One restaurant |
| GET | `/restaurants/{restaurant_id}/menu` | Menu (`search`, `min_price`, `max_price`, `page`, `limit`) |

**Customer**

| Method | Path | Description |
|---|---|---|
| POST | `/orders` | Place an order (dummy payment) |
| GET | `/orders` | Own order history (`status`, `from_date`, `to_date`, `page`, `limit`) |
| GET | `/orders/{order_id}` | Own order details |
| POST | `/orders/{order_id}/cancel` | Cancel an order (only while `PLACED`) |
| POST | `/orders/{order_id}/review` | Review a delivered order |
| POST | `/orders/{order_id}/return` | Request a return/refund |
| POST | `/ai/insights` | Ask a question about own orders |

**Restaurant owner**

| Method | Path | Description |
|---|---|---|
| GET | `/owner/restaurant` | The owner's restaurant |
| GET | `/owner/menu` | Own menu, including unavailable dishes |
| POST | `/owner/menu` | Add a dish |
| PUT | `/owner/menu/{item_id}` | Update a dish (partial update) |
| PATCH | `/owner/menu/{item_id}/availability` | Mark a dish available or unavailable |
| GET | `/owner/orders` | Orders (`status`, `from_date`, `to_date`, `page`, `limit`) |
| GET | `/owner/orders/{order_id}` | One order |
| PATCH | `/owner/orders/{order_id}/status` | Set `ACCEPTED`, `PREPARING`, or `READY` |
| GET | `/owner/delivery-partners` | Delivery partners available for assignment |
| POST | `/owner/orders/{order_id}/assign` | Assign a delivery partner to a `READY` order |
| GET | `/owner/returns` | Return requests (`return_status`) |
| POST | `/owner/returns/{order_id}/approve` | Approve a return and refund |
| POST | `/owner/returns/{order_id}/reject` | Reject a return |
| GET | `/owner/stats` | Restaurant statistics |
| GET | `/owner/reminders` | Reminders (`unread_only`) |
| PATCH | `/owner/reminders/{reminder_id}/read` | Mark a reminder as read |
| POST | `/owner/reminders/read-all` | Mark all reminders as read |

**Delivery partner**

| Method | Path | Description |
|---|---|---|
| GET | `/delivery/orders` | Assigned orders (`status`; default shows active deliveries) |
| PATCH | `/delivery/orders/{order_id}/status` | Set `OUT_FOR_DELIVERY` or `DELIVERED` |
| GET | `/delivery/history` | Completed deliveries |

### Status codes

| Code | Meaning |
|---|---|
| 200 / 201 | Success / created |
| 400 | Business rule violated (for example an invalid status transition) |
| 401 | Missing, invalid, or expired token |
| 403 | The logged-in role is not allowed to do this |
| 404 | Not found, or it belongs to someone else (the existence of other users' data is not revealed) |
| 409 | Duplicate (for example a second review, or an email already registered) |
| 422 | Validation error in the request |
| 429 | Too many requests (AI rate limit) |
| 502 / 503 / 504 | The AI service is unavailable, unreachable, or timed out |

---

## Design decisions and limitations

- **Authorization is enforced on the backend.** Hiding buttons in the interface is only for convenience. Each route checks the role, and each lookup is limited to the user's own data (their orders, their restaurant, their assigned deliveries).
- **The server decides prices and totals.** The client sends only dish ids and quantities. The price of each dish is saved on the order item at order time, so later menu changes do not change history.
- **Revenue** in the owner statistics counts `DELIVERED` orders only. Cancelled orders earned nothing, and refunded orders returned the money.
- **The ledger is append-only.** A refund adds a new entry instead of editing the original payment.
- **Cancelling** an order does not change its payment status, because the brief defines `refunded` only for approved returns.
- **Roles:** only customers can self-register. Owners (one restaurant each) and delivery partners are created by the seed script.
- **Menu items can be marked unavailable but not deleted**, which keeps old orders intact.
- **The cart** lives in the browser (`localStorage`), as the brief allows basic state management. It holds one restaurant at a time.
- **AI mock mode:** with `AI_MOCK_MODE=true`, answers are generated from the customer's real order data without calling OpenAI, and start with "(demo answer)". Set it to `false` and provide `OPENAI_API_KEY` to use the OpenAI API.
- **AI context** covers the customer's 50 most recent orders. "Spent" excludes cancelled and refunded orders, and a week starts on Monday (UTC).
- **Limitations:** payments are simulated; the AI rate limiter is kept in memory and resets when the server restarts; times are stored in UTC; there are no database migrations; reminders appear on the dashboard only (no email or push notifications).

---

## Screenshots

```
![Login](./docs/login_page.png)
![Restaurant menu](./docs/restaurant_menu_page_page.png)
![Cart](./docs/cart_page.png)
![Customer orders](./docs/customer_orders_page.png)
![Order tracking](./docs/order_tracking_page.png)
![Owner dashboard](./docs/owner_dashboard_page.png)
![Owner orders](./docs/owner_orders_page.png)
![Delivery dashboard](./docs/delivery_dashboard_page.png)
![AI Insight](./docs/ai_insight_page.png)
```
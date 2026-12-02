# ShopRole — Role-Based E-Commerce Platform (MERN)

A full-stack Role-Based E-Commerce web application built with **MongoDB, Express.js, React (Vite + Tailwind CSS), and Node.js**, featuring strict backend Role-Based Access Control (RBAC), Cloudinary image uploads, Razorpay Test Mode checkout with server-side HMAC signature verification, and role-specific dashboards.

---

## Live URLs
- **Live Frontend (Vercel):** `<PASTE_YOUR_VERCEL_URL_HERE>`
- **Live Backend (Render):** `<PASTE_YOUR_RENDER_URL_HERE>`
- **Backend Health Check:** `<PASTE_YOUR_RENDER_URL_HERE>/api/health`

---

## Tech Stack
- **Frontend:** React 18, Vite, Tailwind CSS, React Router v7, Axios, Lucide React, React Hot Toast
- **Backend:** Node.js, Express.js, Mongoose, JSON Web Tokens (JWT), bcryptjs, Multer (memory storage), Helmet, CORS
- **Database:** MongoDB Atlas
- **Image Hosting:** Cloudinary (direct buffer upload; only secure URL & public ID stored in MongoDB)
- **Payments:** Razorpay Checkout (Test Mode with HMAC SHA-256 signature verification)
- **Deployment:** Render (Backend) + Vercel (Frontend)

---

## Roles & Permissions (Enforced on Backend)
| Role | Permissions |
| :--- | :--- |
| **Admin** (`admin`) | Full control: manage all products, manage users & their roles, view/update all orders, view sales & platform statistics. |
| **Sales Person** (`sales_person`) | Add new products; edit or delete **only their own products**; view orders containing their products and their revenue. |
| **User** (`user`) | Browse, search, and filter products; manage wishlist and cart; checkout via Razorpay; view their own order history. |

---

## Test Login Credentials
Run `npm run seed` inside `backend/` to create these accounts and sample products:

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@example.com` | `Password123!` |
| **Sales Person** | `sales@example.com` | `Password123!` |
| **User** | `user@example.com` | `Password123!` |

---

## Setup & Installation

### 1. Clone the repository
```bash
git clone <YOUR_GITHUB_REPO_URL>
cd <YOUR_REPO_FOLDER>
```

### 2. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
```
Fill in `backend/.env` with your MongoDB Atlas URI, JWT secret, Cloudinary credentials, and Razorpay Test Mode keys.

Seed the database with test accounts and sample products:
```bash
npm run seed
```

Start the backend development server:
```bash
npm run dev
```

### 3. Frontend Setup
```bash
cd ../frontend
npm install
cp .env.example .env
```
Fill in `frontend/.env` (`VITE_API_URL=http://localhost:5000/api` and `VITE_RAZORPAY_KEY_ID`).

Start the frontend development server:
```bash
npm run dev
```

---

## Environment Variables
See [.env.example](./.env.example), [backend/.env.example](./backend/.env.example), and [frontend/.env.example](./frontend/.env.example).

### Backend (`backend/.env`)
- `PORT` — Server port (default `5000`)
- `NODE_ENV` — `development` or `production`
- `CLIENT_URL` — Allowed frontend origin(s), comma-separated (e.g., `http://localhost:5173,https://your-app.vercel.app`)
- `MONGODB_URI` — MongoDB connection string
- `JWT_SECRET` — Secret key used to sign JWTs
- `JWT_EXPIRES_IN` — Token expiry (e.g., `7d`)
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` — Cloudinary credentials
- `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` — Razorpay Test Mode keys

### Frontend (`frontend/.env`)
- `VITE_API_URL` — Backend API base URL (ending in `/api`)
- `VITE_RAZORPAY_KEY_ID` — Razorpay Test Mode public key ID

---

## Feature Completion Summary

| Feature | Implementation Summary |
| :--- | :--- |
| **Authentication** | JWT-based authentication with `bcryptjs` password hashing (never plain text). Public registration assigns the `user` role by default to prevent privilege escalation. |
| **Role-Based Access Control** | Express middleware (`protect` & `authorize(...roles)`) enforces role permissions on every protected endpoint, returning `401`/`403` errors rather than relying on hidden UI buttons. |
| **Product CRUD & Ownership** | Public listing with keyword search, category filter, price range (`minPrice`/`maxPrice`), and sorting. Protected create/update/delete enforces seller ownership (`Sales Person` can only modify their own products; `Admin` can manage all). |
| **Cloudinary Image Upload** | Files are received in memory via `multer.memoryStorage()` and streamed directly to Cloudinary. Only the returned `secure_url` and `public_id` are saved in MongoDB; old images are cleaned up on update/delete. |
| **Wishlist** | Authenticated users can add/remove products to their wishlist and move items directly to the cart. |
| **Cart** | Full cart persistence in MongoDB with add, increment/decrement quantity, remove item, and live item count badge in the navbar. |
| **Razorpay Checkout (Test Mode)** | Backend calculates the total directly from MongoDB cart items, creates a Razorpay order, and verifies the HMAC SHA-256 payment signature using `crypto.timingSafeEqual` before creating an `Order` and clearing the cart. |
| **Order History & Dashboards** | Users view their own orders; Sales Persons view orders containing their products with seller-specific revenue; Admins view all orders, update order statuses, manage user roles, and see platform sales statistics. |
| **Deployment** | Ready for Render (`render.yaml` included) for Backend and Vercel (`frontend/vercel.json` SPA rewrites included) for Frontend. |

### Assumptions & Limitations
- Currency is set to `INR` (₹) to align with Razorpay Test Mode defaults.
- Product stock is tracked as a numeric field on products, while automatic stock deduction/restocking on order cancellation can be extended in future iterations.

---

## Screenshots
> Replace these placeholders after running locally or deploying live:

1. **Product Catalog & Filters:** `![Catalog Screenshot](./docs/screenshots/catalog.png)`
2. **Cart & Razorpay Checkout:** `![Checkout Screenshot](./docs/screenshots/checkout.png)`
3. **Admin / Sales Dashboard:** `![Dashboard Screenshot](./docs/screenshots/dashboard.png)`

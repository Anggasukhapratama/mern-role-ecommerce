# ShopRole - Role-Based E-Commerce Platform (MERN)

A full-stack Role-Based E-Commerce web application built with **MongoDB, Express.js, React (Vite + Tailwind CSS), and Node.js**. It implements backend-enforced Role-Based Access Control (RBAC), Cloudinary image uploads, Razorpay Test Mode checkout with server-side HMAC signature verification, and role-specific dashboards.

---

## Live URLs
- **Live Frontend (Vercel):** https://mern-role-ecommerce.vercel.app
- **Live Backend API:** https://mern-role-ecommerce-api.vercel.app
- **Backend Health Check:** https://mern-role-ecommerce-api.vercel.app/api/health
- **GitHub Repository:** https://github.com/Anggasukhapratama/mern-role-ecommerce

---

## Tech Stack
- **Frontend:** React 18, Vite, Tailwind CSS, React Router v7, Axios, Lucide React, React Hot Toast
- **Backend:** Node.js, Express.js, Mongoose, JWT (`jsonwebtoken`), `bcryptjs`, Multer (memory storage), Helmet, CORS
- **Database:** MongoDB Atlas
- **Image Hosting:** Cloudinary (direct buffer upload; only secure URL & public ID stored in MongoDB)
- **Payments:** Razorpay Checkout (Test Mode with HMAC SHA-256 signature verification)
- **Deployment:** Vercel (Frontend & Serverless Backend; `render.yaml` also included for Render)

---

## Roles & Permissions (Enforced on Backend)
| Role | Permissions |
| :--- | :--- |
| **Admin** (`admin`) | Full control: manage all products, manage users and roles, view/update all orders, view sales and platform stats. |
| **Sales Person** (`sales_person`) | Add new products; edit or delete **only their own products**; view orders containing their products and seller revenue. |
| **User** (`user`) | Browse, search, and filter products; manage wishlist and cart; checkout via Razorpay; view personal order history. |

---

## Test Login Credentials
Seeded into MongoDB Atlas via `npm run seed` inside `backend/`:

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@example.com` | `Password123!` |
| **Sales Person** | `sales@example.com` | `Password123!` |
| **User** | `user@example.com` | `Password123!` |

---

## Setup & Installation

### 1. Clone the repository
```bash
git clone https://github.com/Anggasukhapratama/mern-role-ecommerce.git
cd mern-role-ecommerce
```

### 2. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
```
Fill in `backend/.env` with your MongoDB Atlas URI, JWT secret, Cloudinary credentials, and Razorpay Test Mode keys.

Seed test accounts and sample products:
```bash
npm run seed
```

Run backend locally:
```bash
npm run dev
```

### 3. Frontend Setup
```bash
cd ../frontend
npm install
cp .env.example .env
```
Configure `frontend/.env` (`VITE_API_URL=http://localhost:5000/api` and `VITE_RAZORPAY_KEY_ID`).

Run frontend locally:
```bash
npm run dev
```

---

## Environment Variables
See [.env.example](./.env.example), [backend/.env.example](./backend/.env.example), and [frontend/.env.example](./frontend/.env.example).

### Backend (`backend/.env`)
- `PORT` - Server port (default `5000`)
- `NODE_ENV` - `development` or `production`
- `CLIENT_URL` - Allowed frontend origin(s)
- `MONGODB_URI` - MongoDB Atlas connection string
- `JWT_SECRET` - Secret key for signing JWT tokens
- `JWT_EXPIRES_IN` - Token expiry (e.g., `7d`)
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` - Cloudinary API credentials
- `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` - Razorpay Test Mode credentials

### Frontend (`frontend/.env`)
- `VITE_API_URL` - Backend API base URL (ending with `/api`)
- `VITE_RAZORPAY_KEY_ID` - Razorpay Test Mode public key ID

---

## Feature Completion Summary

| Feature | Implementation Summary |
| :--- | :--- |
| **Authentication** | JWT authentication with `bcryptjs` password hashing. Public registration defaults to `user` role to prevent privilege escalation. |
| **Role-Based Access Control** | Express middleware (`protect` & `authorize`) enforces role permissions on every protected route, returning `401`/`403` responses on unauthorized calls. |
| **Product CRUD & Ownership** | Public listing with keyword search, category filter, price range (`minPrice`/`maxPrice`), and sorting. Protected create/update/delete validates seller ownership (`Sales Person` can only edit/delete their own products; `Admin` can manage all). |
| **Cloudinary Image Upload** | Uploaded files are handled in memory via `multer.memoryStorage()` and streamed directly to Cloudinary. Only `secure_url` and `public_id` are saved in MongoDB. |
| **Wishlist** | Authenticated users can add/remove wishlist items and move saved products directly into the cart. |
| **Cart** | Persistent MongoDB cart with add, increment/decrement quantity, remove item, and live navbar item count badge. |
| **Razorpay Checkout (Test Mode)** | Backend calculates totals directly from MongoDB cart items, creates a Razorpay order, and verifies the HMAC SHA-256 signature (`crypto.timingSafeEqual`) before saving the order and clearing the cart. |
| **Order History & Dashboards** | Users view their order history; Sales Persons view orders containing their products and revenue; Admins view all orders, update order statuses, manage user roles, and view sales summary stats. |
| **Deployment** | Frontend and Backend deployed live on Vercel (with `render.yaml` also included for Render compatibility). |

---

## Screenshots

### 1. Product Catalog, Search & Filters
![Product Catalog](./docs/screenshots/catalog.jpg)

### 2. Cart & Razorpay Checkout (Test Mode)
![Razorpay Checkout](./docs/screenshots/checkout.jpg)

### 3. Admin Dashboard
![Admin Dashboard](./docs/screenshots/dashboard.jpg)

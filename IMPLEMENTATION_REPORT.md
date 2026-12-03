# Implementation Report - Role-Based E-Commerce Platform

**Candidate:** Angga Sukha Pratama  
**Role Applied:** Full Stack Developer Intern  
**GitHub Repository:** https://github.com/Anggasukhapratama/mern-role-ecommerce  
**Live Frontend URL:** https://mern-role-ecommerce.vercel.app  
**Live Backend URL:** https://mern-role-ecommerce-api.vercel.app  

---

## 1. Completed Features
All core features required in the Full Stack Developer Internship specification have been completed and tested live:

1. **Database Design & Seeding (MongoDB Atlas + Mongoose):** Designed schemas for `User`, `Product`, `Cart`, `Wishlist`, and `Order` with references, text indexes, and a seed script (`backend/src/seed/seed.js`).
2. **Authentication & Backend RBAC:** Register, Login, and `/api/auth/me` endpoints using `bcryptjs` password hashing and JWT tokens, protected by `protect` and `authorize(...roles)` Express middleware.
3. **Product CRUD & Cloudinary Image Upload:** Public search, category filter, price range filter, and sorting (`GET /api/products`), plus protected create/update/delete endpoints with seller ownership checks and direct-to-Cloudinary image uploads.
4. **Frontend Catalog & Adaptive Navigation:** Responsive React + Vite + Tailwind CSS product grid, backend-driven search/filter bar, and role-based navbar (`Add / Manage Products` visible only to Admin & Sales Person; `Admin Dashboard` visible only to Admin).
5. **Wishlist & Cart:** Persistent MongoDB-backed wishlist and cart with adjustable quantities, item removal, and live item count badge.
6. **Razorpay Checkout (Test Mode):** Server-side order creation from DB cart totals, Razorpay Test Mode checkout popup, HMAC SHA-256 signature verification on backend, order creation, and automatic cart clearing.
7. **Order History & Role Dashboards:** Personal order history for Users, seller-scoped order & revenue dashboard for Sales Persons, and full Admin Dashboard with sales stats, order status updates, and user role management.
8. **Git Workflow & Pull Request:** Incremental milestone commits across the project plus a feature branch (`feat/serverless-backend`) merged into `main` via GitHub Pull Request (`#1`).

---

## 2. How Each Feature Was Implemented
- **Backend RBAC & Ownership:** Public registration always assigns the `user` role regardless of request body fields. Protected routes apply `protect` (JWT verification + fresh DB user lookup) and `authorize(...)`. For `PUT /api/products/:id` and `DELETE /api/products/:id`, the controller verifies `product.seller.toString() === req.user._id.toString()` unless `req.user.role === 'admin'`, returning HTTP `403` otherwise.
- **Cloudinary Upload:** `multer.memoryStorage()` accepts image files up to 5MB in memory and streams them directly via `cloudinary.uploader.upload_stream`. Only the returned `secure_url` and `public_id` are stored in MongoDB, and old assets are cleaned up on update/delete.
- **Razorpay Signature Verification:** During `POST /api/payments/create-order`, the backend calculates the total from current `Product.price` values in MongoDB rather than trusting client input. During `POST /api/payments/verify`, the backend computes `HMAC-SHA256(razorpay_order_id + "|" + razorpay_payment_id, RAZORPAY_KEY_SECRET)` and compares it using `crypto.timingSafeEqual` before persisting the `Order` and emptying the cart.
- **Seller-Scoped Orders:** Each item snapshot in `Order.items` stores the `seller` ObjectId. `GET /api/orders/sales` queries `{ 'items.seller': req.user._id }` and computes the seller's matching items and revenue per order.

---

## 3. Challenges Faced & Solutions
- **Render Free Tier Card Verification:** During backend deployment, Render required a credit/debit card authorization even on the Free Tier (`$0/month`), which could not be completed with the available local debit card. To ensure a live, reliable, and publicly reachable backend without blocking submission, the Express app was refactored with a cached Mongoose connection (`backend/src/config/db.js`) and serverless entry point (`backend/api/index.js` + `backend/vercel.json`) and deployed on Vercel (`https://mern-role-ecommerce-api.vercel.app`), while keeping `backend/src/server.js` and `render.yaml` fully intact for Render deployment.
- **CORS & MongoDB Atlas Network Whitelist:** Initial live requests were blocked by CORS and Atlas IP filtering. Configuring `CLIENT_URL` in Vercel environment variables and whitelisting `0.0.0.0/0` in MongoDB Atlas Network Access resolved both issues.
- **Vite Public Environment Variables on Vercel:** Vercel rejected `VITE_*` variables when stored as `Secret` type; switching them to `Config` type and rebuilding without cache resolved frontend-to-backend connectivity.

---

## 4. Pending Features & Known Limitations
- **Automatic Stock Deduction:** Stock counts are editable by sellers and admins, but automatic stock decrement on purchase and restocking on cancellation can be added in a future iteration.
- **Catalog Pagination:** Products are currently returned in a single filtered list; server-side pagination can be added as product volume grows.

---

## 5. Test Credentials (All Roles)
| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@example.com` | `Password123!` |
| **Sales Person** | `sales@example.com` | `Password123!` |
| **User** | `user@example.com` | `Password123!` |

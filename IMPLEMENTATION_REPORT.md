# Implementation Report — Role-Based E-Commerce Platform

## 1. Completed Features
All core requirements from the Full Stack Developer Internship specification have been implemented:

1. **Database Schema & Seeding (MongoDB + Mongoose):** `User`, `Product`, `Cart`, `Wishlist`, and `Order` schemas with proper references, indexes, and a seed script (`backend/src/seed/seed.js`).
2. **Authentication & Backend RBAC:** Register, Login, and `/api/auth/me` endpoints using `bcryptjs` password hashing and JWT tokens, paired with `protect` and `authorize(...roles)` middleware.
3. **Product CRUD & Cloudinary Image Upload:** Public search/filter/sort endpoint (`GET /api/products`) and role-protected create/update/delete endpoints with seller ownership checks and direct-to-Cloudinary streaming uploads.
4. **Frontend Catalog & Adaptive Navigation:** Responsive React + Tailwind CSS product grid, live backend search/filter controls, and a role-aware navigation bar.
5. **Wishlist & Cart:** Persistent MongoDB-backed wishlist and cart with quantity adjustments, removal, and live navbar badge counts.
6. **Razorpay Checkout (Test Mode):** Two-step server-verified payment flow (create order from DB cart → Razorpay modal → HMAC SHA-256 signature verification → save order & clear cart).
7. **Role Dashboards & Order History:** Dedicated views for User order history, Sales Person product management & seller-scoped orders, and Admin stats, all-order status management, and user role administration.
8. **Deployment Configuration:** `render.yaml` for Render backend deployment and `frontend/vercel.json` for Vercel SPA routing.

---

## 2. How Each Feature Was Implemented
- **Security & RBAC:** Public registration intentionally ignores any client-supplied role and defaults to `user`. Route guards (`authorize('admin')`, `authorize('admin', 'sales_person')`) block unauthorized requests on the backend with HTTP `403`. For product updates and deletions, `productController.js` compares `product.seller` with `req.user._id` unless `req.user.role === 'admin'`.
- **Cloudinary Uploads:** `multer.memoryStorage()` buffers uploaded images in RAM (with a 5MB image-only filter) and streams them via `cloudinary.uploader.upload_stream`. No raw image files are ever written to the server filesystem.
- **Razorpay Signature Verification:** During `/api/payments/create-order`, the backend recalculates the order total directly from `Product.price` in MongoDB so clients cannot tamper with prices. During `/api/payments/verify`, the backend computes `HMAC-SHA256(razorpay_order_id + "|" + razorpay_payment_id, RAZORPAY_KEY_SECRET)` and validates it with `crypto.timingSafeEqual` before creating the `Order` document.
- **Seller-Scoped Orders:** Each item snapshot in `Order.items` stores a `seller` ObjectId reference. This allows `GET /api/orders/sales` to query `Order.find({ 'items.seller': req.user._id })` efficiently and compute the exact revenue belonging to that Sales Person.

---

## 3. Challenges Faced & Solutions
- **Preventing Client-Side Price & Callback Tampering:** Instead of trusting cart totals or payment success flags from the frontend, both the Razorpay order creation and order persistence read directly from the user's server-side MongoDB cart and require cryptographic HMAC signature verification.
- **Avoiding Server Disk Writes for Images (Render Ephemeral Filesystem):** Render uses an ephemeral filesystem where local uploads would be lost on restart. Using `multer.memoryStorage()` + Cloudinary `upload_stream` ensures stateless image uploads and cleans up old images via `public_id`.
- **SPA Routing on Vercel:** Direct refreshes on nested routes like `/admin/dashboard` return 404 on static hosts without rewrites. Adding `frontend/vercel.json` rewrites all paths to `index.html`.

---

## 4. Pending Features & Known Limitations
- **Inventory Auto-Deduction:** Stock count is stored on products and editable by sellers/admins, but automatic stock decrement on checkout and restock on cancellation is left as a future enhancement.
- **Pagination:** The catalog currently returns all matching products; server-side pagination can be added as the catalog grows.
- **Screenshots & Live URLs:** Replace the placeholder URLs and screenshots in `README.md` once deployed to Render and Vercel.

---

## 5. Test Credentials (Seeded via `npm run seed`)
| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@example.com` | `Password123!` |
| **Sales Person** | `sales@example.com` | `Password123!` |
| **User** | `user@example.com` | `Password123!` |

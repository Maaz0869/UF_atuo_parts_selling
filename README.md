# UF Auto — Cars & Parts 🚗🔧

A full-stack marketplace for buying and selling **new & used cars** and **new & used auto parts**, built with the **MERN stack** (MongoDB, Express, React, Node.js).

- **Frontend:** React 18 + Vite + Tailwind CSS + shadcn/ui (dark automotive theme)
- **Backend:** Node.js + Express
- **Database:** MongoDB (Mongoose)
- **Auth:** JWT + bcrypt
- **Images:** Cloudinary

---

## Project structure

```
UF_atuo_parts_selling/
├── server/          # Express API
│   ├── config/      # DB + Cloudinary setup
│   ├── models/      # User, Car, Part (Mongoose schemas)
│   ├── middleware/  # auth (JWT), upload (multer→Cloudinary), error handling
│   ├── controllers/ # auth, car, part, admin logic
│   ├── routes/      # /api/auth, /api/cars, /api/parts, /api/admin
│   ├── seed.js      # sample data
│   └── server.js    # entry point
└── client/          # React app (Vite)
    └── src/
        ├── components/  # Navbar, Footer, cards, UI primitives (shadcn-style)
        ├── context/     # AuthContext (JWT session)
        ├── lib/         # axios api client + helpers
        └── pages/       # Home, Cars, Parts, details, auth, dashboards
```

---

## Features

- 🏠 Home page with featured cars and parts
- 🚙 Cars listing with filters (brand, price range, year, new/used, fuel type) + sorting + pagination
- 🔩 Parts listing with filters (category, brand, price, new/used)
- 📄 Detail pages for each car and part with image gallery & seller contact
- 🔐 Signup / login (JWT), roles: **buyer / seller / admin**
- 🧑‍💼 Seller dashboard: add / edit / delete own listings with **image upload**
- 🛡️ Admin dashboard: manage all users (roles, delete) and all listings + stats
- 🔎 Global search bar (by name / brand / model)
- 📱 Responsive, mobile-friendly, dark + amber accent theme

---

## Prerequisites

- **Node.js 18+**
- A **MongoDB** database — local (`mongod`) or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster
- A free [Cloudinary](https://cloudinary.com) account (for image uploads)

---

## Getting started

### 1. Backend

```bash
cd server
npm install
cp .env.example .env       # then edit .env with your values
npm run seed               # (optional) load demo users + sample listings
npm run dev                # starts API on http://localhost:5000
```

Fill in `server/.env`:

```
PORT=5000
CLIENT_URL=http://localhost:5173
MONGO_URI=mongodb://127.0.0.1:27017/uf_auto
JWT_SECRET=some_long_random_string
CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...
```

Test it: open <http://localhost:5000/api/health> → `{"status":"ok",...}`

### 2. Frontend

```bash
cd client
npm install
npm run dev                # starts app on http://localhost:5173
```

The Vite dev server proxies `/api/*` to the backend on port 5000, so no extra config is needed locally.

---

## Demo accounts (after `npm run seed`)

| Role   | Email              | Password   |
| ------ | ------------------ | ---------- |
| Admin  | admin@ufauto.com   | admin123   |
| Seller | seller@ufauto.com  | seller123  |

---

## API endpoints

**Auth**
- `POST /api/auth/register` — create account
- `POST /api/auth/login` — get JWT
- `GET  /api/auth/me` — current user (auth)

**Cars**
- `GET    /api/cars` — list (filters: `brand, condition, fuelType, minPrice, maxPrice, minYear, maxYear, search, sort, page`)
- `GET    /api/cars/featured`
- `GET    /api/cars/:id`
- `POST   /api/cars` — create (seller, multipart `images`)
- `PUT    /api/cars/:id` — update (owner/admin)
- `DELETE /api/cars/:id` — delete (owner/admin)
- `GET    /api/cars/mine/list` — seller's own cars

**Parts**
- `GET    /api/parts` — list (filters: `category, brand, condition, minPrice, maxPrice, search, sort, page`)
- `GET    /api/parts/featured`
- `GET    /api/parts/:id`
- `POST   /api/parts` — create (seller, multipart `images`)
- `PUT    /api/parts/:id` — update (owner/admin)
- `DELETE /api/parts/:id` — delete (owner/admin)
- `GET    /api/parts/mine/list` — seller's own parts

**Admin** (admin only)
- `GET    /api/admin/stats`
- `GET    /api/admin/users`
- `PUT    /api/admin/users/:id/role`
- `DELETE /api/admin/users/:id`
- `GET    /api/admin/cars`
- `GET    /api/admin/parts`

---

## Production build

```bash
cd client && npm run build      # outputs client/dist
cd ../server && npm start       # serve API; host client/dist on any static host
```

Set `VITE_API_URL` in `client/.env` to your deployed API origin before building for production.

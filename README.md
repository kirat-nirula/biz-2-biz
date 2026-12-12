# BIZ 2 BIZ

Industrial B2B supply chain, procurement, and trade marketplace built with React, Vite, Tailwind CSS, Express, and MongoDB Atlas.

## Project Structure

- `frontend/` — React 19 + Vite + Tailwind CSS v4 client (public landing page, `/demo` sandbox portal, and role-based Buyer/Seller dashboards)
- `backend/` — Express + Mongoose REST API (`/api/v1/*`) with `HttpOnly` JWT cookie auth, CSRF protection, rate limiting, and Zod validation
- `docs/` — Project PRD, architecture flow, and UI reference

## Local Development

### 1. Backend
```bash
cd backend
cp .env.example .env   # fill in MONGODB_URI, JWT secrets, etc.
npm install
npm run seed           # optional: seed demo buyer, seller & catalog data
npm run dev
```

### 2. Frontend
```bash
cd frontend
cp .env.example .env   # optional when using Vite dev proxy to :5000
npm install
npm run dev
```

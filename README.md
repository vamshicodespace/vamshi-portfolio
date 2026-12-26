# Godadhati Vamshi — MERN Personal Portfolio

Upgraded full-stack personal portfolio built with **React, Tailwind CSS, Framer Motion, Three.js (React Three Fiber), Recharts, Node.js, Express, MongoDB, Mongoose, JWT, and bcryptjs**.

Your original static site files (`index.html`, `style.css`, `main.js`, `responsive.css`) are preserved inside [`legacy/`](legacy/).

## Project Structure

- `client/` — React + Vite + Tailwind CSS frontend (public portfolio + `/admin` dashboard)
- `server/` — Node.js + Express + MongoDB REST API, JWT auth, file uploads, and database seeder
- `server/uploads/` — Uploaded project/profile/icon images and PDF resumes
- `legacy/` — Backup of the original static portfolio

## Quick Start

1. **Ensure MongoDB is running** locally at `mongodb://127.0.0.1:27017/vamshi_portfolio` (or update `MONGODB_URI` in `server/.env`).
2. **Install dependencies:**
   ```bash
   npm run install:all
   ```
3. **Seed initial portfolio data & admin account** (idempotent — safe to re-run):
   ```bash
   npm run seed
   ```
4. **Development mode** (API on `:5000`, Vite frontend on `:5173`):
   ```bash
   npm run dev
   ```
5. **Production build & start** (single server on `:5000`):
   ```bash
   npm run build
   npm start
   ```

## Admin Dashboard

- URL: `/admin` (redirects to `/admin/login` when signed out)
- Default seeded email: `ADMIN_EMAIL` from `server/.env` (`godadhatishankar@gmail.com`)
- Default seeded password: `ADMIN_PASSWORD` from `server/.env` — **change it immediately** under **Settings → Admin Password Security** after your first login.

## Admin Features

- **Dashboard**: Total visitors, unique visitors, total projects, skills, messages, 6-month visitor chart, recent messages, and recent portfolio updates log.
- **Profile**: Name, title, tagline, hero intro, about paragraphs, education, location, email, phone, availability status, photo upload, and dynamic statistics.
- **Skills**: Full CRUD, 5 categories (`Frontend`, `Backend`, `Programming Languages`, `Database`, `Tools`), icon picker or custom image upload, proficiency bar, enable/disable, and reorder.
- **Projects**: Full CRUD, image upload or URL, tech tags, category, year, Live Demo & GitHub URLs, featured toggle, visibility toggle, and reorder.
- **Social Links**: Quick presets (GitHub, LinkedIn, Instagram, YouTube, X) + custom platforms, icon picker or upload, enable/disable, and reorder.
- **Resume**: Upload/replace PDF resume (stored in `server/uploads/resume/`) or switch to an external PDF download URL.
- **Messages**: Read visitor submissions, filter Read/Unread, mark read/unread, reply via email, delete.
- **Website Settings**: Website title, meta description, logo text/image, live theme color palette customization, header navigation, footer tagline/copyright/quick links, and admin password update.

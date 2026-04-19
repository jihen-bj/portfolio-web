# 🌿 Mohamed Gemaay — Portfolio Web App
## Complete Setup Guide (Step by Step)

---

## 📦 WHAT TO INSTALL ON YOUR PC

### 1. Node.js (required)
- Go to: https://nodejs.org
- Download the **LTS** version (green button)
- Install it — click Next → Next → Finish
- Verify: open **Command Prompt** and type:
  ```
  node --version
  ```
  You should see something like `v20.x.x`

### 2. PostgreSQL (database)
- Go to: https://www.postgresql.org/download/windows/
- Download and install
- During installation:
  - Remember the **password** you set for user `postgres`
  - Keep the default port: `5432`
- After install, open **pgAdmin** (comes with PostgreSQL)

---

## 🗄️ DATABASE SETUP

### In pgAdmin:
1. Right-click **Databases** → Create → Database
2. Name it: `portfolio_db`
3. Click **Save**

> The tables will be created automatically when you start the backend!

---

## ⚙️ BACKEND SETUP

Open **Command Prompt** in the `backend` folder:

```bash
cd portfolio-web/backend
```

### Step 1: Create the .env file
Copy `.env.example` and rename it to `.env`:
```bash
copy .env.example .env
```
Then open `.env` with Notepad and fill in:
```
DB_PASSWORD=your_postgres_password_here
ADMIN_EMAIL=gemaaymohamed@gmail.com
ADMIN_PASSWORD=YourSecretPassword123
JWT_SECRET=any_long_random_text_here_12345678
```

### Step 2: Install dependencies
```bash
npm install
```

### Step 3: Start the backend
```bash
npm run dev
```

You should see:
```
✅ PostgreSQL connected
✅ Schema applied
✅ Default admin created
🚀 Server running on http://localhost:5000
```

---

## 🖥️ FRONTEND SETUP

Open a **new** Command Prompt in the `frontend` folder:

```bash
cd portfolio-web/frontend
npm install
npm run dev
```

You should see:
```
  VITE ready in 500ms
  ➜  Local:   http://localhost:5173
```

Open your browser at: **http://localhost:5173**

---

## 🔑 HOW TO ACCESS ADMIN

1. Go to: **http://localhost:5173/admin/login**
2. Enter:
   - Email: `gemaaymohamed@gmail.com`
   - Password: whatever you set in `.env` as `ADMIN_PASSWORD`
3. You're in the dashboard!

### From the Admin Dashboard you can:
| Action | Where |
|--------|-------|
| ➕ Add a project | Admin → Projects → "Add New Project" |
| ✏️ Edit a project | Admin → Projects → click ✏️ |
| 🗑 Delete a project | Admin → Projects → click 🗑 |
| 💬 Reply to messages | Admin → Messages → select conversation |
| 🚫 Block a visitor | Admin → Messages → click "Block" |
| ⚠️ Report a visitor | Admin → Messages → click "Report" |
| 🗑 Delete conversation | Admin → Messages → click "Delete" |
| 📄 Edit your CV | Admin → CV & Certificates |
| 🏅 Add certificates | Admin → CV & Certificates → "Add Certificate" |
| 🔔 See notifications | Bell icon (top right of admin) |

---

## 🌐 VISITORS CAN:
- Browse your portfolio & projects
- Like projects (❤️)
- Comment on projects
- Send you messages via the Contact page
- View your CV and certificates

---

## 🚀 PUT YOUR SITE ONLINE (Free hosting)

### Option A — Railway (easiest, recommended)
1. Create free account: https://railway.app
2. Connect your GitHub account
3. Push your code to GitHub:
   ```bash
   git init
   git add .
   git commit -m "first commit"
   git remote add origin https://github.com/YOUR_USERNAME/portfolio.git
   git push -u origin main
   ```
4. On Railway:
   - New Project → Deploy from GitHub
   - Add a **PostgreSQL** plugin
   - Set environment variables (same as .env)
   - Your site gets a URL like `yourname.up.railway.app` ✅

### Option B — Render (also free)
1. Create account: https://render.com
2. New Web Service → Connect GitHub
3. Add a PostgreSQL database
4. Set environment variables
5. Deploy!

### Option C — VPS (full control)
- Get a VPS from DigitalOcean ($6/month)
- Install Node.js and PostgreSQL on server
- Use PM2 to keep the server running:
  ```bash
  npm install -g pm2
  pm2 start src/index.js --name portfolio
  ```
- Use Nginx as reverse proxy
- Get free SSL with Certbot (https)

---

## 📁 Project Structure

```
portfolio-web/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   ├── database.js      ← DB connection
│   │   │   └── schema.sql       ← All database tables
│   │   ├── middleware/
│   │   │   ├── auth.js          ← JWT protection
│   │   │   └── upload.js        ← File uploads
│   │   ├── routes/
│   │   │   ├── auth.js          ← Login
│   │   │   ├── projects.js      ← Projects CRUD + likes + comments
│   │   │   ├── messages.js      ← Chat system
│   │   │   ├── cv.js            ← CV + certificates
│   │   │   └── notifications.js ← Notifications + visitor log
│   │   └── index.js             ← Main server + Socket.io
│   ├── .env.example
│   └── package.json
│
└── frontend/
    └── src/
        ├── pages/
        │   ├── public/
        │   │   ├── Home.jsx         ← Portfolio homepage
        │   │   ├── Projects.jsx     ← All projects
        │   │   ├── ProjectDetail.jsx← Project + comments + likes
        │   │   ├── Contact.jsx      ← Real chat contact
        │   │   └── CVPage.jsx       ← CV + certificates
        │   └── admin/
        │       ├── AdminLogin.jsx   ← Login page
        │       ├── Dashboard.jsx    ← Overview + stats
        │       ├── AdminProjects.jsx← Manage projects
        │       ├── AdminMessages.jsx← Read & reply to messages
        │       └── AdminCV.jsx      ← Edit CV & add certificates
        ├── components/
        │   ├── Navbar.jsx
        │   ├── Footer.jsx
        │   ├── ProjectCard.jsx
        │   └── NotificationBell.jsx
        ├── context/AuthContext.jsx  ← Admin login state
        └── hooks/
            ├── api.js              ← Axios HTTP client
            └── useSocket.js        ← Real-time socket
```

---

## ❓ Common Problems

| Problem | Solution |
|---------|----------|
| "Cannot connect to DB" | Check your DB_PASSWORD in .env |
| "port 5000 already in use" | Change PORT=5001 in .env |
| Admin login fails | Check ADMIN_EMAIL and ADMIN_PASSWORD in .env |
| Images not showing | Make sure backend is running (port 5000) |
| "module not found" | Run `npm install` again in that folder |

---

*© 2025 Mohamed Gemaay — Agricultural Landscape Engineer*

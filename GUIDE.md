# ╔══════════════════════════════════════════════════════════╗
# ║   PORTFOLIO WEB — Complete Setup Guide (Step by Step)   ║
# ╚══════════════════════════════════════════════════════════╝

## ✅ WHAT YOU NEED TO INSTALL (if not already done)

1. **Node.js** → https://nodejs.org → Download LTS → Install
2. **PostgreSQL 16** → already installed (you have pgAdmin)

---

## 🗄️ STEP 1 — PostgreSQL is already set up
   Your database "portfolio_db" is ready. ✅
   Tables will be created automatically when the backend starts.

---

## ⚙️ STEP 2 — Configure the backend

1. Open the folder: `portfolio-web\backend`
2. Open the file `.env` with Notepad
3. Change ONLY this line:
   ```
   DB_PASSWORD=CHANGE_THIS_TO_YOUR_POSTGRES_PASSWORD
   ```
   Replace with your actual PostgreSQL password.

4. Save the file.

---

## 🚀 STEP 3 — Start the Backend

Open PowerShell or Command Prompt:
```
cd C:\Users\USER\Desktop\portfolio-web\portfolio-web\backend
npm install
npm start
```

✅ You must see:
```
✅ PostgreSQL connected
✅ Schema applied
✅ Default admin created
🚀 Backend ready → http://localhost:5000
```

⚠️ KEEP THIS TERMINAL OPEN — do not close it!

---

## 🖥️ STEP 4 — Start the Frontend

Open a NEW PowerShell window (leave the first one open!):
```
cd C:\Users\USER\Desktop\portfolio-web\portfolio-web\frontend
npm install
npm run dev
```

✅ You must see:
```
VITE v5.x  ready
➜  Local:   http://localhost:5173/
```

---

## 🌐 STEP 5 — Open the website

Open your browser and go to: **http://localhost:5173**

---

## 🔑 STEP 6 — Admin Login

Go to: **http://localhost:5173/admin/login**

Default credentials:
- **Email:**    gemaaymohamed@gmail.com
- **Password:** Admin@1234

⚠️ Change the password after first login!
   Admin → Admin Accounts → Change My Password

---

## 👤 HOW TO CREATE A 2ND OR 3RD ADMIN ACCOUNT

1. Login to admin panel
2. Go to: Admin → "Admin Accounts"
3. Fill in Name, Email, Password → Click "Create Admin Account"
4. Done! The new admin can login with those credentials.

---

## 🔐 IF YOU FORGET YOUR PASSWORD

Open pgAdmin → portfolio_db → Query Tool, run:
```sql
UPDATE admin
SET password = '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'
WHERE email = 'gemaaymohamed@gmail.com';
```
This resets the password to: **password**
Then login and change it from Admin → Admin Accounts.

---

## 📋 WHAT ADMIN CAN DO

| Feature | Location |
|---------|----------|
| Edit homepage text (title, bio) | Admin → Edit Homepage |
| Add/Edit/Delete projects | Admin → Projects |
| Manage skills (icon, description, image, file) | Admin → Skills |
| Reply to visitor messages | Admin → Messages |
| Block / Report / Delete conversations | Admin → Messages |
| Edit CV sections | Admin → CV & Certifications |
| Add certificates with scanned image | Admin → CV & Certifications |
| Create new admin accounts | Admin → Admin Accounts |
| Change password | Admin → Admin Accounts |
| See notifications | Bell icon (top right) |

---

## 📊 AUTO-CALCULATED STATS (Home page)

The stats on the homepage are calculated AUTOMATICALLY:
- **Years Experience** → from the earliest "Start Date" of any project
- **Projects Completed** → total number of projects in database
- **Companies** → number of distinct company names across all projects

To make these correct:
→ When adding a project, fill in "Company Name" and "Start Date"

---

## 🌐 HOW TO PUT THE SITE ONLINE (Free)

### Option 1 — Railway (Easiest, Recommended)
1. Create free account: https://railway.app
2. Install Git: https://git-scm.com
3. Open PowerShell in portfolio-web folder:
   ```
   git init
   git add .
   git commit -m "my portfolio"
   ```
4. Push to GitHub (create free account at github.com)
5. On Railway: New Project → Deploy from GitHub
6. Add PostgreSQL plugin
7. Set environment variables (same as .env)
8. Your site gets URL: yourname.up.railway.app ✅

### Option 2 — Render.com
1. Create account: https://render.com
2. New Web Service → Connect GitHub repo
3. Add PostgreSQL database
4. Set env variables → Deploy!

---

## 📁 Project Structure

```
portfolio-web/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   ├── database.js     ← DB connection + auto-create admin
│   │   │   └── schema.sql      ← All tables (auto-created)
│   │   ├── middleware/
│   │   │   ├── auth.js         ← JWT token check
│   │   │   └── upload.js       ← File upload handling
│   │   ├── routes/
│   │   │   ├── auth.js         ← Login + admin management
│   │   │   ├── projects.js     ← Projects CRUD + likes + comments + stats
│   │   │   ├── messages.js     ← Chat system
│   │   │   ├── cv.js           ← CV sections + certificates
│   │   │   ├── skills.js       ← Skills management
│   │   │   ├── settings.js     ← Homepage content
│   │   │   └── notifications.js← Visitor log + notifications
│   │   ├── uploads/            ← Uploaded images (auto-created)
│   │   └── index.js            ← Main Express server + Socket.io
│   ├── .env                    ← YOUR CONFIG (edit this!)
│   └── package.json
│
└── frontend/
    └── src/
        ├── pages/
        │   ├── public/
        │   │   ├── Home.jsx         ← Portfolio homepage
        │   │   ├── Projects.jsx     ← All projects list
        │   │   ├── ProjectDetail.jsx← Project detail + comments
        │   │   ├── SkillDetail.jsx  ← Skill detail page
        │   │   ├── Contact.jsx      ← Real chat
        │   │   └── CVPage.jsx       ← CV + Certifications
        │   └── admin/
        │       ├── AdminLogin.jsx
        │       ├── Dashboard.jsx
        │       ├── AdminHome.jsx    ← Edit homepage text
        │       ├── AdminProjects.jsx
        │       ├── AdminSkills.jsx  ← Manage skills
        │       ├── AdminMessages.jsx
        │       ├── AdminCV.jsx      ← Edit CV + Certifications
        │       └── AdminAdmins.jsx  ← Manage admin accounts
        └── components/
            ├── Navbar.jsx
            ├── Footer.jsx
            ├── ProjectCard.jsx
            └── NotificationBell.jsx
```

---

*© 2025 Mohamed Gemaay — Agricultural Landscape Engineer*

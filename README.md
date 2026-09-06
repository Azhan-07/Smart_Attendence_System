# 📊 Student Attendance Management System

> A complete full-stack solution to manage student attendance — from enrollment to daily tracking — with a clean admin dashboard.

![Node.js](https://img.shields.io/badge/Node.js-43853D?style=for-the-badge&logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-4479A1?style=for-the-badge&logo=mysql&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)

---

## ✨ Features

| | Feature | Description |
|---|---|---|
| 🔐 | **Admin Login** | Secure JWT-based authentication with bcrypt password hashing |
| 📈 | **Live Dashboard** | Real-time stats — total students, present today, attendance % |
| 👥 | **Student Management** | Add, edit, delete & search students with department-based roll numbers |
| ✅ | **Smart Attendance** | Mark students present instantly by roll number |
| 📋 | **Attendance Records** | Browse today's or all records, filter by date / roll, delete entries |
| 🌙 | **Dark / Light Theme** | One-click theme toggle with preference saved in `localStorage` |
| 📱 | **Responsive Design** | Works smoothly on desktop, tablet & mobile |

---

## 🛠️ Tech Stack

| Layer      | Technology                                  |
|------------|---------------------------------------------|
| **Backend**  | Node.js, Express 4                          |
| **Database** | MySQL 8                                     |
| **Auth**     | JSON Web Token (JWT) + bcryptjs              |
| **Frontend** | Vanilla HTML5, CSS3, JavaScript             |
| **Dev**      | Nodemon (auto-restart on changes)           |

---

## 📁 Project Structure

```
server/
├── 📄 app.js               # Main Express application entry point
├── 📄 .env                 # Environment variables (never commit this)
├── 📄 .env.example         # Template for environment variables
├── 📁 config/
│   └── db.config.js        # MySQL connection & port configuration
├── 📁 db/
│   └── init.js             # Auto-creates database & tables on startup
├── 📁 models/              # Data access layer (SQL queries)
├── 📁 controllers/         # Business logic / request handlers
├── 📁 routes/
│   ├── auth.routes.js      # Authentication routes
│   ├── student.routes.js   # Student CRUD routes
│   └── attendance.routes.js# Attendance routes
├── 📁 middleware/          # JWT authentication middleware
└── 📁 public/              # Frontend static files
    ├── index.html          # Admin dashboard (single-page app)
    ├── login.html          # Login page
    ├── css/
    │   └── style.css      # All styling (light + dark themes)
    └── js/
        ├── app.js          # Dashboard logic & API calls
        └── login.js        # Login logic
```

---

## 🚀 Getting Started

### Prerequisites

- **[Node.js](https://nodejs.org/)** v16 or later
- **[MySQL](https://dev.mysql.com/downloads/)** 8.x (Windows: MySQL Installer / XAMPP works too)
- npm (bundled with Node.js)

### ⚡ Quick Setup (Windows)

```powershell
# 1. Go to the server folder
cd server

# 2. Install dependencies
npm install

# 3. Create your environment file
Copy-Item .env.example .env
```

### 🔑 Configure `.env`

Open `.env` and fill in your own values:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password    # ← YOUR MySQL password
DB_NAME=student_attendance
DB_PORT=3306
JWT_SECRET=your_strong_random_secret_min_32_chars
JWT_EXPIRES_IN=1d
PORT=3000
ADMIN_USERNAME=admin
ADMIN_PASSWORD=your_admin_password # ← login credentials
```

> ⚠️ **Important**: `DB_PASSWORD` and `ADMIN_PASSWORD` must be real values — placeholders are rejected at startup.

### ▶️ Run the server

```powershell
# Production mode
npm start

# Development mode (auto-restart on file changes)
npm run dev
```

✅ The database and tables are **created automatically** on first startup — no manual SQL setup needed!

Then open **http://localhost:3000** in your browser and log in with your admin credentials.

---

## 🖥️ Using the App

Once logged in, navigate with the sidebar:

| Section | What you can do |
|---------|-----------------|
| **Dashboard** | See today's stats & attendance list at a glance |
| **Students** | Add new students, edit/delete existing ones, search by name |
| **Mark Attendance** | Type a roll number → student is marked present instantly |
| **Records** | View/filter attendance history and remove mistaken entries |

### 🎓 Roll Number Convention

Roll numbers are department-based with a prefix:

| Department              | Prefix    | Example   |
|-------------------------|-----------|-----------|
| Computer Science        | `CS`      | `CS-101`  |
| Software Engineering    | `SE`      | `SE-102`  |
| Mechanical Engineering  | `ME`      | `ME-103`  |
| Electrical Engineering  | `EE`      | `EE-104`  |
| Pharmacy                | `PHARMA`  | `PHARMA-105` |
| Doctor of Physical Therapy | `DPT`   | `DPT-106` |
| Medicine & Surgery      | `MBBS`    | `MBBS-107` |

---

## 🔌 API Reference

| Method   | Endpoint                    | Description                         | Auth |
|----------|-----------------------------|-------------------------------------|------|
| `POST`   | `/api/auth/login`           | Admin login → returns JWT           | ❌ |
| `GET`    | `/api/students`             | List students (`?search=`)          | ✅ |
| `POST`   | `/api/students`             | Create a student                    | ✅ |
| `PUT`    | `/api/students/:id`         | Update a student                    | ✅ |
| `DELETE` | `/api/students/:id`         | Delete student (+ their records)    | ✅ |
| `POST`   | `/api/attendance`           | Mark a student present              | ✅ |
| `GET`    | `/api/attendance`           | All records (`?date=&roll_number=`) | ✅ |
| `GET`    | `/api/attendance/today`     | Today's attendance                  | ✅ |
| `GET`    | `/api/attendance/stats`     | Dashboard statistics                | ✅ |
| `DELETE` | `/api/attendance/:id`       | Delete an attendance record         | ✅ |
| `GET`    | `/api/health`               | Health check                        | ❌ |

Protected endpoints require the header: `Authorization: Bearer <token>`

---

## 🐛 Troubleshooting

**`Access denied for user 'root'@'localhost'`**
→ Wrong MySQL credentials. Double-check `DB_USER` / `DB_PASSWORD` in `.env`, and confirm MySQL is running:
```powershell
Get-Service -Name "MySQL*"
```

**`EADDRINUSE: address already in use :::3000`**
→ Port 3000 is busy. Either change `PORT` in `.env`, or kill the process:
```powershell
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

**`DB_PASSWORD is not set` in `FATAL` error**
→ `.env` is missing or still has a placeholder password. Fill in your real MySQL password.

**Node can't find `mysql` command**
→ The MySQL binary isn't on your PATH. Use the full path, e.g.:
```powershell
"C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe" -u root -p
```

---

## 📜 License

This project is for educational / internal use.

---

Made with ❤️ by Azhan Abdullah

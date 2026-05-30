# 🏠 HostelMS — Hostel Management System

A **production-ready, full-stack Hostel Management System** built with the **MERN stack** (MongoDB, Express.js, React.js, Node.js). Features role-based dashboards for Admins, Wardens, and Students with real-time notifications, analytics, and comprehensive hostel automation.

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** v18+
- **MongoDB** (local or [MongoDB Atlas](https://www.mongodb.com/atlas))
- **npm** or **yarn**

### 1. Clone & Install
```bash
git clone <repo-url>
cd hostel-management

# Install root dependencies
npm install

# Install backend dependencies
cd backend && npm install && cd ..

# Install frontend dependencies
cd frontend && npm install && cd ..
```

### 2. Configure Environment
```bash
# Copy env example
cp backend/.env.example backend/.env

# Edit .env with your MongoDB URI and JWT secret
nano backend/.env
```

**Backend `.env`:**
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/hostel_management
JWT_SECRET=your_super_secret_key_here
JWT_EXPIRE=7d
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

### 3. Seed Sample Data
```bash
npm run seed
```

### 4. Run Development Servers
```bash
npm run dev
```
- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:5000
- **API Health:** http://localhost:5000/api/health

---

## 🔑 Demo Login Credentials

| Role    | Email                 | Password     |
|---------|-----------------------|--------------|
| Admin   | admin@hostel.com      | admin@123    |
| Warden  | warden@hostel.com     | warden@123   |
| Student | arjun@student.com     | student@123  |
| Student | priya@student.com     | student@123  |

---

## 🏗️ Project Structure

```
hostel-management/
├── backend/
│   ├── config/
│   │   └── db.js                 # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js     # Login, register, JWT
│   │   ├── studentController.js  # Student CRUD
│   │   ├── roomController.js     # Room management & allocation
│   │   ├── feeController.js      # Fee records & payments
│   │   ├── complaintController.js
│   │   ├── attendanceController.js
│   │   ├── notificationController.js
│   │   ├── dashboardController.js
│   │   └── userController.js
│   ├── middleware/
│   │   ├── auth.js               # JWT protect + authorize
│   │   ├── errorHandler.js       # Central error handler
│   │   └── upload.js             # Multer file upload
│   ├── models/
│   │   ├── User.js               # Base user (Admin/Warden/Student)
│   │   ├── Student.js            # Student profile
│   │   ├── Room.js               # Hostel rooms
│   │   ├── Allocation.js         # Room allocation records
│   │   ├── Fee.js                # Fee records with receipts
│   │   ├── Complaint.js          # Complaint with responses
│   │   ├── Attendance.js         # Daily attendance
│   │   └── Notification.js       # Announcements
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── studentRoutes.js
│   │   ├── roomRoutes.js
│   │   ├── feeRoutes.js
│   │   ├── complaintRoutes.js
│   │   ├── attendanceRoutes.js
│   │   ├── notificationRoutes.js
│   │   ├── dashboardRoutes.js
│   │   └── userRoutes.js
│   ├── utils/
│   │   └── seed.js               # Database seeder
│   ├── uploads/                  # Uploaded files
│   ├── .env
│   ├── .env.example
│   ├── package.json
│   └── server.js                 # Express + Socket.io entry
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   └── common/
    │   │       ├── index.jsx     # StatCard, Modal, Spinner, etc.
    │   │       └── NotificationBell.jsx
    │   ├── context/
    │   │   └── AuthContext.jsx   # Global auth state
    │   ├── layouts/
    │   │   └── DashboardLayout.jsx  # Sidebar + topbar
    │   ├── pages/
    │   │   ├── public/           # Landing, Login, Register, About
    │   │   ├── admin/            # Dashboard, Students, Rooms, Fees, etc.
    │   │   ├── student/          # Dashboard, Profile, Room, Fees, etc.
    │   │   ├── warden/           # Dashboard, Rooms, Attendance, Complaints
    │   │   └── shared/           # Profile (all roles)
    │   ├── services/
    │   │   └── api.js            # Axios API service layer
    │   ├── App.jsx               # Router + role-based protected routes
    │   ├── main.jsx
    │   └── index.css             # Tailwind + custom classes
    ├── index.html
    ├── vite.config.js
    ├── tailwind.config.js
    └── package.json
```

---

## 🔌 API Endpoints

### Auth
| Method | Endpoint                    | Access  | Description            |
|--------|-----------------------------|---------|------------------------|
| POST   | /api/auth/register          | Public  | Student registration   |
| POST   | /api/auth/login             | Public  | User login             |
| GET    | /api/auth/me                | Private | Get current user       |
| PUT    | /api/auth/updatepassword    | Private | Change password        |
| POST   | /api/auth/logout            | Private | Logout                 |

### Students
| Method | Endpoint           | Access        | Description       |
|--------|--------------------|---------------|-------------------|
| GET    | /api/students      | Admin, Warden | List all students |
| POST   | /api/students      | Admin         | Create student    |
| GET    | /api/students/me   | Student       | My profile        |
| GET    | /api/students/:id  | All           | Student by ID     |
| PUT    | /api/students/:id  | Admin, Self   | Update student    |
| DELETE | /api/students/:id  | Admin         | Delete student    |

### Rooms
| Method | Endpoint                        | Access        | Description      |
|--------|---------------------------------|---------------|------------------|
| GET    | /api/rooms                      | All           | List rooms       |
| POST   | /api/rooms                      | Admin         | Create room      |
| POST   | /api/rooms/allocate             | Admin, Warden | Allocate room    |
| PUT    | /api/rooms/allocations/:id/vacate | Admin, Warden | Vacate room    |
| PUT    | /api/rooms/:id                  | Admin, Warden | Update room      |
| DELETE | /api/rooms/:id                  | Admin         | Delete room      |

### Fees
| Method | Endpoint            | Access  | Description         |
|--------|---------------------|---------|---------------------|
| GET    | /api/fees           | All     | List fees           |
| POST   | /api/fees           | Admin   | Create fee record   |
| POST   | /api/fees/bulk      | Admin   | Generate bulk fees  |
| PUT    | /api/fees/:id/pay   | Admin   | Mark fee as paid    |

### Complaints
| Method | Endpoint                  | Access        | Description       |
|--------|---------------------------|---------------|-------------------|
| GET    | /api/complaints           | All           | List complaints   |
| POST   | /api/complaints           | Student       | Submit complaint  |
| POST   | /api/complaints/:id/respond | Admin, Warden | Add response    |
| PUT    | /api/complaints/:id       | Admin, Warden | Update status     |

### Attendance
| Method | Endpoint                         | Access        | Description          |
|--------|----------------------------------|---------------|----------------------|
| GET    | /api/attendance                  | All           | Get attendance       |
| POST   | /api/attendance                  | Admin, Warden | Mark attendance      |
| POST   | /api/attendance/bulk             | Admin, Warden | Bulk attendance      |
| GET    | /api/attendance/report/:mo/:yr   | Admin, Warden | Monthly report       |

### Dashboard
| Method | Endpoint              | Access  | Description            |
|--------|-----------------------|---------|------------------------|
| GET    | /api/dashboard/admin  | Admin   | Admin stats & charts   |
| GET    | /api/dashboard/student| Student | Student dashboard      |
| GET    | /api/dashboard/warden | Warden  | Warden dashboard       |

---

## 🗃️ Database Schema

### Users Collection
```
{ name, email, password(hashed), role(admin|warden|student), phone, avatar, isActive }
```

### Students Collection
```
{ user(ref), studentId, rollNumber, course, year, department, gender, dateOfBirth,
  address, parentName, parentPhone, admissionDate, status, feeStatus, bloodGroup }
```

### Rooms Collection
```
{ roomNumber, block, floor, type(Single|Double|Triple|Dormitory), capacity,
  occupiedCount, pricePerMonth, amenities[], status, warden(ref) }
```

### Allocations Collection
```
{ student(ref), room(ref), allocatedBy(ref), allocationDate, vacatingDate, status }
```

### Fees Collection
```
{ student(ref), amount, month, year, dueDate, paidDate, status, paymentMethod,
  transactionId, receiptNumber, collectedBy(ref) }
```

### Complaints Collection
```
{ student(ref), title, description, category, priority, status, assignedTo(ref),
  responses[{ respondedBy, message }], complaintNumber, resolvedAt }
```

### Attendance Collection
```
{ student(ref), date, status(present|absent|late|leave), markedBy(ref), inTime, outTime }
```

### Notifications Collection
```
{ title, message, type, targetRole, targetUser(ref), createdBy(ref), readBy[], priority, isActive }
```

---

## 🛠️ Tech Stack

**Frontend**
- React 18 + Vite
- React Router DOM v6
- Tailwind CSS
- Recharts (analytics charts)
- Axios
- React Hot Toast
- Socket.io-client
- date-fns

**Backend**
- Node.js + Express.js
- MongoDB + Mongoose
- JWT Authentication
- bcryptjs password hashing
- Socket.io (real-time)
- Multer (file uploads)
- Morgan (logging)

---

## 🚀 Deployment

### Deploy Backend to Render
1. Create new **Web Service** on [render.com](https://render.com)
2. Connect GitHub repo, set root to `backend/`
3. Build command: `npm install`
4. Start command: `npm start`
5. Add env variables (MONGO_URI, JWT_SECRET, CLIENT_URL, NODE_ENV=production)

### Deploy Frontend to Vercel
1. Create new project on [vercel.com](https://vercel.com)
2. Connect repo, set root to `frontend/`
3. Build: `npm run build`, Output: `dist`
4. Add env variable: `VITE_API_URL=https://your-backend.onrender.com`

> **Note:** Update `vite.config.js` proxy target or use `VITE_API_URL` for production builds.

---

## ✨ Features

| Feature | Admin | Warden | Student |
|---------|-------|--------|---------|
| Dashboard with analytics | ✅ | ✅ | ✅ |
| Student management (CRUD) | ✅ | 👁️ | 👁️ |
| Room management | ✅ | ✅ | 👁️ |
| Room allocation | ✅ | ✅ | — |
| Fee management | ✅ | Mark paid | 👁️ |
| Complaint handling | Full | Respond | Submit |
| Attendance marking | ✅ | ✅ | 👁️ |
| Notifications | Create | Create | Receive |
| Warden management | ✅ | — | — |
| Reports & charts | ✅ | — | — |
| Profile management | ✅ | ✅ | ✅ |

---

## 📝 License
MIT — Free for educational and personal use.

Built as a **Final Year Major Project** — suitable for resume, portfolio, and placement interviews.

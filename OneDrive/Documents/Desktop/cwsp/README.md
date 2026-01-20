# College Academic and Placement Management Portal

A comprehensive web-based platform to manage academic records, student profiles, certifications, and campus placement activities with role-based access control.

## 🎯 Project Overview

This portal provides a centralized system for:
- **Academic Management** - Marks entry, result publishing, performance tracking
- **Student Profiles** - Resume uploads, skills, certifications, GitHub/LinkedIn integration
- **Certificate Management** - Upload and approval workflow
- **Placement Management** - Company drives, application tracking, placement status
- **HR Profile Sharing** - Shareable read-only student profiles

## 👥 User Roles

- **Admin** - Complete system management
- **HOD** - Department oversight
- **Teacher** - Subject-wise student management
- **Class Teacher** - Complete student profiles and certificate approval
- **Examination Cell** - Marks entry and result publishing
- **Placement Cell** - Placement drives and application management
- **Student** - Profile management and placement applications

## 🛠️ Technology Stack

### Backend
- Node.js & Express.js
- MongoDB & Mongoose
- JWT Authentication
- Bcrypt, Multer, Nodemailer
- Express Validator, Helmet, CORS

### Frontend
- React 18 with TypeScript
- Material-UI (MUI)
- Redux Toolkit & RTK Query
- React Router v6
- React Hook Form + Zod
- Axios

## 📁 Project Structure

```
college-portal/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── models/
│   │   ├── controllers/
│   │   ├── routes/
│   │   ├── middleware/
│   │   ├── services/
│   │   ├── utils/
│   │   └── app.js
│   ├── uploads/
│   ├── server.js
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── features/
    │   ├── shared/
    │   ├── core/
    │   └── App.tsx
    └── package.json
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ LTS
- MongoDB 6+
- npm or pnpm

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create environment file:
```bash
cp env.example .env
```

4. Update `.env` with your configuration

5. Start development server:
```bash
npm run dev
```

Backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create environment file:
```bash
cp env.example .env
```

4. Start development server:
```bash
npm start
```

Frontend will run on `http://localhost:3000`

## 📊 Development Phases

✅ **Phase 1**: Project Setup & Architecture (Completed)
- Backend with Express, MongoDB, middleware
- Frontend with React, TypeScript, Material-UI
- Project structure and configurations

🔄 **Phase 2**: Authentication & Authorization (In Progress)
- User authentication with JWT
- Role-based access control
- Protected routes

📝 **Upcoming Phases**:
- Phase 3: User Management Module
- Phase 4: Academic Management Module
- Phase 5: Certificate Management
- Phase 6: Student Profile Enhancement
- Phase 7: Placement Management
- Phase 8: HR Profile Sharing
- Phase 9: Notifications System
- Phase 10: Testing & Deployment

## 📄 Documentation

- [Implementation Plan](./implementation_plan.md) - Detailed phased development roadmap
- [Recommendations](./recommendations.md) - Best practices and architecture patterns
- [Task Tracker](./task.md) - Development checklist

## 🤝 Contributing

This is a college project. For contributions, please follow the branching strategy and code review process.

## 📝 License

ISC

---

**Status**: Phase 1 Completed ✅  
**Next**: Implementing Authentication & Authorization System

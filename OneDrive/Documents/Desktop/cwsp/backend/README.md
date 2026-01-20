# College Portal Backend

Backend API for the College Academic and Placement Management Portal.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create `.env` file from `.env.example`:
```bash
cp env.example .env
```

3. Update `.env` with your configuration

4. Start development server:
```bash
npm run dev
```

## API Endpoints

- `GET /health` - Health check
- `GET /api` - API information

## Project Structure

```
backend/
├── src/
│   ├── config/        # Configuration files
│   ├── models/        # Mongoose models
│   ├── controllers/   # Request handlers
│   ├── routes/        # API routes
│   ├── middleware/    # Custom middleware
│   ├── services/      # Business logic
│   ├── utils/         # Utility functions
│   └── app.js         # Express app
├── uploads/           # File uploads
└── server.js          # Entry point
```

## Technologies

- Node.js & Express
- MongoDB & Mongoose
- JWT Authentication
- Bcrypt for password hashing
- Multer for file uploads
- Nodemailer for emails

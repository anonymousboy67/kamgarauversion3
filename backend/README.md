# Kaamgarau Backend API

Backend server for Kaamgarau freelance marketplace built with Node.js, Express, MongoDB, and JWT authentication.

## 🚀 Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables

Create a `.env` file in the backend root directory:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# MongoDB Connection (get this from MongoDB Atlas)
MONGODB_URI=your_mongodb_connection_string_here

# JWT Secret (generate a random secure string)
JWT_SECRET=your_very_secure_random_secret_key_here
JWT_EXPIRE=7d

# Frontend URL (for CORS)
FRONTEND_URL=http://localhost:3000
```

### 3. Run the Server

**Development mode (with auto-restart):**
```bash
npm run dev
```

**Production mode:**
```bash
npm start
```

Server will run on `http://localhost:5000`

## 📡 API Endpoints

### Authentication Routes (`/api/auth`)

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/auth/signup` | Public | Register new user |
| POST | `/api/auth/login` | Public | Login user |
| GET | `/api/auth/me` | Private | Get current user profile |
| PUT | `/api/auth/profile` | Private | Update user profile |
| PUT | `/api/auth/change-password` | Private | Change password |

### Health Check
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/health` | Public | Check server status |

## 🔐 Authentication

This API uses **JWT (JSON Web Tokens)** for authentication.

### Signup Request
```json
POST /api/auth/signup
{
  "email": "user@example.com",
  "password": "password123",
  "name": "John Doe",
  "portal": "freelancer"
}
```

### Login Request
```json
POST /api/auth/login
{
  "email": "user@example.com",
  "password": "password123"
}
```

### Response (Signup/Login)
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "_id": "...",
      "email": "user@example.com",
      "name": "John Doe",
      "portal": "freelancer",
      ...
    }
  }
}
```

### Using the Token

Include the token in the Authorization header for protected routes:

```
Authorization: Bearer <your_token_here>
```

## 📦 Database Schema

### User Model
- **Basic Info**: email, password (hashed), name, portal (freelancer/client)
- **Profile**: avatarUrl, phone, location
- **Freelancer Profile**: title, hourlyRate, skills, bio, completedJobsHistory
- **Client Profile**: companyName, postedJobsHistory
- **KYC**: kycStatus, kycData (documents, verification)
- **Status**: isActive, isOnline, lastLogin

## 🛠️ Tech Stack

- **Node.js** + **Express.js** - Backend framework
- **MongoDB** + **Mongoose** - Database
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **express-validator** - Input validation
- **CORS** - Cross-origin resource sharing
- **Multer** - File uploads (ready for implementation)

## 📁 Project Structure

```
backend/
├── src/
│   ├── config/
│   │   └── db.js                 # MongoDB connection
│   ├── models/
│   │   └── User.js               # User schema
│   ├── routes/
│   │   └── auth.js               # Auth routes
│   ├── controllers/
│   │   └── authController.js     # Auth logic
│   ├── middleware/
│   │   ├── auth.js               # JWT verification
│   │   ├── validate.js           # Input validation
│   │   └── errorHandler.js       # Error handling
│   ├── utils/
│   │   └── generateToken.js      # JWT token generation
│   └── server.js                 # Entry point
├── uploads/                       # File uploads directory
├── .env                          # Environment variables
├── .env.example                  # Example environment file
├── .gitignore
├── package.json
└── README.md
```

## 🔒 Security Features

- ✅ Password hashing with bcrypt
- ✅ JWT token-based authentication
- ✅ Input validation and sanitization
- ✅ Protected routes with middleware
- ✅ Portal-based authorization (freelancer/client)
- ✅ CORS configuration
- ✅ Error handling

## 🧪 Testing the API

Use tools like **Postman**, **Insomnia**, or **Thunder Client** (VS Code extension).

### Example: Testing Signup
1. Send POST request to `http://localhost:5000/api/auth/signup`
2. Set Content-Type header to `application/json`
3. Send body with email, password, name, portal
4. Copy the token from response

### Example: Testing Protected Route
1. Send GET request to `http://localhost:5000/api/auth/me`
2. Add Authorization header: `Bearer <your_token>`
3. Should return your user profile

## 📝 Next Steps

After authentication is working, you can add:
- [ ] Projects CRUD API
- [ ] Freelancer profiles API
- [ ] Applications/Hiring API
- [ ] Reviews/Ratings API
- [ ] KYC document upload
- [ ] Real-time notifications
- [ ] Search and filtering

## 🐛 Troubleshooting

**MongoDB connection error:**
- Check your MONGODB_URI in .env
- Ensure MongoDB Atlas IP whitelist includes your IP (or use 0.0.0.0/0 for development)

**CORS error:**
- Verify FRONTEND_URL matches your React app URL
- Check if frontend is running on port 3000

**Token validation error:**
- Ensure JWT_SECRET is set in .env
- Check token format in Authorization header: `Bearer <token>`

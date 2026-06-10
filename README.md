# Node.js Authentication System (Express & MongoDB)

A robust, modern backend authentication system built using Node.js, Express, and MongoDB. This project implements production-grade security practices including multi-token authentication, secure HTTP-only cookies, session tracking, input validation, rate limiting, and OTP-based email verification.

---

## 🚀 Key Features

*   **Secure Registration**: Registers users and hashes their passwords using **`bcrypt`** (10 salt rounds) for industry-standard security.
*   **Email Verification (OTP)**: Generates and sends a 6-digit verification code using Gmail OAuth2. The temporary OTP document is automatically deleted from MongoDB after 5 minutes using a **TTL index**.
*   **Rate Limiting**: Employs **`express-rate-limit`** to safeguard the authentication routes from brute force attacks and request flooding.
*   **Request Schema Validation**: Leverages **`Zod`** schemas to validate and sanitize incoming body payloads before controllers execute.
*   **Dual-Token Authentication**:
    *   **Access Token**: Short-lived JWT (15 minutes) sent via `Authorization: Bearer <accessToken>` headers.
    *   **Refresh Token**: Long-lived JWT (7 days) saved in secure, rotated, HTTP-Only cookies.
*   **Session Management & Device Tracking**:
    *   Saves active user sessions in MongoDB, including the user's IP address and browser info (User-Agent).
    *   **Refresh Token Rotation (RTR)**: Each time a new access token is requested, the refresh token is rotated and the database session is updated.
    *   **Single Device Logout**: Revokes the specific active refresh token session in the database.
    *   **Multi-Device Logout**: Revokes all active database session records for the user globally (e.g., "Logout from all devices").

---

## 🛠️ Tech Stack

*   **Runtime**: Node.js
*   **Framework**: Express.js
*   **Database**: MongoDB (via Mongoose ODM)
*   **Password Hashing**: `bcrypt` (slow, memory-hard hashing)
*   **Input Validation**: `zod`
*   **Rate Limiting**: `express-rate-limit`
*   **Tokens**: JSON Web Tokens (`jsonwebtoken`)
*   **Email Utility**: Nodemailer (configured with Google OAuth2)
*   **Utilities**: Morgan (HTTP logger), Cookie-Parser (cookie parser), Dotenv (config secrets)

---

## 📁 Folder Structure

```text
08_Authentication/
├── server.js                 # Server entry point
├── package.json              # Project dependencies and scripts
├── .env.example              # Sample environment configuration template
└── src/
    ├── app.js                # Express app initialization & middleware registration
    ├── config/
    │   ├── config.js         # Settings & environment validation
    │   └── database.js       # Database connection setup
    ├── controllers/
    │   └── auth.controller.js# Authentication business logic
    ├── middlewares/
    │   ├── auth.middleware.js# Access token extraction and verification middleware
    │   └── validate.middleware.js # Schema validation middleware wrapper
    ├── models/
    │   ├── user.model.js     # User account mongoose schema
    │   ├── session.model.js  # Active sessions mongoose schema
    │   └── otp.model.js      # Email verification mongoose schema (with TTL index)
    ├── routes/
    │   └── auth.routes.js    # Authentication API routes
    ├── services/
    │   └── email.service.js  # Email sending service
    ├── validators/
    │   └── auth.validator.js # Zod validation schemas
    └── utils/
        └── utils.js          # Helper functions (OTP generation & email HTML template)
```

---

## 📡 API Reference

All requests must be prefixed with `/api/auth`. 

### Rate Limiting Rules:
*   A maximum of **20 requests per 15 minutes** is allowed per IP on the `/register`, `/login`, and `/verify-email` endpoints.

---

### 1. Register User
*   **Endpoint**: `POST /register`
*   **Body**:
    ```json
    {
      "username": "johndoe",
      "email": "johndoe@example.com",
      "password": "securepassword123"
    }
    ```
*   **Validation Rules**:
    *   `username`: Required. Between 3 and 30 characters.
    *   `email`: Required. Must be a valid email structure (lowercased automatically).
    *   `password`: Required. Must be at least 8 characters long.

### 2. Verify Email
*   **Endpoint**: `POST /verify-email`
*   **Body**:
    ```json
    {
      "email": "johndoe@example.com",
      "otp": "123456"
    }
    ```
*   **Validation Rules**:
    *   `email`: Required. Must be a valid email structure.
    *   `otp`: Required. Must be a numeric string of exactly 6 digits.

### 3. Log In User
*   **Endpoint**: `POST /login`
*   **Body**:
    ```json
    {
      "email": "johndoe@example.com",
      "password": "securepassword123"
    }
    ```
*   **Response Headers**: Sets HttpOnly `refreshToken` cookie.
*   **Response Body**: Returns the `accessToken` and user information.

### 4. Fetch Profile
*   **Endpoint**: `GET /get-me`
*   **Headers**: `Authorization: Bearer <accessToken>`
*   **Description**: Protected profile route. Returns details of the verified, authenticated user.

### 5. Refresh Access Token
*   **Endpoint**: `GET /refresh-token`
*   **Cookies**: Requires `refreshToken` cookie.
*   **Description**: Verifies the old refresh token, generates a new refresh token, saves its hash to the database (Refresh Token Rotation), updates the browser cookie, and returns a new `accessToken`.

### 6. Log Out (Current Device)
*   **Endpoint**: `GET /logout`
*   **Headers**: `Authorization: Bearer <accessToken>`
*   **Cookies**: Requires `refreshToken` cookie.
*   **Description**: Invalidates the current session document in the database and clears the refresh token cookie.

### 7. Log Out (All Devices)
*   **Endpoint**: `GET /logout-all`
*   **Headers**: `Authorization: Bearer <accessToken>`
*   **Cookies**: Requires `refreshToken` cookie.
*   **Description**: Revokes all active database session records for the user and clears local cookies.

---

## ⚙️ Getting Started

### 1. Prerequisites
Ensure you have **Node.js** and **MongoDB** installed on your system.

### 2. Installation
Install the project dependencies:
```bash
npm install
```

### 3. Environment Configuration
Create a `.env` file in the root directory based on the `.env.example` template:
```env
PORT=8000
MONGO_URI=mongodb://localhost:27017/auth_db
JWT_SECRET=your_super_secret_jwt_key

# Google OAuth2 Credentials for Mail Sending
GOOGLE_USER=your_gmail@gmail.com
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_REFRESH_TOKEN=your_google_refresh_token
```

### 4. Running the Project
To run the server in development mode:
```bash
npm run dev
```
The server will boot and run on port `8000`.

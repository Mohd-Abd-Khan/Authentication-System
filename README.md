# 🛡️ ShieldAuth — Secure Authentication & Session Management Platform

[![React](https://img.shields.io/badge/React-19.2.6-61DAFB?logo=react&logoColor=black&style=for-the-badge)](https://react.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-20.x-339933?logo=node.js&logoColor=white&style=for-the-badge)](https://nodejs.org/)
[![Express.js](https://img.shields.io/badge/Express-5.2.x-000000?logo=express&logoColor=white&style=for-the-badge)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-9.x-47A248?logo=mongodb&logoColor=white&style=for-the-badge)](https://www.mongodb.com/)
[![JWT](https://img.shields.io/badge/JWT-JSON_Web_Tokens-000000?logo=json-web-tokens&logoColor=white&style=for-the-badge)](https://jwt.io/)
[![Zod](https://img.shields.io/badge/Zod-Validation-3068b7?logo=zod&logoColor=white&style=for-the-badge)](https://zod.dev/)

ShieldAuth is a full-stack, enterprise-grade authentication platform engineered with security, visual elegance, and performance in mind. Featuring a modern React SPA on the frontend and a robust Node.js/Express/MongoDB API on the backend, ShieldAuth demonstrates production-ready security patterns including **Refresh Token Rotation (RTR)**, **secure HTTP-Only cookie containment**, **SHA-256 OTP verification**, **device session tracking**, and a **fully responsive glassmorphic UI** featuring custom GPU-accelerated canvas animations.

---

## 📖 Table of Contents
1. [Why This Project Exists](#-why-this-project-exists)
2. [Key Features](#-key-features)
3. [Technical & Security Highlights](#%EF%B8%8F-technical--security-highlights)
4. [System Architecture & Flows](#-system-architecture--flows)
5. [Tech Stack Breakdown](#-tech-stack-breakdown)
6. [API Architecture & Reference](#-api-architecture--reference)
7. [Database Design & Schema Models](#-database-design--schema-models)
8. [Folder Structure](#-folder-structure)
9. [Installation & Local Setup](#-installation--local-setup)
10. [Production Deployment Guide](#%EF%B8%8F-production-deployment-guide)
11. [Engineering Decisions & Challenges Solved](#%EF%B8%8F-engineering-decisions--challenges-solved)
12. [Performance & Accessibility (WCAG)](#-performance--accessibility-wcag)
13. [Future Roadmaps](#-future-roadmaps)
14. [Author & Links](#-author--links)

---

## 🎯 Why This Project Exists

Most authentication guides demonstrate basic, insecure patterns: exposing JWTs in local storage (susceptible to XSS), using static refresh tokens (vulnerable to replay attacks), omitting rate limiting, or neglecting verification steps. 

**ShieldAuth** was built to bridge the gap between amateur tutorials and enterprise-level production standards. It demonstrates how to build a security-hardened authentication flow that safely handles tokens, registers device-specific browser metadata, enforces input sanity, isolates routes, and optimizes UX across all devices under a single, coherent design system.

---

## 🌟 Key Features

*   **Secure Session Containment**: Employs short-lived JWT Access Tokens (15 min) in-memory and long-lived JWT Refresh Tokens (7 days) stored in secure, `HttpOnly`, `Secure`, and `SameSite=Strict` cookies.
*   **Refresh Token Rotation (RTR)**: Instantly invalidates and updates the stored session hash on token refresh, protecting users from session hijacking and replay vectors.
*   **Dual-Logout Protocols**: Offers current-device logout (revoking the active session token) and global logout (revoking all active sessions for the user globally).
*   **SHA-256 OTP Email Verification**: Secures new registrations by emailing a 6-digit OTP code using Google OAuth2. Verification state is stored using a SHA-256 hash.
*   **Dynamic Localhost CORS Origin**: Avoids hardcoded development limits by validating incoming ports dynamically, preventing CORS locks when client servers change ports.
*   **Glassmorphic Design & Live Animations**: A stunning visual interface styled with glassmorphism, glowing gradients, GPU-accelerated background blobs, and complete Light/Dark theme syncing.
*   **Robust Input Validation**: Strict validation schemas enforced on the client and server utilizing the Zod library.

---

## 🛡️ Technical & Security Highlights

| Security Vector | Implementation Detail | Mitigation Benefit |
| :--- | :--- | :--- |
| **Cross-Site Scripting (XSS)** | Tokens are saved in-memory; Refresh tokens are held inside `HttpOnly` cookies. | Blocks malicious scripts from scraping authorization tokens. |
| **Cross-Site Request Forgery (CSRF)** | Cookie flags are set to `SameSite=Strict` and CORS explicitly restricts origins. | Prevents browsers from appending the auth cookie on cross-site requests. |
| **Token Hijacking & Reuse** | Rotates Refresh Token hashes on database session validation upon every rotate request. | If a token is reused or hijacked, the session chain is instantly revoked. |
| **Brute Force Attacks** | Enforces rate limiters (`express-rate-limit`) on auth routes (20 requests per 15 min per IP). | Shuts down automated login, registration, and OTP-guessing scripts. |
| **OTP Leak Protection** | Database stores a SHA-256 cryptographic hash of the 6-digit OTP code. | Even with read-access to the database, an attacker cannot retrieve active verification codes. |
| **Stale Data Accumulation** | MongoDB TTL (Time-To-Live) index automatically deletes expired OTPs after 300 seconds. | Cleans up database storage automatically without cron jobs or worker processes. |

---

## 🔮 System Architecture & Flows

### High-Level System Architecture
```
┌────────────────────────────────────────────────────────────────────────┐
│                              CLIENT (Vite SPA)                         │
│   ┌────────────────────────────────────────────────────────────────┐   │
│   │                     Glassmorphic UI / Themes                   │   │
│   └──────┬─────────────────────────────▲───────────────────────────┘   │
└──────────┼─────────────────────────────┼───────────────────────────────┘
           │ JSON Payloads               │ Rotated Access Tokens (In-Memory)
           │ HTTP Credentials            │ HttpOnly Cookies (Secure Session)
┌──────────▼─────────────────────────────┴───────────────────────────────┐
│                           API GATEWAY (Express)                        │
│   ┌───────────────────┐     ┌──────────────────┐     ┌─────────────┐   │
│   │  Rate Limiting    │ ──> │  Zod Validation  │ ──> │ Auth Routes │   │
│   └───────────────────┘     └──────────────────┘     └──────┬──────┘   │
└─────────────────────────────────────────────────────────────┼──────────┘
                                                              │
                                       ┌──────────────────────┴──────┐
                                       ▼                             ▼
                            ┌─────────────────────┐       ┌──────────────────────┐
                            │    MONGODB ATLAS    │       │     SMTP SERVICE     │
                            │  - Users / Sessions │       │ - Google OAuth2 API  │
                            │  - TTL OTP Hashes   │       │ - HTML Verification  │
                            └─────────────────────┘       └──────────────────────┘
```

### Full Authentication Lifecycle Flow
```
[ Register User ] ──> [ Generate 6-digit OTP ] ──> [ Send HTML via OAuth2 Gmail ]
                                                          │
   ┌──────────────────────────────────────────────────────┘
   ▼
[ Verify OTP ] ──> [ Match SHA-256 Hash ] ──> [ Mark User Active & Clear TTL Doc ]
                                                          │
   ┌──────────────────────────────────────────────────────┘
   ▼
[ Login User ] ──> [ Compare Bcrypt Password ] ──> [ Create Session & Track User-Agent ]
                                                          │
   ┌──────────────────────────────────────────────────────┘
   ▼
[ Access Routes ] ──> [ Send short-lived JWT ] ──> [ Refresh Session via HttpOnly Cookie ]
                                                          │
   ┌──────────────────────────────────────────────────────┘
   ▼
[ Logout Action ] ──> [ Revoke Active DB Session ] ──> [ Wipe Cookie Containers ]
```

---

## 🛠️ Tech Stack Breakdown

### Frontend (Client SPA)
*   **React 19 (SPA)**: Powered by functional components, custom hooks, and state context.
*   **Vite 8**: Serving super-fast Hot Module Replacement (HMR) and optimized build assets.
*   **Lucide React**: Clean, lightweight SVG icon package.
*   **Axios**: Configured with request/response interceptors to automatically fetch rotated access tokens on 401 expiration.
*   **CSS3**: Custom vanilla design system leveraging theme variables, glowing animations, and responsive breakpoints.

### Backend (RESTful API Gateway)
*   **Node.js & Express 5**: Asynchronous routing controllers and custom validation middlewares.
*   **Mongoose 9**: Object Document Mapping (ODM) layer for database interactions.
*   **JSON Web Tokens (JWT)**: Cryptographic signature and token encryption.
*   **Nodemailer**: Connects securely to the Google Mail API using Google Cloud OAuth2 credentials.
*   **Zod 4**: Type-safe parser for query, header, and body schema checks.
*   **Bcrypt**: Memory-hard password hashing using 10 rounds of salt generation.

---

## 📡 API Architecture & Reference

All route requests must be prefixed with `/api/auth`. All requests are validated against Zod schemas on arrival.

| Endpoint | Method | Auth Required | Rate Limited | Request Body | Description |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `/register` | `POST` | No | Yes (20/15m) | `username`, `email`, `password` | Registers an unverified user account and emails a verification OTP. |
| `/verify-email`| `POST` | No | Yes (20/15m) | `email`, `otp` | Validates the OTP hash, marks user verified, and deletes user OTP logs. |
| `/resend-otp` | `POST` | No | Yes (20/15m) | `email` | Deletes existing OTP records, creates a new OTP, and emails it. |
| `/login` | `POST` | No | Yes (20/15m) | `email`, `password` | Authorizes credentials, issues access token, sets cookie, logs session. |
| `/refresh-token`| `GET` | Refresh Cookie | No | *None* | Verifies cookie token, rotates refresh token hash in DB, issues new access token. |
| `/get-me` | `GET` | Bearer Token | No | *None* | Fetches the authenticated user profile. |
| `/logout` | `GET` | Bearer Token | No | *None* | Revokes the active session document and deletes the cookies. |
| `/logout-all` | `GET` | Bearer Token | No | *None* | Revokes all active database sessions globally for the user and clears cookies. |
| `/health` | `GET` | No | No | *None* | Global gateway health status check. Returns `{"status":"ok"}`. |

---

## 🗄️ Database Design & Schema Models

### User Schema (`userModel`)
Tracks core credentials, validation, and active status.
```javascript
{
  username: { type: String, required: true, unique: true },
  email:    { type: String, required: true, unique: true },
  password: { type: String, required: true },
  verified: { type: Boolean, default: false }
}
```

### Session Schema (`sessionModel`)
Tracks active device credentials to allow device auditing, token rotation validation, and global logouts.
```javascript
{
  user:             { type: mongoose.Schema.Types.ObjectId, ref: "user", required: true },
  refreshTokenHash: { type: String, required: true },
  ip:               { type: String, required: true },
  userAgent:        { type: String, required: true },
  revoked:          { type: Boolean, default: false },
  createdAt:        { type: Date },
  updatedAt:        { type: Date }
}
```

### OTP Schema (`otpModel`)
Temporary storage for email verification hashes. It leverages a MongoDB TTL index to clean up expired records automatically.
```javascript
{
  email:     { type: String, required: true },
  user:      { type: mongoose.Schema.Types.ObjectId, ref: "user", required: true },
  otpHash:   { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
}
// TTL Index: Automatically drops documents 300 seconds (5 minutes) after creation
otpSchema.index({ createdAt: 1 }, { expireAfterSeconds: 300 });
```

---

## 📁 Folder Structure

ShieldAuth is structured as a clear monorepo holding decoupled client and API codebases.

```text
ShieldAuth/
├── backend/                  # RESTful API Gateway
│   ├── server.js             # Application Entrypoint
│   ├── package.json          # Node dependencies & running scripts
│   ├── .env.example          # Sample environment configuration template
│   └── src/
│       ├── app.js            # Express middlewares, CORS & route registry
│       ├── config/
│       │   ├── config.js     # Env validation & global configurations
│       │   └── database.js   # MongoDB Atlas Mongoose connection
│       ├── controllers/
│       │   └── auth.controller.js # Auth operations (login, register, rotate, verify)
│       ├── middlewares/
│       │   ├── auth.middleware.js # Bearer Access Token extraction & verification
│       │   └── validate.middleware.js # Zod validation schema parsing middleware
│       ├── models/
│       │   ├── user.model.js  # Mongoose Schema for user profiles
│       │   ├── session.model.js # Mongoose Schema for device sessions
│       │   └── otp.model.js  # Mongoose Schema for verification OTPs (TTL)
│       ├── routes/
│       │   └── auth.routes.js # Endpoint routing registry
│       ├── services/
│       │   └── email.service.js # Google OAuth2 Gmail sender service
│       ├── utils/
│       │   └── utils.js      # OTP generators & HTML templates
│       └── validators/
│           └── auth.validator.js # Zod body payload validators
│
├── frontend/                 # Client React SPA
│   ├── index.html            # SPA Entrypoint HTML
│   ├── package.json          # Vite dependencies & scripts
│   ├── vite.config.js        # React plugin configs
│   ├── eslint.config.js      # Project code quality settings
│   ├── .env                  # Port variables pointing to Gateway
│   └── src/
│       ├── main.jsx          # DOM Initializer
│       ├── App.jsx           # Theme toggle, toast systems, and screen routes
│       ├── index.css         # Custom Vanilla Design System (Variables, Animations)
│       ├── api.js            # Axios Interceptors, baseURLs, & Error Parsing
│       ├── context/
│       │   └── AuthContext.jsx # Global User authentication and theme contexts
│       └── components/
│           ├── AuthForm.jsx  # Register & Login glassmorphic forms
│           ├── VerifyOtp.jsx # 6-digit verification code form with countdowns
│           └── Dashboard.jsx # Active profile information and security panel
```

---

## ⚙️ Installation & Local Setup

### 1. Prerequisites
*   **Node.js** (v18 or higher recommended)
*   **MongoDB** (Local instance or MongoDB Atlas Connection URI)
*   Google Developer Account (to obtain Google Mail OAuth2 credentials for sending emails)

### 2. Clone the Repository
```bash
git clone https://github.com/Mohd-Abd-Khan/Authentication-System.git
cd Authentication-System
```

### 3. Backend Setup
1. Open a terminal and navigate to the `backend` folder:
   ```bash
   cd backend
   npm install
   ```
2. Create a `.env` file based on the `.env.example` template:
   ```env
   PORT=8000
   MONGO_URI=mongodb://localhost:27017/shieldauth
   JWT_SECRET=your_long_cryptographic_secret_key
   
   # Google OAuth2 Credentials
   GOOGLE_USER=your_gmail@gmail.com
   GOOGLE_CLIENT_ID=your_oauth_client_id
   GOOGLE_CLIENT_SECRET=your_oauth_client_secret
   GOOGLE_REFRESH_TOKEN=your_oauth_refresh_token
   ```

### 4. Frontend Setup
1. Open a new terminal and navigate to the `frontend` folder:
   ```bash
   cd frontend
   npm install
   ```
2. Create a `.env` file specifying the API gateway URL:
   ```env
   VITE_API_URL=http://localhost:8000/api/auth
   ```

### 5. Running the Application Locally
*   **Start the Backend Gateway**:
    ```bash
    cd backend
    npm run dev
    ```
    The server will start listening on port `8000`.
*   **Start the Frontend client**:
    ```bash
    cd frontend
    npm run dev
    ```
    Vite will start the client dev server (typically on port `5173` or `5174`). Open the provided localhost URL in your browser.

---

## ⚡ Production Deployment Guide

Deploying ShieldAuth requires configuring environment variables and security settings for production:

### 1. Backend API Gateway
*   **Environment Settings**: Set `NODE_ENV=production` to disable verbose development logs.
*   **CORS Configuration**: Set `FRONTEND_URL` to your production frontend URL (e.g. `https://shieldauth.dev`). This restricts requests to your production client.
*   **Database**: Ensure the production MongoDB cluster has active index creation enabled so the `otp` collection TTL index compiles successfully.

### 2. Frontend React SPA
*   **API Connection**: Set the production backend URL:
    ```env
    VITE_API_URL=https://api.shieldauth.dev/api/auth
    ```
*   **Build the Production Bundle**:
    ```bash
    npm run build
    ```
    This generates static HTML, CSS, and JS assets in the `dist` folder, ready to be served via CDN services like Vercel, Netlify, or AWS CloudFront.

---

## 🛠️ Engineering Decisions & Challenges Solved

### 1. Resolving Token Expiration with Axios Interceptors
*   **Challenge**: When the short-lived 15-minute access token expires, standard apps crash, redirect users to login, or fail silently.
*   **Solution**: We implemented an Axios interceptor in [api.js](file:///d:/NODE_BY_THAPA_TECH/08_Authentication/frontend/src/api.js). When a `401 Unauthorized` error occurs on a request, the interceptor pauses the request pipeline, performs a GET call to `/refresh-token` (sending the HttpOnly cookie), updates the in-memory access token, and retries the original request. This provides a seamless, uninterrupted user experience.

### 2. Mitigation of Port Conflicts in Dev Environments (Dynamic CORS)
*   **Challenge**: In local environments, Vite can fall back to another port (e.g. `5174`) if `5173` is occupied. Standard backend CORS policies use a hardcoded string, causing requests from the new port to be blocked.
*   **Solution**: Configured the backend CORS origin rule in [app.js](file:///d:/NODE_BY_THAPA_TECH/08_Authentication/backend/src/app.js) to validate origins dynamically. It matches local ports using `origin.startsWith("http://localhost:")`, allowing the backend to support dynamic development ports while restricting unauthorized domains in production.

### 3. Preventing Clock Drift in Verification Countdowns
*   **Challenge**: Standard React timers decrementing numbers on a `1-second` interval slowly drift due to rendering queue delays and browser optimization cycles (tab backgrounding).
*   **Solution**: Implemented a clock-synced calculator inside [VerifyOtp.jsx](file:///d:/NODE_BY_THAPA_TECH/08_Authentication/frontend/src/components/VerifyOtp.jsx). It stores the target expiry timestamp in `localStorage` and calculates the remaining seconds by comparing it directly to the system clock (`Date.now()`). This ensures accurate countdown times even if the browser tab is backgrounded.

---

## 🎨 Performance & Accessibility (WCAG)

*   **GPU-Accelerated CSS Animations**: The SaaS background contains glowing gradient circles that translate and scale dynamically. By animating these blobs using CSS `transform` (instead of top, left, width, or height), we bypass the browser's paint and layout engines, yielding 60fps animations with minimal CPU utilization.
*   **WCAG AA Compliance**: All text colors, form inputs, indicators, buttons, and theme states were evaluated for visual contrast, meeting WCAG AA requirements in both Light and Dark theme modes.
*   **Keyboard Navigation & Focus Control**: Interactive controls feature explicit focus indicators (`outline`), and password toggle buttons use correct `tabindex` attributes for screen readers.

---

## 🚀 Future Roadmaps
- [ ] Add Multi-Factor Authentication (MFA) via Authenticator apps (TOTP).
- [ ] Implement password reset flows with temporary email links.
- [ ] Add Social Sign-In (OAuth2 for GitHub, Google) alongside credential auth.
- [ ] Implement database session monitoring dashboards showing active user sessions.

---

## 👥 Author & Links

Developed with care by **Mohd Abdullah Khan**:

*   **GitHub**: [@Mohd-Abd-Khan](https://github.com/Mohd-Abd-Khan)
*   **LinkedIn**: [Mohd Abdullah Khan](https://www.linkedin.com/in/mohd-abdullah-khan-18407537b/)
*   **Source Code**: [ShieldAuth Repository](https://github.com/Mohd-Abd-Khan/Authentication-System)

---

## 📄 License
This project is open-source and licensed under the [MIT License](LICENSE).

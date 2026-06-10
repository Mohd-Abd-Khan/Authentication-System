# Authentication Project: Flow, Structure & Security Notes

This document contains a beginner-friendly overview of the project structure, startup sequence, core authentication flows, and security critiques/recommendations.

---

## 1. Directory Structure & Key Files

Here is what each folder and file does in this project:

```text
08_Authentication/
│
├── server.js               # Starts the database connection and the Express server.
└── src/
    ├── app.js              # Initializes Express, configures global middlewares, and registers routes.
    │
    ├── config/             # Configuration files.
    │   ├── config.js       # Validates and exports environment variables (.env).
    │   └── database.js     # Manages the connection to MongoDB.
    │
    ├── routes/             # Defines API endpoints.
    │   └── auth.routes.js  # Maps URLs (like /register) to controller functions.
    │
    ├── controllers/        # Business logic handlers.
    │   └── auth.controller.js # Performs actions like register, verify, login, refresh, and logout.
    │
    ├── models/             # Database Schemas (Data structure).
    │   ├── user.model.js   # User accounts (username, email, password hash, verified status).
    │   ├── session.model.js# Active login sessions (refresh tokens, IP, User-Agent).
    │   └── otp.model.js    # Temporary OTP verification codes.
    │
    ├── services/           # External helpers.
    │   └── email.service.js# Communicates with Gmail API to send email alerts.
    │
    └── utils/              # Helper utilities.
        └── utils.js        # Generates random OTP digits and builds HTML email layouts.
```

---

## 2. Server Startup Sequence

When you run `npm run dev`, the following chain reaction happens:
1. **`server.js` starts**: 
   * It calls `connectDB()` from `src/config/database.js` to connect to MongoDB.
   * It starts listening for requests on port `8000` via `app.listen()`.
2. **`src/app.js` runs**:
   * Registers global middleware: parses incoming JSON bodies (`express.json()`), parses cookies (`cookieParser()`), and logs requests (`morgan("dev")`).
   * Mounts the authentication routes on the path `/api/auth`.
3. **`src/routes/auth.routes.js` redirects traffic**:
   * When a client hits `/api/auth/register`, it passes request and response objects to `authController.register`.

---

## 3. Core Authentication Workflows

### Flow A: Registration & Email Verification (Sign Up)

```mermaid
sequenceDiagram
    participant User
    participant Controller (register)
    participant Database (MongoDB)
    participant Email Service
    
    User->>Controller (register): Submits username, email & password
    Controller (register)->>Database (MongoDB): Checks if username/email already exists
    Note over Controller (register): Password is encrypted (hashed)
    Controller (register)->>Database (MongoDB): Creates new User (verified: false)
    Note over Controller (register): Generates a random 6-digit OTP
    Controller (register)->>Database (MongoDB): Stores OTP Hash linked to User
    Controller (register)->>Email Service: Sends email containing raw 6-digit OTP
    Controller (register)->>User: Returns "User registered. Please check email."
    
    User->>Controller (verifyEmail): Submits email & the 6-digit OTP
    Note over Controller (verifyEmail): Hashes the OTP to compare with Database
    Controller (verifyEmail)->>Database (MongoDB): Finds OTP match & updates User (verified: true)
    Controller (verifyEmail)->>Database (MongoDB): Deletes the OTP records
    Controller (verifyEmail)->>User: Returns "Email verified successfully!"
```

---

### Flow B: User Login (Creating a Session)

```mermaid
sequenceDiagram
    participant User
    participant Controller (login)
    participant Database (MongoDB)
    
    User->>Controller (login): Submits email & password
    Controller (login)->>Database (MongoDB): Finds User by email & verifies password hash
    Note over Controller (login): Creates a Refresh Token (Valid for 7 days)
    Note over Controller (login): Records a Session in DB with IP & Browser info
    Note over Controller (login): Creates an Access Token (Valid for 15 minutes)
    Controller (login)->>User: Sets HTTP-Only Cookie (Refresh Token) & returns Access Token in body
```

---

### Flow C: Complete Lifecycle Flow Graph

Here is the complete step-by-step visual map of how a user moves through registration, verification, and logging in:

```mermaid
flowchart TD
    %% Styling
    classDef user fill:#e1f5fe,stroke:#01579b,stroke-width:2px;
    classDef server fill:#fff9c4,stroke:#fbc02d,stroke-width:2px;
    classDef db fill:#e8f5e9,stroke:#2e7d32,stroke-width:2px;
    classDef email fill:#ede7f6,stroke:#5e35b1,stroke-width:2px;

    subgraph PHASE 1: User Registration
        A([User enters Username, Email, Password]) --> B[POST /api/auth/register]
        B --> C{Does User already exist?}
        C -- Yes --> D[Return Error: 409 Conflict]
        C -- No --> E[Hash password using SHA-256]
        E --> F[(Save User in DB: verified = false)]
        F --> G[Generate 6-digit random OTP]
        G --> H[Hash the OTP]
        H --> I[(Save OTP Hash & User ID in DB)]
        I --> J[Send raw OTP email to User via Nodemailer]
    end

    subgraph PHASE 2: Email Verification
        K([User opens email and copies 6-digit OTP]) --> L[POST /api/auth/verify-email]
        L --> M[Hash the entered OTP]
        M --> N{Does Hash match database record?}
        N -- No --> O[Return Error: 400 Invalid OTP]
        N -- Yes --> P[(Update User in DB: verified = true)]
        P --> Q[(Delete OTP records from DB)]
        Q --> R[Return Success: Account Verified!]
    end

    subgraph PHASE 3: Login & Session Creation
        S([User enters Email & Password]) --> T[POST /api/auth/login]
        T --> U[(Find User by email in DB)]
        U --> V{Is User verified?}
        V -- No --> W[Return Error: 401 Not Verified]
        V -- Yes --> X{Does Password hash match DB?}
        X -- No --> Y[Return Error: 401 Invalid Password]
        X -- Yes --> Z[Generate Refresh Token 7-day expiry]
        Z --> AA[Hash the Refresh Token]
        AA --> AB[(Save Session in DB: user, refresh token hash, IP, browser info)]
        AB --> AC[Generate Access Token 15-minute expiry]
        AC --> AD[Set Refresh Token in secure HTTP-Only Cookie]
        AD --> AE[Send Access Token in JSON response body]
        AE --> AF([User successfully Logged In!])
    end

    %% Apply Classes
    class A,K,S,AF user;
    class B,C,D,E,G,H,J,L,M,N,O,R,T,V,X,Z,AA,AC,AD,AE server;
    class F,I,P,Q,U,AB db;
    class J email;
```

---

## 4. Key Concepts to Know (Simplified)

*   **Hashing**: A one-way security transformation. Password strings are transformed into a long garbled text (hash). The backend can never retrieve the original password; it can only compare the hashed version of a new login attempt with the hashed version stored in the database.
*   **Access Token**: A temporary ticket (valid for 15 minutes) passed in the `Authorization` request header. It allows the frontend to request secure user data quickly without hitting the database repeatedly.
*   **Refresh Token**: A long-term key (valid for 7 days) stored securely in the browser's cookies. When the Access Token expires, the client uses the Refresh Token to automatically fetch a new Access Token.
*   **HttpOnly Cookies**: Cookies that cannot be accessed by client-side Javascript code. This completely protects the Refresh Token from Cross-Site Scripting (XSS) extraction attacks.

---

## 5. Security Critiques & Suggested Improvements

Once you have finished reviewing the current codebase, here are the exact improvements we recommend implementing to make this project production-ready:

| Issue Identified | Reason it is a Risk | Suggested Improvement |
| :--- | :--- | :--- |
| **SHA-256 Password Hashing** | SHA-256 is designed to be extremely fast. Attackers can brute-force millions of password combinations per second on modern GPUs. | Replace with **`bcrypt`** or **`argon2`**, which use slow, memory-hard hashing functions. |
| **Refresh Token Database Bug** | The `refreshToken` rotation generates a new hash but never updates the database record. The user gets locked out on their second refresh request. | Modify `refreshToken` controller to save the updated token hash back to the `sessions` collection. |
| **Cookie Max-Age Calculation** | The refresh cookie's `maxAge` is calculated as `7 * 24 * 60 * 1000` (evaluates to **7 hours**, not 7 days). | Change calculation to `7 * 24 * 60 * 60 * 1000` to properly match the 7-day token expiration. |
| **No Route Protection Middleware** | Route validation (checking JWT signatures) is written directly inside the `getMe` controller method. | Create a reusable `authenticateToken` Express middleware function to protect endpoints cleanly. |
| **No Input Validation Schemas** | Controllers manually extract variables from requests without structural validation. | Integrate **`Zod`** or **`Joi`** to validate request payloads (e.g. checking that an email format is valid). |
| **No Rate Limiting** | Attackers can make unlimited login, registration, or OTP verification attempts. | Apply **`express-rate-limit`** middleware to protect critical endpoints. |
| **No OTP Expiration Enforcement** | The database does not verify the timestamp of when the OTP was sent, meaning codes never expire. | Use MongoDB's Time-To-Live (TTL) index features to automatically delete OTP documents after 5 minutes. |

---

## 6. Architecture & Dependency Flow

Here is a diagram representing how the files in this project interact and depend on one another when processing a request:

```mermaid
graph TD
    Client[Client Browser / Frontend]
    ServerJS[server.js]
    AppJS[src/app.js]
    DB[src/config/database.js]
    Routes[src/routes/auth.routes.js]
    Controller[src/controllers/auth.controller.js]
    Models[src/models]
    EmailService[src/services/email.service.js]
    Utils[src/utils/utils.js]
    MongoDB[(MongoDB)]
    Nodemailer[Gmail / Nodemailer]

    Client -- 1. HTTP Requests --> AppJS
    ServerJS -- A. Initializes --> AppJS
    ServerJS -- B. Connects --> DB
    DB -- C. Establishes Connection --> MongoDB

    AppJS -- 2. Routes request --> Routes
    Routes -- 3. Calls handler --> Controller
    Controller -- 4. Interacts with --> Models
    Models -- 5. Maps to Schemas --> MongoDB
    Controller -- 6. Generates mail format --> Utils
    Controller -- 7. Triggers mail dispatch --> EmailService
    EmailService -- 8. Sends email via SMTP --> Nodemailer
```

### Architecture Notes:
1. **Separation of Concerns**: Each file handles exactly one responsibility:
   * **Entry Point (`server.js`)**: Starts the application process.
   * **Router (`auth.routes.js`)**: Decides *which route* receives the traffic.
   * **Controller (`auth.controller.js`)**: Decides *what actions* are taken.
   * **Models (Schemas)**: Define *how data looks* in the database.
   * **Services / Utils**: Contain helper actions (sending mail, hashing) that keep the controller code clean.
2. **Request Lifecycle**: Every request enters through `app.js`, goes through the routes to the controller, queries the models (database), and returns a response. Extra features like sending an email are handled asynchronously by services to ensure responses return quickly.

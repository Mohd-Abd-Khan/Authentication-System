# Application Startup Guide

This guide explains how to configure and run the unified authentication application. The project is split into two directories:
*   `backend/`: Node.js, Express, and MongoDB backend application.
*   `frontend/`: React.js and Vite client application.

---

## 🛠️ Step 1: Run the Backend Server

1.  **Navigate to the backend directory**:
    ```bash
    cd backend
    ```
2.  **Verify or Install dependencies** (Optional, if packages are missing):
    ```bash
    npm install
    ```
3.  **Configure environment variables**:
    Copy the sample `.env.example` file to a new file named `.env`:
    ```bash
    cp .env.example .env
    ```
    Open the newly created `.env` file and verify or fill in your configuration:
    *   `PORT=8000` (Default API port)
    *   `MONGO_URI` (Your MongoDB connection URI)
    *   `JWT_SECRET` (Your private key)
    *   `GOOGLE_USER` and OAuth tokens (Gmail OAuth2 settings for Nodemailer email service)
4.  **Start the server in development mode**:
    ```bash
    npm run dev
    ```
    *You should see the following logs on successful startup:*
    ```text
    Server is running on port number 8000..
    connected to DataBase
    ```

---

## 💻 Step 2: Run the Frontend Server

1.  **Open a new terminal window** and navigate to the frontend directory:
    ```bash
    cd frontend
    ```
2.  **Verify or Install dependencies** (Optional):
    ```bash
    npm install
    ```
3.  **Start the React Vite development server**:
    ```bash
    npm run dev
    ```
    *The frontend will boot up and start running on:*
    ```text
    Local: http://localhost:5173/
    ```

---

## 🔍 Step 3: Access the Application

Open your browser and navigate to:
👉 **[http://localhost:5173](http://localhost:5173)**

### What you can test:
*   **Sign Up**: Fill out username, email, and password. An OTP will be emailed to your inbox.
*   **Email Verification**: Enter the 6-digit verification code.
*   **Sign In**: Log in using your email and password.
*   **Theme Toggle**: Click the Sun/Moon icon in the header to switch between Light and Dark modes.
*   **Token Refresh Rotation**: Click "Rotate Access Token" on the dashboard. Observe the network tab as it silently fetches a rotated JWT refresh token.
*   **Logout (Device)**: Invalidate your current device session.
*   **Global Logout**: Revoke all session keys globally across every browser and device.

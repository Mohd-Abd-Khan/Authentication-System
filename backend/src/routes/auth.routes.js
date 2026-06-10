import { Router } from "express";
import rateLimit from "express-rate-limit";
import * as authController from "../controllers/auth.controller.js";
import { requireAuth } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import {
  registerSchema,
  loginSchema,
  verifyEmailSchema,
  resendOtpSchema
} from "../validators/auth.validator.js";

const authRouter = Router();

// Rate limiter for authentication endpoints to prevent brute-force attacks
const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20, // Limit each IP to 20 requests per windowMs for authentication
  message: {
    message: "Too many authentication requests, please try again after 15 minutes"
  },
  standardHeaders: true,
  legacyHeaders: false,
});

/*
 * POST /api/auth/register
 * Validates input and applies rate limiting.
 */
authRouter.post(
  "/register",
  authRateLimiter,
  validate(registerSchema),
  authController.register
);

/*
 * POST /api/auth/login
 * Validates credentials and applies rate limiting.
 */
authRouter.post(
  "/login",
  authRateLimiter,
  validate(loginSchema),
  authController.login
);

/*
 * POST /api/auth/verify-email
 * Changed from GET to POST to correctly support body payload validation.
 */
authRouter.post(
  "/verify-email",
  authRateLimiter,
  validate(verifyEmailSchema),
  authController.verifyEmail
);

/*
 * POST /api/auth/resend-otp
 * Resends a verification OTP code.
 */
authRouter.post(
  "/resend-otp",
  authRateLimiter,
  validate(resendOtpSchema),
  authController.resendOtp
);

/*
 * GET /api/auth/refresh-token
 * Public endpoint that handles its own token validation from cookies.
 */
authRouter.get("/refresh-token", authController.refreshToken);

/*
 * GET /api/auth/get-me
 * Protected by authorization middleware.
 */
authRouter.get("/get-me", requireAuth, authController.getMe);

/*
 * GET /api/auth/logout
 * Protected by authorization middleware.
 */
authRouter.get("/logout", requireAuth, authController.logout);

/*
 * GET /api/auth/logout-all
 * Protected by authorization middleware.
 */
authRouter.get("/logout-all", requireAuth, authController.logoutAll);

export default authRouter;
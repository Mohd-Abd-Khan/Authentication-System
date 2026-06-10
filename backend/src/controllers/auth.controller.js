import userModel from "../models/user.model.js";
import crypto from "crypto";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import config from "../config/config.js";
import sessionModel from "../models/session.model.js";
import { sendEmail } from "../services/email.service.js";
import otpModel from "../models/otp.model.js";
import { generateOTP, getOtpHtml } from "../utils/utils.js";

export async function register(req, res) {
  try {
    const { username, email, password } = req.body;

    const isAlreadyRegistered = await userModel.findOne({
      $or: [{ username }, { email }]
    });

    if (isAlreadyRegistered) {
      return res.status(409).json({
        message: "Username or email already exists"
      });
    }

    // Modern Standard: Hash password securely using bcrypt
    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await userModel.create({
      username,
      email,
      password: hashedPassword,
    });

    const otp = generateOTP();
    const html = getOtpHtml(otp);

    // Keep SHA-256 for short-lived 6-digit OTP codes
    const otpHash = crypto.createHash("sha256").update(otp).digest("hex");

    const otpDoc = await otpModel.create({
      email,
      user: user._id,
      otpHash,
    });

    await sendEmail(email, "OTP Verification", `Your OTP code is ${otp}`, html);

    res.status(201).json({
      message: "User registered successfully",
      user: {
        username: user.username,
        email: user.email,
        verified: user.verified,
      },
      otp: {
        expiresAt: new Date(otpDoc.createdAt.getTime() + 300 * 1000)
      }
    });
  } catch (error) {
    res.status(500).json({
      message: "Internal server error during registration",
      error: error.message
    });
  }
}

export async function login(req, res) {
  try {
    const { email, password } = req.body;

    const user = await userModel.findOne({ email });

    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password"
      });
    }

    if (!user.verified) {
      return res.status(401).json({
        message: "Email is not verified"
      });
    }

    // Modern Standard: Compare passwords securely using bcrypt
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(401).json({
        message: "Invalid email or password"
      });
    }

    const refreshToken = jwt.sign(
      { id: user._id },
      config.JWT_SECRET,
      { expiresIn: "7d" }
    );

    const refreshTokenHash = crypto.createHash("sha256").update(refreshToken).digest("hex");

    const session = await sessionModel.create({
      user: user._id,
      refreshTokenHash,
      ip: req.ip,
      userAgent: req.headers["user-agent"]
    });

    const accessToken = jwt.sign(
      { id: user._id, sessionId: session._id },
      config.JWT_SECRET,
      { expiresIn: "15m" }
    );

    // Cookie set correctly for 7 days
    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: true,
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days in milliseconds
    });

    res.status(200).json({
      message: "Logged in successfully",
      user: {
        username: user.username,
        email: user.email,
      },
      accessToken,
    });
  } catch (error) {
    res.status(500).json({
      message: "Internal server error during login",
      error: error.message
    });
  }
}

export async function getMe(req, res) {
  try {
    // Simplified: req.user is set by requireAuth middleware
    const user = await userModel.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    res.status(200).json({
      message: "User profile fetched successfully",
      user: {
        username: user.username,
        email: user.email,
      }
    });
  } catch (error) {
    res.status(500).json({
      message: "Internal server error during fetching profile",
      error: error.message
    });
  }
}

export async function refreshToken(req, res) {
  try {
    const token = req.cookies.refreshToken;

    if (!token) {
      return res.status(401).json({
        message: "Refresh token not found"
      });
    }

    let decoded;
    try {
      decoded = jwt.verify(token, config.JWT_SECRET);
    } catch (err) {
      return res.status(401).json({
        message: "Invalid or expired refresh token"
      });
    }

    const refreshTokenHash = crypto.createHash("sha256").update(token).digest("hex");

    const session = await sessionModel.findOne({
      refreshTokenHash,
      revoked: false,
    });

    if (!session) {
      return res.status(401).json({
        message: "Invalid refresh token session",
      });
    }

    // Generate new Access and Refresh tokens
    const accessToken = jwt.sign(
      { id: decoded.id, sessionId: session._id },
      config.JWT_SECRET,
      { expiresIn: "15m" }
    );
    
    const newRefreshToken = jwt.sign(
      { id: decoded.id },
      config.JWT_SECRET,
      { expiresIn: "7d" }
    );
    
    const newRefreshTokenHash = crypto.createHash("sha256").update(newRefreshToken).digest("hex");

    // Fix Bug: Update the session with the new rotated Refresh Token Hash!
    session.refreshTokenHash = newRefreshTokenHash;
    await session.save();

    // Fix Bug: set cookie maxAge correctly to 7 days (instead of 7 hours) and fix sameSite typo
    res.cookie("refreshToken", newRefreshToken, {
      httpOnly: true,
      secure: true,
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days in milliseconds
    });

    res.status(200).json({
      message: "Access token refreshed successfully",
      accessToken
    });
  } catch (error) {
    res.status(500).json({
      message: "Internal server error during refreshing token",
      error: error.message
    });
  }
}

export async function logout(req, res) {
  try {
    const sessionId = req.user.sessionId;

    const session = await sessionModel.findById(sessionId);
    if (session) {
      session.revoked = true;
      await session.save();
    }

    res.clearCookie("refreshToken", {
      httpOnly: true,
      secure: true,
      sameSite: "strict"
    });

    res.status(200).json({
      message: "Logged out successfully"
    });
  } catch (error) {
    res.status(500).json({
      message: "Internal server error during logout",
      error: error.message
    });
  }
}

export async function logoutAll(req, res) {
  try {
    const userId = req.user.id;

    // Revoke all sessions associated with the user
    await sessionModel.updateMany(
      { user: userId, revoked: false },
      { revoked: true }
    );

    res.clearCookie("refreshToken", {
      httpOnly: true,
      secure: true,
      sameSite: "strict"
    });

    res.status(200).json({
      message: "Logged out from all devices successfully"
    });
  } catch (error) {
    res.status(500).json({
      message: "Internal server error during global logout",
      error: error.message
    });
  }
}

export async function verifyEmail(req, res) {
  try {
    const { otp, email } = req.body;

    const otpHash = crypto.createHash("sha256").update(otp).digest("hex");

    const otpDoc = await otpModel.findOne({
      email,
      otpHash,
    });

    if (!otpDoc) {
      return res.status(400).json({
        message: "Invalid or expired OTP"
      });
    }

    const user = await userModel.findByIdAndUpdate(
      otpDoc.user,
      { verified: true },
      { new: true }
    );

    // Delete all OTPs for this user now that they are verified
    await otpModel.deleteMany({
      user: otpDoc.user
    });

    res.status(200).json({
      message: "Email verified successfully",
      user: {
        username: user.username,
        email: user.email,
        verified: user.verified
      }
    });
  } catch (error) {
    res.status(500).json({
      message: "Internal server error during email verification",
      error: error.message
    });
  }
}

export async function resendOtp(req, res) {
  try {
    const { email } = req.body;

    const user = await userModel.findOne({ email });

    if (!user) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    if (user.verified) {
      return res.status(400).json({
        message: "Email is already verified"
      });
    }

    // Delete existing OTPs for the user to avoid accumulation
    await otpModel.deleteMany({ email });

    const otp = generateOTP();
    const html = getOtpHtml(otp);
    const otpHash = crypto.createHash("sha256").update(otp).digest("hex");

    const otpDoc = await otpModel.create({
      email,
      user: user._id,
      otpHash,
    });

    await sendEmail(email, "OTP Verification", `Your OTP code is ${otp}`, html);

    res.status(200).json({
      message: "OTP resent successfully",
      otp: {
        expiresAt: new Date(otpDoc.createdAt.getTime() + 300 * 1000)
      }
    });
  } catch (error) {
    res.status(500).json({
      message: "Internal server error during OTP resend",
      error: error.message
    });
  }
}
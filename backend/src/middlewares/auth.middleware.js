import jwt from "jsonwebtoken";
import config from "../config/config.js";

export const requireAuth = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      message: "Authorization token missing or malformed",
    });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, config.JWT_SECRET);
    
    // Attach decoded user information and sessionId to request object
    req.user = {
      id: decoded.id,
      sessionId: decoded.sessionId,
    };
    
    next();
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({
        message: "Authorization token has expired",
      });
    }
    
    return res.status(401).json({
      message: "Invalid authorization token",
    });
  }
};

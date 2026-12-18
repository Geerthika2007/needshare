import express from "express";
import rateLimit from "express-rate-limit";
import { body } from "express-validator";
import {
  forgotPassword,
  getMe,
  login,
  logout,
  register,
  resetPassword,
  updateProfile,
} from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";
import { validateRequest } from "../middleware/validateMiddleware.js";

const router = express.Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 25,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many authentication attempts. Please try again after 15 minutes.",
  },
});

const registerValidation = [
  body("name")
    .trim()
    .isLength({ min: 2, max: 80 })
    .withMessage("Name must be between 2 and 80 characters."),
  body("email")
    .trim()
    .isEmail()
    .normalizeEmail()
    .withMessage("Please enter a valid email address."),
  body("password")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters long."),
  body("role")
    .optional()
    .isIn(["borrower", "owner"])
    .withMessage("Role must be either borrower or owner."),
  body("phone")
    .optional()
    .trim()
    .isLength({ max: 20 })
    .withMessage("Phone number cannot exceed 20 characters."),
];

const loginValidation = [
  body("email")
    .trim()
    .isEmail()
    .normalizeEmail()
    .withMessage("Please enter a valid email address."),
  body("password").notEmpty().withMessage("Password is required."),
];

const forgotPasswordValidation = [
  body("email")
    .trim()
    .isEmail()
    .normalizeEmail()
    .withMessage("Please enter a valid email address."),
];

const resetPasswordValidation = [
  body("password")
    .isLength({ min: 6 })
    .withMessage("New password must be at least 6 characters long."),
];

const profileValidation = [
  body("name")
    .optional()
    .trim()
    .isLength({ min: 2, max: 80 })
    .withMessage("Name must be between 2 and 80 characters."),
  body("phone")
    .optional()
    .trim()
    .isLength({ max: 20 })
    .withMessage("Phone number cannot exceed 20 characters."),
  body("profileImage")
    .optional()
    .trim()
    .custom((value) => {
      if (!value) return true;
      return /^https?:\/\/.+/.test(value);
    })
    .withMessage("Profile image must be a valid http(s) URL."),
];

router.post("/register", authLimiter, registerValidation, validateRequest, register);
router.post("/login", authLimiter, loginValidation, validateRequest, login);
router.post("/logout", logout);
router.get("/me", protect, getMe);
router.put("/profile", protect, profileValidation, validateRequest, updateProfile);
router.post(
  "/forgot-password",
  authLimiter,
  forgotPasswordValidation,
  validateRequest,
  forgotPassword
);
router.put(
  "/reset-password/:token",
  authLimiter,
  resetPasswordValidation,
  validateRequest,
  resetPassword
);

export default router;

import crypto from "crypto";
import User from "../models/User.js";
import generateToken from "../utils/generateToken.js";

const PUBLIC_ROLES = new Set(["borrower", "owner"]);

const formatUserResponse = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  profileImage: user.profileImage,
  role: user.role,
  location: user.location,
  isActive: user.isActive,
  createdAt: user.createdAt,
});

const sendAuthResponse = (res, statusCode, user, message) => {
  const token = generateToken(user);

  res.cookie("token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  return res.status(statusCode).json({
    success: true,
    message,
    token,
    user: formatUserResponse(user),
  });
};

/**
 * @desc    Register a new borrower or owner account
 * @route   POST /api/auth/register
 * @access  Public
 */
export const register = async (req, res, next) => {
  try {
    const { name, email, password, phone, role, location } = req.body;

    const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    const assignedRole = PUBLIC_ROLES.has(role) ? role : "borrower";

    const safeLocation = {
      city: typeof location?.city === "string" ? location.city.trim() : "",
      area: typeof location?.area === "string" ? location.area.trim() : "",
      coordinates: {
        lat: typeof location?.coordinates?.lat === "number" ? location.coordinates.lat : null,
        lng: typeof location?.coordinates?.lng === "number" ? location.coordinates.lng : null,
      },
    };

    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password,
      phone: typeof phone === "string" ? phone.trim() : "",
      role: assignedRole,
      location: safeLocation,
    });

    return sendAuthResponse(res, 201, user, "Account registered successfully.");
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Authenticate user and return JWT
 * @route   POST /api/auth/login
 * @access  Public
 */
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email: email.toLowerCase().trim() }).select(
      "+password"
    );

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: "Your account has been deactivated. Contact support.",
      });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    return sendAuthResponse(res, 200, user, "Logged in successfully.");
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Logout current user (clear HTTP-only cookie if present)
 * @route   POST /api/auth/logout
 * @access  Public
 */
export const logout = (req, res) => {
  res.cookie("token", "", {
    httpOnly: true,
    expires: new Date(0),
  });

  return res.status(200).json({
    success: true,
    message: "Logged out successfully.",
  });
};

/**
 * @desc    Get currently authenticated user's profile
 * @route   GET /api/auth/me
 * @access  Private
 */
export const getMe = async (req, res) => {
  return res.status(200).json({
    success: true,
    user: formatUserResponse(req.user),
  });
};

/**
 * @desc    Update authenticated user's profile fields
 * @route   PUT /api/auth/profile
 * @access  Private
 */
export const updateProfile = async (req, res, next) => {
  try {
    const { name, phone, profileImage, location } = req.body;
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    if (typeof name === "string" && name.trim()) {
      user.name = name.trim();
    }
    if (typeof phone === "string") {
      user.phone = phone.trim();
    }
    if (typeof profileImage === "string") {
      user.profileImage = profileImage.trim();
    }
    if (location && typeof location === "object") {
      user.location = {
        city:
          typeof location.city === "string"
            ? location.city.trim()
            : user.location?.city || "",
        area:
          typeof location.area === "string"
            ? location.area.trim()
            : user.location?.area || "",
        coordinates: {
          lat:
            typeof location.coordinates?.lat === "number"
              ? location.coordinates.lat
              : user.location?.coordinates?.lat ?? null,
          lng:
            typeof location.coordinates?.lng === "number"
              ? location.coordinates.lng
              : user.location?.coordinates?.lng ?? null,
        },
      };
    }

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully.",
      user: formatUserResponse(user),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Request password reset token
 * @route   POST /api/auth/forgot-password
 * @access  Public
 */
export const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email: email.toLowerCase().trim() });

    if (!user) {
      return res.status(200).json({
        success: true,
        message:
          "If an account exists with that email, password reset instructions have been generated.",
      });
    }

    const resetToken = user.getResetPasswordToken();
    await user.save({ validateBeforeSave: false });

    const clientUrl = process.env.CLIENT_URL || "http://localhost:5173";
    const resetUrl = `${clientUrl}/reset-password/${resetToken}`;

    if (process.env.NODE_ENV !== "production") {
      console.log(`[DEV] Password reset link for ${user.email}: ${resetUrl}`);
    }

    return res.status(200).json({
      success: true,
      message:
        "If an account exists with that email, password reset instructions have been generated.",
      ...(process.env.NODE_ENV !== "production" && {
        devResetToken: resetToken,
        devResetUrl: resetUrl,
      }),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Reset password using token
 * @route   PUT /api/auth/reset-password/:token
 * @access  Public
 */
export const resetPassword = async (req, res, next) => {
  try {
    const hashedToken = crypto
      .createHash("sha256")
      .update(req.params.token)
      .digest("hex");

    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpire: { $gt: Date.now() },
    }).select("+resetPasswordToken +resetPasswordExpire");

    if (!user) {
      return res.status(400).json({
        success: false,
        message: "Password reset token is invalid or has expired.",
      });
    }

    user.password = req.body.password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save();

    return sendAuthResponse(
      res,
      200,
      user,
      "Password reset successful. You are now logged in."
    );
  } catch (error) {
    next(error);
  }
};

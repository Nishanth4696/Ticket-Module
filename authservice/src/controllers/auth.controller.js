/**
 * Authentication controller module.
 * @module Controllers.AuthController
 * @description Controller for auth-related endpoints. Layer: controllers.
 * Depends on Models.UserModel and Errors.AppError. Used by Routes.AuthRoutes.
 */
import { UserModel } from "../models/user.model.js";
import { AppError } from "../errors/app.error.js";
import { createAccessToken } from "../utils/jwt.util.js";

/**
 * Registers a new user.
 * @function register
 * @name register
 * @memberof module:Controllers.AuthController
 * @description Handles POST /api/auth/register requests.
 * @param {Object} req
 * @param {Object} res
 * @param {Function} next
 * @returns {Promise<void>} Resolves when the response is sent.
 */
export const register = async (req, res, next) => {
  try {
    const { company_name, email, password, phone, role, user_name } = req.body;
    // Check if user with the same email already exists
    const existingUser = await UserModel.findByEmail(email);

    if (existingUser) {
      throw AppError("Email already registered", 400, "User Registration Failed");
    }
    // Create new user
    const user = await UserModel.create({
      user_name,
      email,
      password,
      phone,
      role,
      company_name,
    });

    res.status(201).json({
      userid: user.userid,
      user_name: user.user_name,
      email: user.email,
      role: user.role,
      phone: user.phone,
      company_name: user.company_name,
      createdAt: user.created_at,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Logs in a user and returns a JWT token.
 * @function login
 * @name login
 * @memberof module:Controllers.AuthController
 * @description Handles POST /api/auth/login requests.
 * @param {Object} req
 * @param {Object} res
 * @param {Function} next
 * @returns {Promise<void>} Resolves when the response is sent.
 */
export const login = async (req, res, next) => {
  try {
    const { email, password, phone } = req.body;
    let user;
    if (email) {
      user = await UserModel.findByEmail(email);
    } else if (phone) {
      user = await UserModel.findByPhone(phone);
    } else {
      throw AppError("Email or phone number is required", 400, "User Login Failed");
    }

    if (!user) {
      throw AppError("Invalid credentials", 401, "User Login Failed");
    }

    // Verify password
    const isValid = await UserModel.verifyPassword(password, user.password_hash);

    if (!isValid) {
      throw AppError("Invalid credentials", 401, "User Login Failed");
    }
    // Create JWT token
    const token = createAccessToken({
      sub: user.userid,
      email: user.email,
      role: user.role,
      phone: user.phone,
      company_name: user.company_name,
    });

    res.status(200).json({
      token,
      user: {
        userid: user.userid,
        user_name: user.user_name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        company_name: user.company_name,
      },
    });
  } catch (error) {
    next(error);
  }
};

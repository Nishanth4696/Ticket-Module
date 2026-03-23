/**
 * User controller module.
 * @module Controllers.UserController
 * @description Controller for user-related endpoints. Layer: controllers.
 * Depends on Models.UserModel and Errors.AppError. Used by Routes.UserRoutes.
 */
import { UserModel } from "../models/user.model.js";

/**
 * Retrieves a list of all users.
 * @function getAllUsers
 * @name getAllUsers
 * @memberof module:Controllers.UserController
 * @description Handles GET /api/users requests.
 * @param {Object} req
 * @param {Object} res
 * @param {Function} next
 * @returns {Promise<void>} Resolves when the response is sent.
 */
export const getAllUsers = async (req, res, next) => {
  try {
    const users = await UserModel.findAll();
    res.status(200).json(users);
  } catch (error) {
    next(error);
  }
};

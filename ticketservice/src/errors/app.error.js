/**
 * Creates a new AppError instance.
 * @function AppError
 * @name AppError
 * @memberof module:Errors.AppError
 * @param {string} message
 * @param {number} [statusCode=500]
 * @param {string} [title="server error"]
 * @returns {Error} Error instance with statusCode and title fields.
 */
export const AppError = (message, statusCode = 500, title = "server error") => {
  const error = new Error(message);
  error.name = "AppError";
  error.statusCode = statusCode;
  error.title = title;
  return error;
};

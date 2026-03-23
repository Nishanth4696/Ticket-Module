/**
 * User model for persistence operations.
 * @module Models.UserModel
 * @description Model layer for user persistence. Layer: model. Depends on
 * Config.DB for database access and bcrypt for hashing. Used by
 * Controllers.AuthController.
 */
import { getPool } from "../config/db.js";
import bcrypt from "bcrypt";

/**
 * User model with database operations.
 * @name UserModel
 * @memberof module:Models.UserModel
 */
export const UserModel = {
  /**
   * Retrieves all users from the database.
   * @function findAll
   * @name findAll
   * @memberof module:Models.UserModel
   * @returns {Promise<Array>} Array of user objects.
   */
  async findAll() {
    const pool = getPool(); // Get the database connection pool
    // Execute the query to retrieve all users
    const result = await pool.query(
      "SELECT userid, user_name, email, company_name, phone, role FROM users"
    );
    return result.rows;
  },

  /**
   * Finds a user by email.
   * @function findByEmail
   * @name findByEmail
   * @memberof module:Models.UserModel
   * @param {string} email
   * @returns {Promise<Object|null>}
   */
  async findByEmail(email) {
    const pool = getPool(); // Get the database connection pool
    // Execute the query to find the user by email
    const result = await pool.query("SELECT * FROM users WHERE email = $1", [email]);

    return result.rows[0] || null;
  },

  /**
   * Finds a user by phone number.
   * @function findByPhone
   * @name findByPhone
   * @memberof module:Models.UserModel
   * @param {string} phone
   * @returns {Promise<Object|null>}
   */
  async findByPhone(phone) {
    const pool = getPool(); // Get the database connection pool
    // Execute the query to find the user by phone number
    const result = await pool.query("SELECT * FROM users WHERE phone = $1", [phone]);
    return result.rows[0] || null;
  },
  /**
   * Returns total user count.
   * @function findTotalUsers
   * @name findTotalUsers
   * @memberof module:Models.UserModel
   * @returns {Promise<number>}
   */
  async findTotalUsers() {
    const pool = getPool(); // Get the database connection pool
    // Execute the query to count total users
    const result = await pool.query("SELECT COUNT(*) FROM users");
    return parseInt(result.rows[0].count, 10);
  },

  /**
   * Creates a new user record.
   * @function create
   * @name create
   * @memberof module:Models.UserModel
   * @param {Object} data
   * @param {string} data.company_name
   * @param {string} data.user_name
   * @param {string} data.email
   * @param {string} data.password
   * @param {string} [data.phone]
   * @param {string} data.role
   * @param {string} [data.userid]
   * @returns {Promise<Object>}
   */
  async create({ company_name, email, password, phone, role, user_name }) {
    const pool = getPool(); // Get the database connection pool
    //
    const hashedPassword = await bcrypt.hash(password, 10);

    // Generate a unique userid if not provided
    const totalUsers = (await this.findTotalUsers()) + 1;
    let resolvedUserId = `USER${totalUsers}${Math.floor(100 + Math.random() * 900)}`;

    // Execute the query to insert the new user record
    const result = await pool.query(
      `INSERT INTO users (userid, user_name, email, company_name, phone, password_hash, role)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [resolvedUserId, user_name, email, company_name, phone, hashedPassword, role]
    );

    return result.rows[0];
  },

  /**
   * Verifies a plaintext password against a stored hash.
   * @function verifyPassword
   * @name verifyPassword
   * @memberof module:Models.UserModel
   * @param {string} password
   * @param {string} passwordHash
   * @returns {Promise<boolean>}
   */
  async verifyPassword(password, passwordHash) {
    return bcrypt.compare(password, passwordHash);
  },
};

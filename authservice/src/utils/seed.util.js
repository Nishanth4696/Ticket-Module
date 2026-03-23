/**
 * Seed utility for initializing sample data in the database.
 * @module Utils.SeedUtil
 * @description Utility module for seeding the database with sample/default data.
 * Layer: utility. Depends on Models.UserModel and Shared.Utils.Logger.
 * Used by App.Server during startup.
 */
import { UserModel } from "../models/user.model.js";
import { logger } from "../shared/logger.js";

/**
 * Creates a sample user if it doesn't already exist in the database.
 * @function createSampleUser
 * @name createSampleUser
 * @memberof module:Utils.SeedUtil
 * @async
 * @returns {Promise<void>}
 * @throws {Error} If user creation fails
 */
export const createSampleUser = async () => {
  try {
    const sampleUserEmail = "admin@example.com";
    
    // Check if sample user already exists
    const existingUser = await UserModel.findByEmail(sampleUserEmail);
    
    if (existingUser) {
      logger.info("Sample user already exists, skipping creation", {
        email: sampleUserEmail,
      });
      return;
    }
    
    // Create sample user
    const sampleUser = {
      user_name: "Admin",
      email: sampleUserEmail,
      password: "Admin@123", 
      phone: "91234567890",
      role: "admin",
      company_name: "Admin Company",
    };
    
    await UserModel.create(sampleUser);
    
    logger.info("Sample user created successfully", {
      email: sampleUserEmail,
    });
  } catch (error) {
    logger.error("Failed to create sample user", { error: error.message });
    // Don't throw - server should still start even if sample user creation fails
  }
};

/**
 * Seed utility for initializing sample data in the database.
 * @module Utils.SeedUtil
 * @description Utility module for seeding the database with sample/default data.
 * Layer: utility. Depends on Infrastructure.Models.TicketModel and Shared.Logger.
 * Used by Application.Bootstrap.Server during startup.
 */
import { createTicket, getSingleTicket } from "../models/ticket.model.js";
import { logger } from "../shared/logger.js";

/**
 * Creates a sample ticket if it doesn't already exist in the database.
 * @function createSampleTicket
 * @name createSampleTicket
 * @memberof module:Utils.SeedUtil
 * @async
 * @returns {Promise<void>}
 * @throws {Error} If ticket creation fails
 */
export const createSampleTicket = async () => {
  try {
    const sampleTicketId = "SAMPLE-TICKET-001";
    
    // Check if sample ticket already exists
    const existingTicket = await getSingleTicket(sampleTicketId);
    
    if (existingTicket) {
      logger.info("Sample ticket already exists, skipping creation", {
        ticketId: sampleTicketId,
      });
      return;
    }
    
    // Create sample ticket
    const sampleTicket = {
      ticketId: sampleTicketId,
      projectName: "Sample Project",
      companyName: "Admin Company",
      issueDescription: "This is a sample ticket created automatically for testing purposes. You can use this ticket to verify that the ticketing system is working correctly.",
      attachmentUrls: ["https://example.com/sample-attachment.png"],
      createdUserNumber: "91234567890",
      createdUserEmail: "admin@example.com",
      status: "OPEN",
      channel: "whatsapp",
    };
    
    await createTicket(sampleTicket);
    
    logger.info("Sample ticket created successfully", {
      ticketId: sampleTicketId,
    });
  } catch (error) {
    logger.error("Failed to create sample ticket", { error: error.message });
    // Don't throw - server should still start even if sample ticket creation fails
  }
};

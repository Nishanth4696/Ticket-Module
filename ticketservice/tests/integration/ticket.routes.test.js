import request from "supertest";
import { describe, it, jest } from "@jest/globals";

const mockGetAllTickets = jest.fn();
const mockCreateTicket = jest.fn();
const mockGetTicketCountByCompany = jest.fn();
const mockGetSingleTicket = jest.fn();
const mockUpdateTicketStatusById = jest.fn();
const mockGetCompanyDetailsByPhoneNumber = jest.fn();
jest.unstable_mockModule("../../src/models/ticket.model.js", () => ({
  getAllTickets: mockGetAllTickets,
  createTicket: mockCreateTicket,
  getTicketCountByCompany: mockGetTicketCountByCompany,
  getSingleTicket: mockGetSingleTicket,
  updateTicketStatusById: mockUpdateTicketStatusById,
  getCompanyDetailsByPhoneNumber: mockGetCompanyDetailsByPhoneNumber,
}));

const { default: app } = await import("../../src/app.js");

// it tests the endpoint to ensure that  it returns all created tickets and handles errors
describe("GET /api/tickets", () => {
  it("returns all created tickets", async () => {
    const mockTickets = [
      {
        id: 1,
        ticketId: "ACME-001",
        companyName: "Acme Corp",
        projectName: "Platform",
        issueDescription: "Login issue",
        attachmentUrls: ["https://example.com/screenshot-1.png"],
        createdUserNumber: "+15555550100",
        createdUserEmail: "reporter@acme.com",
        status: "open",
        createdAt: "2026-03-06T10:00:00.000Z",
        created_at: "2026-03-06T10:00:00.000Z",
      },
      {
        id: 2,
        ticketId: "ACME-002",
        companyName: "Acme Corp",
        projectName: "Platform",
        issueDescription: "Payment failure",
        attachmentUrls: [],
        createdUserNumber: "+15555550101",
        createdUserEmail: "ops@acme.com",
        status: "open",
        createdAt: "2026-03-06T10:05:00.000Z",
        created_at: "2026-03-06T10:05:00.000Z",
      },
    ];

    mockGetAllTickets.mockResolvedValue(mockTickets);

    const response = await request(app).get("/api/tickets");

    const expectedTickets = mockTickets.map((ticket) => ({
      ...ticket,
      created_at: new Date(ticket.created_at).toLocaleString("en-IN", {
        timeZone: "Asia/Kolkata",
      }),
    }));

    expect(response.status).toBe(200);
    expect(response.body).toEqual(expectedTickets);
  });

  it("returns 500 when fetching tickets fails", async () => {
    mockGetAllTickets.mockRejectedValue(new Error("Database error"));

    const response = await request(app).get("/api/tickets");

    expect(response.status).toBe(500);
  });
});

//this test suite ensures that the GET /api/ticket/:ticketId endpoint correctly retrieves a ticket by its ID and handles the case when ticket is not found
describe("GET /api/ticket/:ticketId", () => {
  it("returns the ticket with the specified ID", async () => {
    const mockTicket = {
      id: 1,
      ticketId: "ACME-001",
      companyName: "Acme Corp",
      projectName: "Platform",
      issueDescription: "Login issue",
      attachmentUrls: ["https://example.com/screenshot-1.png"],
      createdUserNumber: "+15555550100",
      createdUserEmail: "reporter@acme.com",
      status: "OPEN",

      created_at: "2026-03-06T10:00:00.000Z",
    };

    mockGetSingleTicket.mockResolvedValue(mockTicket);

    const response = await request(app).get("/api/tickets/ACME-001");
    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      ...mockTicket,
      created_at: new Date(mockTicket.created_at).toLocaleString("en-IN", {
        timeZone: "Asia/Kolkata",
      }),
    });
  });

  it("returns 404 when ticket is not found", async () => {
    mockGetSingleTicket.mockResolvedValue(null);

    const response = await request(app).get("/api/tickets/999");

    expect(response.status).toBe(404);
  });
});

//this test suite ensures that the PUT /api/ticket endpoint correctly updates the status of a ticket and handles the case when ticket is not found
describe("PUT /api/tickets", () => {
  it("updates the status of a ticket", async () => {
    const mockTicket = {
      id: 1,
      ticketId: "ACME-001",
      companyName: "Acme Corp",
      projectName: "Platform",
      issueDescription: "Login issue",
      attachmentUrls: ["https://example.com/screenshot-1.png"],
      createdUserNumber: "+15555550100",
      createdUserEmail: "",
      status: "OPEN",
      created_at: "2026-03-06T10:00:00.000Z",
    };
    mockGetSingleTicket.mockResolvedValue(mockTicket);
    mockUpdateTicketStatusById.mockResolvedValue({
      ...mockTicket,
      status: "CLOSED",
    });

    const response = await request(app)
      .put("/api/tickets")
      .send({ ticketId: "ACME-001", status: "CLOSED" });

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      message: "Ticket status updated successfully",
    });
  });

  it("returns 404 when ticket is not found for update", async () => {
    mockGetSingleTicket.mockResolvedValue(null);
    mockUpdateTicketStatusById.mockResolvedValue(null);
    const response = await request(app)
      .put("/api/tickets")
      .send({ ticketId: "999", status: "CLOSED" });

    expect(response.status).toBe(404);
  });

  it("returns 400 when trying to update a closed ticket", async () => {
    const mockTicket = {
      id: 1,
      ticketId: "ACME-001",
      companyName: "Acme Corp",
      projectName: "Platform",
      issueDescription: "Login issue",
      attachmentUrls: ["https://example.com/screenshot-1.png"],
      createdUserNumber: "+15555550100",
      createdUserEmail: "",
      status: "CLOSED",
      created_at: "2026-03-06T10:00:00.000Z",
    };
    mockGetSingleTicket.mockResolvedValue(mockTicket);

    const response = await request(app)
      .put("/api/tickets")
      .send({ ticketId: "ACME-001", status: "IN PROGRESS" });

    expect(response.status).toBe(400);
  });
});

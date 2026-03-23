import request from "supertest";
import { describe, jest } from "@jest/globals";

// Mock the UserModel
const mockFindAll = jest.fn();

// Mock the UserModel module
jest.unstable_mockModule("../../src/models/user.model.js", () => ({
  UserModel: {
    findAll: mockFindAll,
  },
}));

// Import the app after mocking dependencies
const { default: app } = await import("../../src/app.js");

// Description for Get all users test suite
describe("GET /api/users", () => {
  it("should return a list of users", async () => {
    const mockUsers = [
      {
        userid: "USER1001",
        name: "John Doe",
        email: "john.doe@example.com",
        phone: "1234567890",
        role: "user",
      },
      {
        userid: "USER1002",
        name: "Jane Smith",
        email: "jane.smith@example.com",
        phone: "0987654321",
        role: "admin",
      },
    ];

    mockFindAll.mockResolvedValue(mockUsers);

    const response = await request(app).get("/api/users");

    expect(response.status).toBe(200);
    expect(response.body).toEqual(mockUsers);
  });

  it("should handle errors", async () => {
    mockFindAll.mockRejectedValue(new Error("Database error"));

    const response = await request(app).get("/api/users");

    expect(response.status).toBe(500);
  });
});

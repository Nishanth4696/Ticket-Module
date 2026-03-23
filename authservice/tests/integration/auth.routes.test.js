import request from "supertest";
import { jest } from "@jest/globals";
// Mock the UserModel and JWT utility functions
const mockFindByEmail = jest.fn();
const mockCreate = jest.fn();
const mockVerifyPassword = jest.fn();
// Mock the UserModel module
jest.unstable_mockModule("../../src/models/user.model.js", () => ({
  UserModel: {
    findByEmail: mockFindByEmail,
    create: mockCreate,
    verifyPassword: mockVerifyPassword,
  },
}));
// Mock the JWT utility module
const mockCreateAccessToken = jest.fn();
// Mock the JWT utility module
jest.unstable_mockModule("../../src/utils/jwt.util.js", () => ({
  createAccessToken: mockCreateAccessToken,
}));
// Import the app after mocking dependencies
const { default: app } = await import("../../src/app.js");

// Description for Add a new user test suite
describe("POST /api/auth/register", () => {
  it("registers a new user", async () => {
    mockFindByEmail.mockResolvedValue(null);
    mockCreate.mockResolvedValue({
      userid: "USER1001",
      user_name: "Test User",
      email: "testuser@example.com",
      role: "user",
      phone: "1234567890",
      company_name: "Test Company",
      created_at: new Date().toISOString(),
    });

    const response = await request(app).post("/api/auth/register").send({
      email: "testuser@example.com",
      password: "Password123!",
      user_name: "Test User",
      phone: "1234567890",
      role: "user",
      company_name: "Test Company",
    });

    expect(response.status).toBe(201);
    expect(response.body).toEqual(
      expect.objectContaining({
        userid: expect.any(String),
        user_name: "Test User",
        email: "testuser@example.com",
        role: "user",
        phone: "1234567890",
        createdAt: expect.any(String),
        company_name: "Test Company",
      })
    );
  });

  it("returns validation error for invalid input", async () => {
    const response = await request(app).post("/api/auth/register").send({
      email: "invalid-email",
      password: "short",
      company_name: "",
      phone: "not-a-phone",
    });

    expect(response.status).toBe(400);
    expect(response.body).toEqual(
      expect.objectContaining({
        msg: "company name is required",
      })
    );
  });
});

// Description for User login test suite
describe("POST /api/auth/login", () => {
  it("returns a token for valid credentials", async () => {
    mockFindByEmail.mockResolvedValue({
      userid: "USER1001",
      user_name: "Test User",
      company_name: "Test Company",
      email: "testuser@example.com",
      role: "user",
      password_hash: "hashed",
    });
    mockVerifyPassword.mockResolvedValue(true);
    mockCreateAccessToken.mockReturnValue("jwt-token");

    const response = await request(app).post("/api/auth/login").send({
      email: "testuser@example.com",
      password: "Password123!",
    });

    expect(response.status).toBe(200);
    expect(response.body).toEqual(
      expect.objectContaining({
        token: "jwt-token",
        user: expect.objectContaining({
          userid: "USER1001",
          user_name: "Test User",
          email: "testuser@example.com",
          role: "user",
          company_name: "Test Company",
        }),
      })
    );
  });

  it("returns 401 for invalid credentials", async () => {
    mockFindByEmail.mockResolvedValue(null);

    const response = await request(app).post("/api/auth/login").send({
      email: "missing@example.com",
      password: "Password123!",
    });

    expect(response.status).toBe(401);
    expect(response.body).toEqual(
      expect.objectContaining({
        msg: "Invalid credentials",
      })
    );
  });
});

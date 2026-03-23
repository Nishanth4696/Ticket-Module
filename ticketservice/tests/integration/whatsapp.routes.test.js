import request from "supertest";
import { jest } from "@jest/globals";

const mockHandleIncomingWhatsappWebhook = jest.fn();

jest.unstable_mockModule("../../src/services/whatsapp-webhook.service.js", () => ({
  handleIncomingWhatsappWebhook: mockHandleIncomingWhatsappWebhook,
}));

jest.unstable_mockModule("../../src/config/config.js", () => ({
  config: {
    whatsApp: {
      verifyToken: "test-verify-token",
    },
  },
}));

jest.unstable_mockModule("../../src/config/db.js", () => ({
  connectDB: jest.fn().mockResolvedValue(undefined),
  getPool: jest.fn().mockReturnValue({
    query: jest.fn().mockResolvedValue({ rows: [] }),
    end: jest.fn().mockResolvedValue(undefined),
  }),
}));

const { default: app } = await import("../../src/app.js");

let server;

describe("WhatsApp webhook routes", () => {
  beforeAll(() => {
    server = app.listen(0);
  });

  afterAll(async () => {
    await new Promise((resolve) => server.close(resolve));
  });

  beforeEach(() => {
    mockHandleIncomingWhatsappWebhook.mockReset();
  });

  describe("GET /api/webhook/whatsapp", () => {
    it("returns challenge for valid verification token", async () => {
      const response = await request(app).get("/api/webhook/whatsapp").query({
        "hub.mode": "subscribe",
        "hub.verify_token": "test-verify-token",
        "hub.challenge": "challenge-value",
      });

      expect(response.status).toBe(200);
      expect(response.text).toBe("challenge-value");
    });

    it("returns 403 for invalid verification token", async () => {
      const response = await request(app).get("/api/webhook/whatsapp").query({
        "hub.mode": "subscribe",
        "hub.verify_token": "wrong-token",
        "hub.challenge": "challenge-value",
      });

      expect(response.status).toBe(403);
    });
  });

  describe("POST /api/webhook/whatsapp", () => {
    it("delegates webhook payload to service", async () => {
      mockHandleIncomingWhatsappWebhook.mockResolvedValue({ statusCode: 200 });

      const payload = { entry: [] };

      const response = await request(app).post("/api/webhook/whatsapp").send(payload);

      expect(response.status).toBe(200);
      expect(mockHandleIncomingWhatsappWebhook).toHaveBeenCalledWith(payload);
    });

    it("returns status code from service", async () => {
      mockHandleIncomingWhatsappWebhook.mockResolvedValue({ statusCode: 202 });

      const response = await request(app).post("/api/webhook/whatsapp").send({ entry: [] });

      expect(response.status).toBe(202);
    });

    // ✅ NEW — covers the error path Copilot flagged
    it("returns 500 when service throws an error", async () => {
      mockHandleIncomingWhatsappWebhook.mockRejectedValue(new Error("Unexpected service failure"));

      const response = await request(app).post("/api/webhook/whatsapp").send({ entry: [] });

      expect(response.status).toBe(500);
      expect(mockHandleIncomingWhatsappWebhook).toHaveBeenCalled();
    });
  });
});

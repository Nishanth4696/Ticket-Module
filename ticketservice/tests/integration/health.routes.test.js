import request from "supertest";
import app from "../../src/app.js";

describe("GET /api/health", () => {
  it("returns health status", async () => {
    const response = await request(app).get("/api/health");

    expect(response.status).toBe(200);
    expect(response.body).toEqual(
      expect.objectContaining({
        status: "ok",
        service: "ticketservice",
      })
    );
    expect(response.body.timestamp).toEqual(expect.any(String));
  });
});

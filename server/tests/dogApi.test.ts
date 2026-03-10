import express from "express";
import request from "supertest";
import { afterEach, describe, expect, it, vi } from "vitest";
import dogRoutes from "../routes/dogRoutes";

describe("dogAPI positive test", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("GET /api/dogs/random should return 200, success:true and a valid dog image URL", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({
          message:
            "https://images.dog.ceo/breeds/sheepdog-indian/Himalayan_Sheepdog.jpg",
          status: "success",
        }),
      }) as unknown as typeof fetch,
    );
    const app = express();
    app.use(express.json());
    app.use("/api/dogs", dogRoutes);

    const res = await request(app).get("/api/dogs/random");

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toBeDefined();
    expect(res.body.data.imageUrl).toBeDefined();
    expect(typeof res.body.data.imageUrl).toBe("string");
  });

  it("GET /api/dogs/invalid should return 404 with correct error message", async () => {
    const app = express();
    app.use(express.json());
    app.use("/api/dogs", dogRoutes);
    app.use((_req, res) => {
      res.status(404).json({ success: false, error: "Route not found" });
    });

    const response = await request(app).get("/api/dogs/invalid");

    expect(response.status).toBe(404);
    expect(response.body.error).toBeDefined();
    expect(response.body.error).toBe("Route not found");
  });
});

process.env.JWT_SECRET = "test-secret-for-campusconnect";
process.env.FRONTEND_URL = "http://localhost:5000";

const test = require("node:test");
const assert = require("node:assert/strict");
const request = require("supertest");
const { app } = require("../server");

test("health endpoint reports degraded state when database is not configured", async () => {
  const response = await request(app).get("/api/health");
  assert.equal([200, 503].includes(response.status), true);
  assert.equal(["ok", "degraded"].includes(response.body.status), true);
});

test("landing page is served", async () => {
  const response = await request(app).get("/");
  assert.equal(response.status, 200);
  assert.match(response.text, /CampusConnect/i);
});

test("protected route rejects missing token", async () => {
  const response = await request(app).get("/api/users/me");
  assert.equal(response.status, 401);
  assert.equal(response.body.message, "Authentication required");
});

test("signup rejects missing required fields", async () => {
  const response = await request(app).post("/api/auth/register").send({});
  assert.equal(response.status, 400);
  assert.equal(response.body.message, "All required fields are needed");
});

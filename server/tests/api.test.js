const { test, describe, before, after, beforeEach, afterEach } = require("node:test");
const assert = require("node:assert");

const BASE_URL = "http://localhost:5000/api/incidents";

let createdIncidentIds = [];

async function cleanup() {
  for (const id of createdIncidentIds) {
    try {
      await fetch(`${BASE_URL}/${id}`, { method: "DELETE" });
    } catch (_) {
      // ignore cleanup failures
    }
  }
  createdIncidentIds = [];
}

function trackId(id) {
  if (id) createdIncidentIds.push(id);
}

describe("Incidents API", () => {
  before(async () => {
    // Ensure server is running before tests
    const res = await fetch(`${BASE_URL}`);
    if (!res.ok) {
      throw new Error("Server not reachable at http://localhost:5000/api/incidents");
    }
  });

  after(async () => {
    await cleanup();
  });

  afterEach(async () => {
    await cleanup();
  });

  test("POST /incidents - valid create returns 201", async () => {
    const payload = {
      title: "Test Incident",
      service: "Auth",
      severity: "High",
      description: "Something broke",
      owner: "tester",
    };

    const res = await fetch(BASE_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    assert.strictEqual(res.status, 201);

    const data = await res.json();
    assert.ok(data._id);
    assert.strictEqual(data.title, payload.title);
    assert.strictEqual(data.service, payload.service);
    assert.strictEqual(data.severity, payload.severity);
    assert.strictEqual(data.status, "Open"); // default
    trackId(data._id);
  });

  test("POST /incidents - empty body returns 400", async () => {
    const res = await fetch(BASE_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });

    assert.strictEqual(res.status, 400);

    const data = await res.json();
    assert.ok(data.message || data.errors);
  });

  test("GET /incidents/:id - invalid id returns 400", async () => {
    const res = await fetch(`${BASE_URL}/not-a-valid-id`);
    assert.strictEqual(res.status, 400);

    const data = await res.json();
    assert.ok(data.message);
  });

  test("PUT /incidents/:id - resolving a new incident without postMortem returns 400", async () => {
    // First create an incident
    const createRes = await fetch(BASE_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: "To Resolve",
        service: "Payments",
        severity: "Medium",
      }),
    });
    assert.strictEqual(createRes.status, 201);
    const created = await createRes.json();
    trackId(created._id);

    // Now try to resolve it without postMortem
    const updateRes = await fetch(`${BASE_URL}/${created._id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status: "Resolved",
        // postMortem intentionally omitted
      }),
    });

    assert.strictEqual(updateRes.status, 400);

    const data = await updateRes.json();
    assert.ok(data.message || data.errors);
    assert.match(
      String(data.errors),
      /post.?mortem/i
    );
  });
});
import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import * as kv from "./kv_store.tsx";

const app = new Hono();

// Enable logger
app.use("*", logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  })
);

// Health check endpoint
app.get("/make-server-73961693/health", (c) => {
  return c.json({ status: "ok" });
});

// ─────────────────────────────────────────────────────────────────────────────
// CLIENT MANAGEMENT
// ─────────────────────────────────────────────────────────────────────────────

// List all clients
app.get("/make-server-73961693/clients", async (c) => {
  try {
    const clientIds: string[] = (await kv.get("clients_list")) || [];
    if (clientIds.length === 0) return c.json({ clients: [] });

    // Use individual gets to guarantee we get the right data for each ID
    const results = await Promise.all(
      clientIds.map((id) => kv.get(`client_${id}`))
    );
    const clients = results.filter(Boolean);
    return c.json({ clients });
  } catch (err: any) {
    console.log(`Error listing clients: ${err.message}`);
    return c.json({ error: `Failed to list clients: ${err.message}` }, 500);
  }
});

// Create a new client
app.post("/make-server-73961693/clients", async (c) => {
  try {
    const body = await c.req.json();
    const { companyName, contactName, contactEmail, contactRole, industry, companySize, region, notes } = body;
    if (!companyName || companyName.trim().length === 0) {
      return c.json({ error: "Company name is required" }, 400);
    }

    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const client = {
      id,
      companyName: companyName.trim(),
      contactName: (contactName || "").trim(),
      contactEmail: (contactEmail || "").trim(),
      contactRole: (contactRole || "").trim(),
      industry: (industry || "").trim(),
      companySize: (companySize || "").trim(),
      region: (region || "").trim(),
      notes: (notes || "").trim(),
      createdAt: now,
      updatedAt: now,
    };

    // Save client details
    await kv.set(`client_${id}`, client);

    // Initialize empty diagnostic data
    await kv.mset(
      [
        `client_${id}_answers`,
        `client_${id}_evidence`,
        `client_${id}_followups`,
        `client_${id}_moduledata`,
      ],
      [{}, {}, {}, { potential: {}, leads: {}, g2m: {}, kam: {}, tools: {} }]
    );

    // Append to client list
    const clientIds: string[] = (await kv.get("clients_list")) || [];
    clientIds.push(id);
    await kv.set("clients_list", clientIds);

    return c.json({ client }, 201);
  } catch (err: any) {
    console.log(`Error creating client: ${err.message}`);
    return c.json({ error: `Failed to create client: ${err.message}` }, 500);
  }
});

// Get a single client's details
app.get("/make-server-73961693/clients/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const client = await kv.get(`client_${id}`);
    if (!client) return c.json({ error: "Client not found" }, 404);
    return c.json({ client });
  } catch (err: any) {
    console.log(`Error getting client ${c.req.param("id")}: ${err.message}`);
    return c.json({ error: `Failed to get client: ${err.message}` }, 500);
  }
});

// Update client details
app.put("/make-server-73961693/clients/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const existing = await kv.get(`client_${id}`);
    if (!existing) return c.json({ error: "Client not found" }, 404);

    const body = await c.req.json();
    const updated = {
      ...existing,
      ...body,
      id, // prevent overwriting id
      updatedAt: new Date().toISOString(),
    };
    await kv.set(`client_${id}`, updated);
    return c.json({ client: updated });
  } catch (err: any) {
    console.log(`Error updating client ${c.req.param("id")}: ${err.message}`);
    return c.json({ error: `Failed to update client: ${err.message}` }, 500);
  }
});

// Delete a client
app.delete("/make-server-73961693/clients/:id", async (c) => {
  try {
    const id = c.req.param("id");
    // Remove from list
    const clientIds: string[] = (await kv.get("clients_list")) || [];
    const filtered = clientIds.filter((cid) => cid !== id);
    await kv.set("clients_list", filtered);

    // Delete all client data
    await kv.mdel([
      `client_${id}`,
      `client_${id}_answers`,
      `client_${id}_evidence`,
      `client_${id}_followups`,
      `client_${id}_moduledata`,
    ]);

    return c.json({ success: true });
  } catch (err: any) {
    console.log(`Error deleting client ${c.req.param("id")}: ${err.message}`);
    return c.json({ error: `Failed to delete client: ${err.message}` }, 500);
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// CLIENT DIAGNOSTIC DATA
// ─────────────────────────────────────────────────────────────────────────────

// Load all diagnostic data for a client
app.get("/make-server-73961693/clients/:id/data", async (c) => {
  try {
    const id = c.req.param("id");
    const [answers, evidence, followUps, moduleData] = await Promise.all([
      kv.get(`client_${id}_answers`),
      kv.get(`client_${id}_evidence`),
      kv.get(`client_${id}_followups`),
      kv.get(`client_${id}_moduledata`),
    ]);
    return c.json({
      answers: answers || {},
      evidence: evidence || {},
      followUps: followUps || {},
      moduleData: moduleData || { potential: {}, leads: {}, g2m: {}, kam: {}, tools: {} },
    });
  } catch (err: any) {
    console.log(`Error loading data for client ${c.req.param("id")}: ${err.message}`);
    return c.json({ error: `Failed to load diagnostic data: ${err.message}` }, 500);
  }
});

// Save all diagnostic data for a client (auto-save endpoint)
app.put("/make-server-73961693/clients/:id/data", async (c) => {
  try {
    const id = c.req.param("id");
    const body = await c.req.json();
    const { answers, evidence, followUps, moduleData } = body;

    const keys: string[] = [];
    const vals: any[] = [];

    if (answers !== undefined) {
      keys.push(`client_${id}_answers`);
      vals.push(answers);
    }
    if (evidence !== undefined) {
      keys.push(`client_${id}_evidence`);
      vals.push(evidence);
    }
    if (followUps !== undefined) {
      keys.push(`client_${id}_followups`);
      vals.push(followUps);
    }
    if (moduleData !== undefined) {
      keys.push(`client_${id}_moduledata`);
      vals.push(moduleData);
    }

    if (keys.length > 0) {
      await kv.mset(keys, vals);
    }

    // Also update client's updatedAt
    const client = await kv.get(`client_${id}`);
    if (client) {
      client.updatedAt = new Date().toISOString();
      await kv.set(`client_${id}`, client);
    }

    return c.json({ success: true });
  } catch (err: any) {
    console.log(`Error saving data for client ${c.req.param("id")}: ${err.message}`);
    return c.json({ error: `Failed to save diagnostic data: ${err.message}` }, 500);
  }
});

Deno.serve(app.fetch);
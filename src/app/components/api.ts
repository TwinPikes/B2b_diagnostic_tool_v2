import { projectId, publicAnonKey } from "/utils/supabase/info";

const BASE = `https://${projectId}.supabase.co/functions/v1/make-server-73961693`;

const headers = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${publicAnonKey}`,
});

export interface ClientRecord {
  id: string;
  companyName: string;
  contactName: string;
  contactEmail: string;
  contactRole: string;
  industry: string;
  companySize: string;
  region: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface DiagnosticData {
  answers: Record<string, any>;
  evidence: Record<string, string>;
  followUps: Record<string, boolean>;
  moduleData: Record<string, any>;
}

// ─── Client CRUD ──────────────────────────────────────────────────

export async function listClients(): Promise<ClientRecord[]> {
  const res = await fetch(`${BASE}/clients`, { headers: headers() });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    console.error("listClients error:", err);
    throw new Error(err.error || "Failed to list clients");
  }
  const data = await res.json();
  return data.clients || [];
}

export async function createClient(
  client: Partial<ClientRecord>
): Promise<ClientRecord> {
  const res = await fetch(`${BASE}/clients`, {
    method: "POST",
    headers: headers(),
    body: JSON.stringify(client),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    console.error("createClient error:", err);
    throw new Error(err.error || "Failed to create client");
  }
  const data = await res.json();
  return data.client;
}

export async function updateClient(
  id: string,
  updates: Partial<ClientRecord>
): Promise<ClientRecord> {
  const res = await fetch(`${BASE}/clients/${id}`, {
    method: "PUT",
    headers: headers(),
    body: JSON.stringify(updates),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    console.error("updateClient error:", err);
    throw new Error(err.error || "Failed to update client");
  }
  const data = await res.json();
  return data.client;
}

export async function deleteClient(id: string): Promise<void> {
  const res = await fetch(`${BASE}/clients/${id}`, {
    method: "DELETE",
    headers: headers(),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    console.error("deleteClient error:", err);
    throw new Error(err.error || "Failed to delete client");
  }
}

// ─── Diagnostic Data ──────────────────────────────────────────────

export async function loadClientData(id: string): Promise<DiagnosticData> {
  const res = await fetch(`${BASE}/clients/${id}/data`, {
    headers: headers(),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    console.error("loadClientData error:", err);
    throw new Error(err.error || "Failed to load client data");
  }
  return res.json();
}

export async function saveClientData(
  id: string,
  data: Partial<DiagnosticData>
): Promise<void> {
  const res = await fetch(`${BASE}/clients/${id}/data`, {
    method: "PUT",
    headers: headers(),
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    console.error("saveClientData error:", err);
    throw new Error(err.error || "Failed to save client data");
  }
}

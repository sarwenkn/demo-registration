import { getStore } from "@netlify/blobs";

const SLOT_MAX = (slotKey) => {
  // slots 6–9 are 12:00–1:30 PM (lunch), max 2; all others max 4
  const idx = parseInt(slotKey.replace("slot_", ""), 10);
  // slot index 6 = 12:00, 7 = 12:30, 8 = 13:00, 9 = 13:30
  return idx >= 6 && idx <= 9 ? 2 : 4;
};

export default async (req, context) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type",
      },
    });
  }

  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), { status: 405 });
  }

  try {
    const body = await req.json();
    const { name, designation, company, contact, slotKey, slotLabel } = body;

    if (!name || !designation || !company || !contact || !slotKey) {
      return new Response(JSON.stringify({ error: "Missing required fields" }), {
        status: 400,
        headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" },
      });
    }

    const store = getStore("bookings");

    // Read current slot counts
    const slots = (await store.get("slots", { type: "json" })) || {};
    const current = slots[slotKey] || 0;
    const max = SLOT_MAX(slotKey);

    if (current >= max) {
      return new Response(JSON.stringify({ error: "Slot is fully booked" }), {
        status: 409,
        headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" },
      });
    }

    // Increment slot count
    slots[slotKey] = current + 1;
    await store.setJSON("slots", slots);

    // Save individual booking record
    const bookingId = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    await store.setJSON(`booking_${bookingId}`, {
      id: bookingId,
      name,
      designation,
      company,
      contact,
      slotKey,
      slotLabel,
      bookedAt: new Date().toISOString(),
    });

    return new Response(JSON.stringify({ success: true, bookingId }), {
      status: 200,
      headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" },
    });
  } catch (err) {
    console.error("book-slot error:", err);
    return new Response(JSON.stringify({ error: "Internal server error" }), {
      status: 500,
      headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" },
    });
  }
};

export const config = { path: "/api/book-slot" };

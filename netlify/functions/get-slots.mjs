import { getStore } from "@netlify/blobs";

export default async (req, context) => {
  try {
    const store = getStore("bookings");
    const result = await store.get("slots", { type: "json" });
    const slots = result || {};
    return new Response(JSON.stringify({ slots }), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
      },
    });
  } catch (err) {
    return new Response(JSON.stringify({ slots: {} }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  }
};

export const config = { path: "/api/get-slots" };

import { getStore } from "@netlify/blobs";

export default async (req, context) => {
  try {
    const store = getStore("bookings");

    // Get slot counts
    const slots = (await store.get("slots", { type: "json" })) || {};

    // Get all individual bookings
    const { blobs } = await store.list({ prefix: "booking_" });
    const bookings = [];
    for (const blob of blobs) {
      const record = await store.get(blob.key, { type: "json" });
      if (record) bookings.push(record);
    }

    // Sort by booking time
    bookings.sort((a, b) => new Date(a.bookedAt) - new Date(b.bookedAt));

    const rows = bookings.map(b => `
      <tr>
        <td>${b.name}</td>
        <td>${b.designation}</td>
        <td>${b.company}</td>
        <td>${b.contact}</td>
        <td>${b.slotLabel}</td>
        <td>${new Date(b.bookedAt).toLocaleString("en-MY", { timeZone: "Asia/Kuala_Lumpur" })}</td>
      </tr>`).join("");

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Bookings Admin – 12 May 2026</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background: #f5f5f5; padding: 2rem 1rem; color: #111; }
  .wrap { max-width: 960px; margin: 0 auto; }
  h1 { font-size: 20px; font-weight: 600; margin-bottom: 4px; }
  .sub { font-size: 14px; color: #6b7280; margin-bottom: 1.5rem; }
  .stats { display: flex; gap: 12px; flex-wrap: wrap; margin-bottom: 1.5rem; }
  .stat { background: #fff; border: 1px solid #e4e4e7; border-radius: 10px; padding: 14px 20px; }
  .stat .val { font-size: 24px; font-weight: 700; }
  .stat .lbl { font-size: 12px; color: #6b7280; margin-top: 2px; }
  table { width: 100%; border-collapse: collapse; background: #fff; border: 1px solid #e4e4e7; border-radius: 10px; overflow: hidden; font-size: 14px; }
  th { background: #f9fafb; padding: 10px 14px; text-align: left; font-size: 11px; text-transform: uppercase; letter-spacing: 0.05em; color: #6b7280; border-bottom: 1px solid #e4e4e7; }
  td { padding: 10px 14px; border-bottom: 1px solid #f0f0f0; }
  tr:last-child td { border-bottom: none; }
  tr:hover td { background: #fafafa; }
  .empty { text-align: center; padding: 3rem; color: #9ca3af; font-size: 14px; }
  .refresh { display: inline-flex; align-items: center; gap: 6px; background: #111; color: #fff; border: none; border-radius: 7px; padding: 8px 14px; font-size: 13px; font-weight: 500; cursor: pointer; margin-bottom: 1rem; font-family: inherit; text-decoration: none; }
</style>
</head>
<body>
<div class="wrap">
  <h1>Demo Bookings — 12 May 2026</h1>
  <p class="sub">All registrations in real time. Refresh to see latest.</p>
  <div class="stats">
    <div class="stat"><div class="val">${bookings.length}</div><div class="lbl">Total bookings</div></div>
    <div class="stat"><div class="val">${Object.keys(slots).length}</div><div class="lbl">Slots with bookings</div></div>
  </div>
  <a class="refresh" href="/admin">↻ Refresh</a>
  <table>
    <thead>
      <tr>
        <th>Name</th><th>Designation</th><th>Company</th><th>Contact</th><th>Time Slot</th><th>Booked At (MYT)</th>
      </tr>
    </thead>
    <tbody>
      ${bookings.length ? rows : '<tr><td colspan="6" class="empty">No bookings yet.</td></tr>'}
    </tbody>
  </table>
</div>
</body>
</html>`;

    return new Response(html, {
      status: 200,
      headers: { "Content-Type": "text/html" },
    });
  } catch (err) {
    return new Response(`<p>Error loading bookings: ${err.message}</p>`, {
      status: 500,
      headers: { "Content-Type": "text/html" },
    });
  }
};

export const config = { path: "/admin" };

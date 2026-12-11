const cfg = window.EAGLE_CONFIG || {};
const configured = cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY &&
  !cfg.SUPABASE_URL.includes("PASTE_") && !cfg.SUPABASE_ANON_KEY.includes("PASTE_");
const db = configured && window.supabase ? window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY) : null;
document.getElementById("year").textContent = new Date().getFullYear();
const form = document.getElementById("track-form");
const input = document.getElementById("tracking-input");
const message = document.getElementById("track-message");
const result = document.getElementById("tracking-result");
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const code = input.value.trim().toUpperCase();
  message.textContent = ""; result.classList.add("hidden"); result.innerHTML = "";
  if (!code) return;
  if (!db) { message.textContent = "Tracking is not connected yet. Eagle Express is preparing its tracking database."; return; }
  message.textContent = "Searching shipment…";
  const { data, error } = await db.rpc("public_track_shipment", { tracking_code: code });
  if (error) { message.textContent = "Unable to retrieve tracking right now. Please contact Eagle Express."; console.error(error); return; }
  if (!data || !data.length) { message.textContent = "No shipment found. Please check the tracking number and try again."; return; }
  const s = data[0];
  const events = Array.isArray(s.events) ? s.events : [];
  const safe = v => String(v ?? "—").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  result.innerHTML = `<div class="shipment-head"><strong>Tracking: ${safe(s.tracking_number)}</strong><span class="status-pill">${safe(s.status)}</span></div>
    <div class="shipment-meta"><div class="meta-box"><small>ORIGIN</small><b>${safe(s.origin)}</b></div><div class="meta-box"><small>DESTINATION</small><b>${safe(s.destination)}</b></div><div class="meta-box"><small>CURRENT LOCATION</small><b>${safe(s.current_location)}</b></div><div class="meta-box"><small>ESTIMATED DELIVERY</small><b>${safe(s.estimated_delivery || "To be confirmed")}</b></div></div>
    <h4>Shipment History</h4><div class="timeline">${events.slice().reverse().map(ev => `<div class="event"><b>${safe(ev.status)}</b><p>${safe(ev.location)}${ev.note ? " — "+safe(ev.note) : ""}</p><time>${safe(ev.event_time ? new Date(ev.event_time).toLocaleString() : "")}</time></div>`).join("") || "<p>No tracking events have been added yet.</p>"}</div>`;
  message.textContent = ""; result.classList.remove("hidden");
});
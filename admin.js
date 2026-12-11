const c=window.EAGLE_CONFIG||{};const ok=c.SUPABASE_URL&&!c.SUPABASE_URL.includes("PASTE_")&&c.SUPABASE_ANON_KEY&&!c.SUPABASE_ANON_KEY.includes("PASTE_");const db=ok?supabase.createClient(c.SUPABASE_URL,c.SUPABASE_ANON_KEY):null;
const $=id=>document.getElementById(id);let user=null;
function say(id,t){$(id).textContent=t}
if(!db){say("login-msg","First connect Supabase: edit config.js and follow README instructions.");$("login").disabled=true}
$("login").onclick=async()=>{const {data,error}=await db.auth.signInWithPassword({email:$("email").value,password:$("password").value});if(error){say("login-msg",error.message);return}user=data.user;show()};
$("logout").onclick=async()=>{await db.auth.signOut();user=null;$("manage-panel").classList.add("hidden");$("login-panel").classList.remove("hidden")};
async function show(){ $("login-panel").classList.add("hidden");$("manage-panel").classList.remove("hidden");await loadList()}
db?.auth.getSession().then(({data})=>{if(data.session){user=data.session.user;show()}});
$("save").onclick=async()=>{
 const code=$("tracking").value.trim().toUpperCase();if(!code){say("save-msg","Tracking number is required.");return}
 say("save-msg","Saving…");
 const {data:existing,error:findErr}=await db.from("shipments").select("id,events").eq("tracking_number",code).maybeSingle();
 if(findErr){say("save-msg",findErr.message);return}
 const event={status:$("status").value,location:$("location").value.trim()||"Update pending",note:$("note").value.trim(),event_time:new Date().toISOString()};
 let payload={tracking_number:code,status:event.status,origin:$("origin").value.trim(),destination:$("destination").value.trim(),current_location:event.location,estimated_delivery:$("delivery").value||null,events:[...(existing?.events||[]),event]};
 let res=existing?await db.from("shipments").update(payload).eq("id",existing.id):await db.from("shipments").insert(payload);
 if(res.error){say("save-msg",res.error.message);return}
 say("save-msg","Saved successfully. Tracking page is updated.");$("note").value="";await loadList()
};
async function loadList(){const {data,error}=await db.from("shipments").select("tracking_number,status,destination,current_location,updated_at").order("updated_at",{ascending:false}).limit(30);if(error){$("shipment-list").textContent=error.message;return}$("shipment-list").innerHTML=data.length?data.map(s=>`<div><b>${esc(s.tracking_number)}</b> — ${esc(s.status)} — ${esc(s.destination||"")} <span style="color:#7b879a">(${esc(s.current_location||"")})</span></div>`).join(""):"No shipments yet."}
function esc(v){return String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
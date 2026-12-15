/* Ride With Sumit — Supabase-backed owner dashboard.
   Set your Supabase URL and anon/publishable key in config.js.
   Never put a Supabase service_role key in this file or any public website. */
const cfg = window.RWS_CONFIG || {};
const supabaseReady = Boolean(cfg.supabaseUrl && cfg.supabaseAnonKey &&
  !cfg.supabaseUrl.includes("YOUR_") && !cfg.supabaseAnonKey.includes("YOUR_") &&
  window.supabase);
const db = supabaseReady ? window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey) : null;
const $ = (id) => document.getElementById(id);
$("year").textContent = new Date().getFullYear();

const menuButton = document.querySelector(".menu-toggle");
const nav = document.querySelector(".nav");
menuButton.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.textContent = open ? "×" : "☰";
});
nav.querySelectorAll("a").forEach(a => a.addEventListener("click", () => {
  nav.classList.remove("open"); menuButton.setAttribute("aria-expanded", "false"); menuButton.textContent = "☰";
}));

// Featured image + YouTube destination are set in assets/js/config.js.
if (cfg.featuredImage) $("featured-photo").style.backgroundImage =
  `linear-gradient(0deg,rgba(5,10,7,.76),rgba(5,10,7,.03) 75%),url("${cfg.featuredImage}")`;
if (cfg.featuredYoutubeUrl && /^https:\/\/(www\.)?(youtube\.com|youtu\.be)\//i.test(cfg.featuredYoutubeUrl)) {
  $("featured-link").href = cfg.featuredYoutubeUrl;
  $("featured-hint").textContent = "Open the featured YouTube ride";
} else {
  $("featured-link").removeAttribute("href");
  $("featured-link").style.cursor = "default";
}

const loginModal = $("login-modal"), dashboard = $("dashboard");
function showModal(el) { el.classList.add("open"); el.setAttribute("aria-hidden", "false"); document.body.style.overflow = "hidden"; }
function hideModal(el) { el.classList.remove("open"); el.setAttribute("aria-hidden", "true"); document.body.style.overflow = ""; }
$("login-open").addEventListener("click", async () => {
  nav.classList.remove("open");
  if (!db) { $("login-message").textContent = "Admin login is not configured yet. Follow SUPABASE-SETUP.md and add your project keys to assets/js/config.js."; $("login-message").classList.add("error"); showModal(loginModal); return; }
  const {data:{session}} = await db.auth.getSession();
  if (session) { await openDashboard(session); } else { $("login-message").textContent = ""; $("login-message").classList.remove("error"); showModal(loginModal); }
});
document.querySelectorAll("[data-close='login']").forEach(el => el.addEventListener("click", () => hideModal(loginModal)));
document.querySelectorAll("[data-close='dashboard']").forEach(el => el.addEventListener("click", () => hideModal(dashboard)));

function setMessage(el, msg, error=false) { el.textContent = msg; el.classList.toggle("error", error); }
$("login-form").addEventListener("submit", async e => {
  e.preventDefault();
  if (!db) return;
  setMessage($("login-message"), "Signing in…");
  const {data,error} = await db.auth.signInWithPassword({email:$("login-email").value.trim(),password:$("login-password").value});
  if (error) { setMessage($("login-message"), error.message, true); return; }
  hideModal(loginModal); await openDashboard(data.session);
});

async function openDashboard(session) {
  $("signed-in-as").textContent = session.user.email || "Signed in";
  showModal(dashboard);
  await loadAdminPosts();
}
$("logout-button").addEventListener("click", async () => {
  if (db) await db.auth.signOut();
  hideModal(dashboard);
});

function escapeHtml(value="") {
  return String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}
function excerpt(value, max=180) { const s=String(value||""); return s.length>max?s.slice(0,max).trim()+"…":s; }
function formatDate(date) { if(!date) return "RIDE JOURNAL"; const d=new Date(date+"T00:00:00"); return isNaN(d)?date:d.toLocaleDateString(undefined,{day:"numeric",month:"short",year:"numeric"}); }


async function loadPublicPosts() {
  const grid = $("journal-grid");

  if (!db) {
    grid.innerHTML = `
      <div class="empty-posts">
        <span>✳</span>
        <h3>Your first ride story belongs here.</h3>
        <p>Published stories will appear here once the owner dashboard is connected.</p>
      </div>`;
    return;
  }

  const { data, error } = await db
    .from("posts")
    .select("id,title,body,ride_date,location,image_url,created_at")
    .eq("published", true)
    .order("created_at", { ascending: false });

  if (error) {
    grid.innerHTML = `
      <div class="empty-posts">
        <h3>Stories are taking a short break.</h3>
        <p>Please check the Supabase setup and try again.</p>
      </div>`;
    return;
  }

  if (!data || data.length === 0) {
    grid.innerHTML = `
      <div class="empty-posts">
        <span>✳</span>
        <h3>Your first story belongs here.</h3>
        <p>Sign in to the owner dashboard to publish your first blog post.</p>
      </div>`;
    return;
  }

  grid.innerHTML = data.map(post => `
    <article class="post-card">
      ${post.image_url
        ? `<img src="${escapeHtml(post.image_url)}"
                alt="${escapeHtml(post.title)}"
                loading="lazy">`
        : ''
      }
      <div class="post-card-content">
        <div class="post-meta">
          ${escapeHtml(formatDate(post.ride_date))}
          ${post.location ? ' • ' + escapeHtml(post.location) : ''}
        </div>

        <h3>${escapeHtml(post.title)}</h3>

        <p>${escapeHtml(excerpt(post.body, 180))}</p>

        <a class="post-read"
           href="article.html?id=${encodeURIComponent(post.id)}">
          Read full story →
        </a>
      </div>
    </article>
  `).join("");
}

async function loadAdminPosts() {
  const box=$("admin-post-list");
  const {data,error}=await db.from("posts").select("id,title,ride_date,image_url,published").order("created_at",{ascending:false});
  if(error){box.innerHTML='<p class="muted">Could not load posts. Check your database setup and access policies.</p>';return;}
  if(!data.length){box.innerHTML='<p class="muted">No posts yet. Publish your first ride story above.</p>';return;}
  box.innerHTML=data.map(p=>`<div class="admin-post"><img src="${escapeHtml(p.image_url||'https://images.unsplash.com/photo-1507035895480-2b3156c31fc8?auto=format&fit=crop&w=150&q=70')}" alt=""><div class="admin-post-info"><b>${escapeHtml(p.title)}</b><span>${escapeHtml(formatDate(p.ride_date))} · ${p.published?'Published':'Draft'}</span></div><button data-edit="${escapeHtml(p.id)}">Edit</button><button class="delete" data-delete="${escapeHtml(p.id)}">Delete</button></div>`).join("");
  box.querySelectorAll("[data-edit]").forEach(b=>b.addEventListener("click",()=>editPost(data.find(p=>p.id===b.dataset.edit))));
  box.querySelectorAll("[data-delete]").forEach(b=>b.addEventListener("click",()=>deletePost(b.dataset.delete)));
}
function editPost(p){$("post-id").value=p.id;$("post-title").value=p.title;$("post-date").value=p.ride_date||"";$("post-location").value=p.location||"";$("post-body").value=p.body||"";$("post-image").value="";$("publish-button").innerHTML='Update story <span>↗</span>';$("post-form").scrollIntoView({behavior:"smooth"});}
$("reset-post").addEventListener("click",resetPost);
function resetPost(){$("post-form").reset();$("post-id").value="";$("publish-button").innerHTML='Publish story <span>↗</span>';setMessage($("post-message"),"");}
async function deletePost(id){if(!confirm("Delete this story? This cannot be undone."))return;const {error}=await db.from("posts").delete().eq("id",id);if(error){setMessage($("post-message"),error.message,true);return;}await loadAdminPosts();await loadPublicPosts();}
$("post-form").addEventListener("submit",async e=>{
  e.preventDefault();if(!db)return;
  const btn=$("publish-button");btn.disabled=true;setMessage($("post-message"),"Saving your story…");
  try{
    const id=$("post-id").value||null;let imageUrl=null;
    if(id){const {data:old}=await db.from("posts").select("image_url").eq("id",id).maybeSingle();imageUrl=old?.image_url||null;}
    const file=$("post-image").files[0];
    if(file){
      if(file.size>8*1024*1024)throw new Error("Image must be 8 MB or smaller.");
      if(!file.type.startsWith("image/"))throw new Error("Please choose an image file.");
      const ext=(file.name.split(".").pop()||"jpg").toLowerCase().replace(/[^a-z0-9]/g,"");
      const path=`${crypto.randomUUID()}.${ext}`;
      const {error:upErr}=await db.storage.from("blog-images").upload(path,file,{upsert:false,contentType:file.type});
      if(upErr)throw upErr;
      const {data:urlData}=db.storage.from("blog-images").getPublicUrl(path);imageUrl=urlData.publicUrl;
    }
    const {data:{user}}=await db.auth.getUser();
    const payload={title:$("post-title").value.trim(),body:$("post-body").value.trim(),ride_date:$("post-date").value||null,location:$("post-location").value.trim()||null,image_url:imageUrl,published:true,author_id:user.id};
    let result=id?await db.from("posts").update(payload).eq("id",id):await db.from("posts").insert(payload);
    if(result.error)throw result.error;
    setMessage($("post-message"),id?"Story updated and published.":"Story published successfully.");
    resetPost();await loadAdminPosts();await loadPublicPosts();
  }catch(err){setMessage($("post-message"),err.message||"Could not save the post.",true);}
  finally{btn.disabled=false;}
});

(async function init(){
  if(db){const {data:{session}}=await db.auth.getSession();if(session){/* keep owner signed in; dashboard opens when requested */}}
  await loadPublicPosts();
})();

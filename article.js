
const cfg = window.RWS_CONFIG || {};

const ready = Boolean(
  cfg.supabaseUrl &&
  cfg.supabaseAnonKey &&
  !cfg.supabaseUrl.includes("YOUR_") &&
  !cfg.supabaseAnonKey.includes("YOUR_") &&
  window.supabase
);

const loading = document.getElementById("article-loading");
const content = document.getElementById("article-content");

function showError(message) {
  loading.textContent = message;
  loading.hidden = false;
  content.hidden = true;
}

function formatDate(date) {
  if (!date) return "RIDE JOURNAL";

  const d = new Date(date + "T00:00:00");

  return isNaN(d)
    ? date
    : d.toLocaleDateString(undefined, {
        day: "numeric",
        month: "long",
        year: "numeric"
      });
}

async function loadArticle() {
  if (!ready) {
    showError("The website database is not configured yet.");
    return;
  }

  const params = new URLSearchParams(window.location.search);
  const id = params.get("id");

  if (!id) {
    showError("No article was selected. Please return to the Ride Journal.");
    return;
  }

  const db = window.supabase.createClient(
    cfg.supabaseUrl,
    cfg.supabaseAnonKey
  );

  const { data: post, error } = await db
    .from("posts")
    .select("id,title,body,ride_date,location,image_url,created_at")
    .eq("id", id)
    .eq("published", true)
    .maybeSingle();

  if (error) {
    showError("Unable to load this story. Please try again later.");
    return;
  }

  if (!post) {
    showError("This story does not exist or is no longer published.");
    return;
  }

  document.getElementById("article-title").textContent = post.title;

  document.getElementById("article-meta").textContent =
    [
      formatDate(post.ride_date),
      post.location || ""
    ].filter(Boolean).join(" • ");

  document.getElementById("article-body").textContent = post.body || "";

  const image = document.getElementById("article-image");

  if (post.image_url) {
    image.src = post.image_url;
    image.alt = post.title;
    image.hidden = false;
  }

  document.title = post.title + " | Ride With Sumit";

  loading.hidden = true;
  content.hidden = false;
}

loadArticle();

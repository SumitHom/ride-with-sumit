
const cfg = window.RWS_CONFIG || {};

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
  try {
    if (
      !cfg.supabaseUrl ||
      !cfg.supabaseAnonKey ||
      !window.supabase
    ) {
      throw new Error(
        "Supabase configuration is missing. Check assets/js/config.js."
      );
    }

    const params = new URLSearchParams(window.location.search);
    const id = params.get("id");

    if (!id) {
      throw new Error("No article ID found in the URL.");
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

    if (error) throw error;

    if (!post) {
      throw new Error(
        "Article not found or it has not been published."
      );
    }

    document.getElementById("article-title").textContent = post.title;

    document.getElementById("article-meta").textContent = [
      formatDate(post.ride_date),
      post.location || ""
    ].filter(Boolean).join(" • ");

    document.getElementById("article-body").textContent =
      post.body || "";

    const image = document.getElementById("article-image");

    if (post.image_url) {
      image.src = post.image_url;
      image.alt = post.title;
      image.hidden = false;
    } else {
      image.hidden = true;
    }

    document.title = post.title + " | Ride With Sumit";

    loading.hidden = true;
    content.hidden = false;

  } catch (error) {
    console.error("Article loading error:", error);
    showError(error.message || "Unable to load this article.");
  }
}

loadArticle();

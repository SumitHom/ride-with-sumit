# Ride With Sumit — website + private blog dashboard

This is a static website with a Supabase backend for private owner login, blog publishing and image uploads.

## Included
- Responsive cinematic cycling website.
- Featured ride image area (not a video-card section). Optional YouTube link opens when the featured image is clicked.
- Public ride journal populated from published posts.
- Private owner login and creator dashboard.
- Create, edit and delete blog posts.
- Upload one cover image per blog post (max 8 MB).
- Supabase Row Level Security policies in `SUPABASE-SETUP.sql`.

## Important: hosting is not the backend
GitHub Pages / static website publishers can host the website files, but they do not provide secure user accounts, a database or image storage. Supabase supplies those backend features on its free tier (subject to its current quotas and policies).

## Setup checklist
1. Create a project at https://supabase.com/ (free plan).
2. In Supabase → Authentication → Users, create your owner user with your email and a strong password. Do not enable public sign-ups.
3. Copy your Project URL and anon/publishable key from Project Settings → API.
4. Open `assets/js/config.example.js`, copy it to `assets/js/config.js`, then replace `YOUR_SUPABASE_PROJECT_URL` and `YOUR_SUPABASE_ANON_OR_PUBLISHABLE_KEY`.
5. In `SUPABASE-SETUP.sql`, replace both occurrences of `YOUR_ADMIN_EMAIL` with the exact email used for your owner account. Run the SQL in Supabase → SQL Editor.
6. Upload the complete project contents to your Git repository. `index.html` must be in the repository root. Include your configured `assets/js/config.js`.
7. Connect the repository to your static host and deploy.
8. Open the deployed website → Owner login → sign in with the user you created in Supabase.

## Set the featured YouTube video
In `assets/js/config.js`, set `featuredYoutubeUrl` to your video URL. Set `featuredImage` to an image URL of your choice. The image is the visible feature; clicking it opens the YouTube link.

## Security notes
- Never put a Supabase `service_role` key or secret key in frontend files. Use only the anon/publishable key.
- The SQL policies restrict post management and image uploads to the email configured in `YOUR_ADMIN_EMAIL`.
- Do not add a public sign-up form. Create owner accounts privately in the Supabase dashboard.
- Use a unique, strong password and enable multi-factor authentication in Supabase if available.
- This implementation stores post text and image URLs in Supabase; uploaded images are stored in the `blog-images` public bucket. Public visitors can read published posts and view their images.

## Current placeholders
The existing gallery and bicycle imagery are sample visuals for layout preview. Replace them with your own photos when ready. The Crow Speedliner model details are based on the project brief and can be adjusted after confirming the actual bicycle configuration.

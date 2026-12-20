# prestonbrimley.com

Personal brand website for Preston Brimley (PTB Group, DBA Preston Brimley).

Plain HTML and CSS, no build step. Every page is a folder with an `index.html`:

| Page | File |
|---|---|
| Home | `index.html` |
| Meet Preston | `meet-preston/index.html` |
| Consulting | `consulting/index.html` |
| Work in Motion | `work-in-motion/index.html` |
| Beyond the Bio | `beyond-the-bio/index.html` |
| The Loop (blog) | `the-loop/index.html` |
| Contact | `contact/index.html` (form handled by Netlify Forms) |

Images live in `assets/`. Hosting: Netlify, deploys automatically on every push to `main`.

Brand: navy #262262, sage #939d7e, cyan #00aae9, magenta #d92d8a, orange #e16e38. Fonts: Questrial (headings), Figtree (body).

Deployed via Netlify from GitHub.

## Password gate

The whole site sits behind a password. Visitors without it see the public landing page in `gate/index.html`.

- The check runs in `netlify/edge-functions/gate.ts` before any page is served.
- The password is the Netlify environment variable `SITE_PASSWORD` (Netlify → Manage → Keys and secrets). It is never stored in this repo.
- If `SITE_PASSWORD` is empty, nobody can get past the landing page.
- After changing `SITE_PASSWORD`, redeploy. Everyone who signed in with the old password is signed out.
- A correct password keeps a visitor signed in for 30 days.
- To make the site public again, delete `netlify/edge-functions/gate.ts` and push.

# MAILE — Fixed GitHub Pages Build

This build preserves the MAILE landing page, role-based login, dashboards, adaptive learning,
formative assessment, SRL, and multi-agent console. CSS and JavaScript are embedded in
`index.html` so the primary deployment does not depend on external file loading.

## Deploy
Repository: `jslametpbi/maile`
Upload the contents of this folder to the repository root.
GitHub Pages: Settings → Pages → Deploy from branch → `main` → `/ (root)`.

## Important
The role login is a prototype UI only and accepts any non-empty ID/password.
For real deployment, use secure authentication, a protected backend, database,
privacy controls, and research logging. Never expose private AI API keys in GitHub Pages.

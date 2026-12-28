# Premaman Pizza

An animated rustic Italian wood-fired pizza restaurant website featuring a playful **Scroll-to-Cook** animated story, an interactive **3D Three.js** miniature pizza workshop, dynamic menu filtering, customizer modal, and persistent shopping cart.

## Local Development

```bash
npm install
npm run dev
```

## Build for Production

```bash
npm run build
npm run preview
```

## Deploy to GitHub Pages

1. Push this project to a GitHub repository (branch `main`).
2. Open your repository on GitHub and go to **Settings → Pages**.
3. Under **Build and deployment → Source**, select **GitHub Actions**.
4. The included workflow (`.github/workflows/deploy.yml`) will automatically build `dist/` and publish your site to GitHub Pages.
5. Every subsequent push to `main` (or manual run from the **Actions** tab) updates the live site automatically.

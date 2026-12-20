# Publish GAL RUSH on GitHub Pages

1. Confirm this repository is public.
2. Open Settings → Pages.
3. Under Build and deployment, choose **GitHub Actions**.
4. Open Actions and run **Deploy GAL RUSH web** if it did not start automatically.
5. When the workflow succeeds, open its deployment URL (also available in Settings → Pages).

The workflow restores the compressed game source, runs Vite and deploys the static web build. If the deployment fails, open the workflow run and inspect the first red step.

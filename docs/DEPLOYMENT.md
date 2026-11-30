# Cloudflare Pages deployment

1. In Cloudflare Pages, connect the `chriisworkss/IT-Career-Hub` GitHub repository.
2. Select the React/Vite framework preset or configure the build manually. Use `main` as the production branch, `npm run build` as the command, and `dist` as the output. With this repository, the project root is the repository root.
3. Use a Node runtime that meets the package engine. The application requires no environment variables or functions.
4. Verify the deployment URL from Cloudflare. Load a direct route such as `/courses/networking/ipv4-subnetting`. Confirm the manifest and service worker return their own content. Then verify offline routing in a clean browser profile.

The static redirects configure SPA routing. Static headers set referrer policy and cache hash-named bundles while allowing worker updates. Hosting verification is separate from pushing the Git commit. [Cloudflare React deployment guide](https://developers.cloudflare.com/pages/framework-guides/deploy-a-react-site/)

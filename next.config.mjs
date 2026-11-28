/** @type {import('next').NextConfig} */
const nextConfig = {
  // Dossier de build : `.next` par défaut. Les tests e2e (Playwright) utilisent `.next-e2e`
  // via NEXT_DIST_DIR pour ne jamais partager le cache du serveur `npm run dev` en cours
  // (deux serveurs Next dans le même `.next` se corrompent mutuellement).
  distDir: process.env.NEXT_DIST_DIR || '.next',
};

export default nextConfig;

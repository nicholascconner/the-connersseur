/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // A stray package-lock.json in a parent folder confuses root detection
  turbopack: { root: __dirname },
  // Send anyone on the old Vercel address to the real domain (same app, same data).
  // Only the production alias is matched (preview/sandbox URLs unaffected), and
  // /api is left alone so cron jobs and webhooks hitting the old host keep working.
  async redirects() {
    return [
      {
        source: '/:path((?!api/).*)',
        has: [{ type: 'host', value: 'the-connerseur.vercel.app' }],
        destination: 'https://connerseur.com/:path',
        permanent: true,
      },
    ]
  },
}

module.exports = nextConfig

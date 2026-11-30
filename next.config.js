/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // A stray package-lock.json in a parent folder confuses root detection
  turbopack: { root: __dirname },
}

module.exports = nextConfig

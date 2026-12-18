const staticExport = process.env.CLOUDFLARE_STATIC_EXPORT === '1'

export default {
  ...(staticExport ? { output: 'export', distDir: 'out' } : {}),
  images: {
    unoptimized: staticExport,
    remotePatterns: [{ protocol: 'https', hostname: 'framerusercontent.com', pathname: '/images/**' }],
  },
}

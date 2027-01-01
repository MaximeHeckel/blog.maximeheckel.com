import path from 'path';
import { fileURLToPath } from 'url';

import bundleAnalyzer from '@next/bundle-analyzer';

import { generateArticleCatalog } from './scripts/generate-article-catalog.js';
import { generateMarkdown } from './scripts/generate-markdown.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Generate both formats from the same article list in development and production.
const articles = generateArticleCatalog(__dirname);
generateMarkdown(__dirname, articles);

const withBundleAnalyzer = bundleAnalyzer({
  enabled: process.env.ANALYZE === 'true',
});

const output = withBundleAnalyzer({
  allowedDevOrigins: ['blog.maximeheckel.localhost'],
  productionBrowserSourceMaps: false,
  trailingSlash: true,
  turbopack: {
    resolveAlias: {
      react: './node_modules/react',
      'react-dom': './node_modules/react-dom',
    },
    rules: {
      '*.{glsl,vs,fs,vert,frag}': {
        loaders: ['raw-loader', 'glslify-loader'],
        as: '*.js',
      },
    },
  },
  images: {
    qualities: [25, 50, 75, 90, 100],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'pbs.twimg.com',
        pathname: '**',
      },
      {
        protocol: 'https',
        hostname: 't.co',
        pathname: '**',
      },
    ],
  },
  webpack(config, { dev, nextRuntime }) {
    if (dev && nextRuntime === 'nodejs') {
      // Vendor chunk reordering on first compilation changes _document's hash
      // and triggers a full reload, even though the document hasn't changed.
      config.optimization.splitChunks.cacheGroups.vendor.chunks = (chunk: {
        name?: string;
      }) => chunk.name !== 'pages/_document';
    }

    const reactPaths = {
      react: path.join(__dirname, 'node_modules/react'),
      'react-dom': path.join(__dirname, 'node_modules/react-dom'),
    };

    // n8ao has no import-time side effects, but omits that package metadata.
    // Let unused imports from @react-three/postprocessing be tree-shaken.
    config.module.rules.push({
      test: /[\\/]node_modules[\\/]n8ao[\\/]/,
      sideEffects: false,
    });

    config.module.rules.push({
      test: /\.(glsl|vs|fs|vert|frag)$/,
      use: ['raw-loader', 'glslify-loader'],
    });

    config.resolve = {
      ...config.resolve,
      alias: {
        ...config.resolve.alias,
        ...reactPaths,
      },
    };

    return config;
  },
  async rewrites() {
    return {
      beforeFiles: [
        {
          source: '/posts/:slug/',
          // Only opt in when Markdown is the first, unweighted choice.
          has: [
            {
              type: 'header',
              key: 'accept',
              value: 'text/markdown(?:\\s*,.*)?',
            },
          ],
          destination: '/posts/:slug.md',
        },
      ],
    };
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: securityHeaders,
      },
      {
        source: '/posts/:path*',
        headers: [{ key: 'Vary', value: 'Accept' }],
      },
      {
        source: '/static/sounds/button-2.wav',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      {
        source: '/fonts/fira-code.woff2',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      {
        source: '/fonts/DepartureMono-Regular.woff2',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
    ];
  },
});

export default output;

// https://nextjs.org/docs/advanced-features/security-headers
const ContentSecurityPolicy = `
    default-src 'self';
    object-src 'self' data:;
    script-src 'self' 'unsafe-eval' 'unsafe-inline' *.youtube.com *.twitter.com *.vercel-scripts.com; 
    child-src *.youtube.com *.google.com *.twitter.com *.codesandbox.io;
    style-src 'self' 'unsafe-inline' *.googleapis.com;
    img-src * blob: data:;
    media-src 'self' d2xl4m2ghaywko.cloudfront.net https://video.twimg.com https://cdn.maximeheckel.com;
    connect-src *;
    font-src 'self';
`;

const securityHeaders = [
  // https://developer.mozilla.org/en-US/docs/Web/HTTP/CSP
  {
    key: 'Content-Security-Policy',
    value: ContentSecurityPolicy.replace(/\n/g, ''),
  },
  // https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Referrer-Policy
  {
    key: 'Referrer-Policy',
    value: 'origin-when-cross-origin',
  },
  // https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/X-Frame-Options
  {
    key: 'X-Frame-Options',
    value: 'DENY',
  },
  // https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/X-Content-Type-Options
  {
    key: 'X-Content-Type-Options',
    value: 'nosniff',
  },
  // https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/X-DNS-Prefetch-Control
  {
    key: 'X-DNS-Prefetch-Control',
    value: 'on',
  },
  // https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Strict-Transport-Security
  {
    key: 'Strict-Transport-Security',
    value: 'max-age=31536000; includeSubDomains; preload',
  },
  // https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Feature-Policy
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=()',
  },
];

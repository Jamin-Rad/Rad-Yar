import { SHOULDER_MRI_PATH, shoulderMriTopics } from './data/shoulderMriChapter.mjs';

/** @type {import('next').NextConfig} */
const nextConfig = {
  outputFileTracingIncludes: {
    '/referenzen/anatomie/koerperatlas': ['./data/body-atlas/viewer.html.enc','./data/body-atlas/*.index.enc'],
  },
  outputFileTracingExcludes: {
    '/referenzen/anatomie/koerperatlas': ['./data/body-atlas/*.ct*.enc','./data/body-atlas/*.model.enc'],
  },
  async headers() {
    // Limit caching to public assets. Authenticated HTML and progress APIs
    // must never inherit these headers. Unversioned artwork can be replaced.
    const headers = [{ key: 'Cache-Control', value: 'public, max-age=3600, stale-while-revalidate=86400' }]
    return [
      { source: '/:folder(educational|meniskus|abdomen|mamma|gehirn|msk|technik|thorax|sinusvenenthrombose)/:asset(.+\\.(?:webp|png|jpe?g|avif|svg))', headers },
      { source: '/body-anatomy-clean.webp', headers },
      { source: '/lesson-galaxy.webp', headers },
      { source: '/fonts/:asset(.+\\.woff2)', headers: [{ key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=604800' }] },
    ]
  },
  async redirects() {
    return [
      { source: '/body-anatomy-clean.png', destination: '/body-anatomy-clean.webp', permanent: true },
      { source: '/', has: [{ type: 'query', key: 'ref', value: 'rechner' }, { type: 'query', key: 'calc', value: '(?<calculator>[^/]+)' }], destination: '/rechner/:calculator', permanent: false },
      { source: '/', has: [{ type: 'query', key: 'ref', value: 'rechner' }], destination: '/rechner', permanent: false },
      ...shoulderMriTopics.flatMap(topic => topic.modules.filter(module => module.slug !== topic.slug).flatMap(module => [
        { source: `${SHOULDER_MRI_PATH}/${module.slug}`, destination: `${topic.link}#${module.slug}`, permanent: true },
        { source: `/flashcards/${module.id}`, destination: topic.flashcardLink, permanent: true },
      ])),
    ];
  },
  // Home-screen installers need the page-specific manifest in the initial head,
  // including after private-page metadata resolves. Body-streamed metadata can
  // leave an installer using the previously visited parent application's manifest.
  htmlLimitedBots: /.*/,
  images: {
    unoptimized: false,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'prod-images-static.radiopaedia.org',
      },
    ],
  },
};

export default nextConfig;

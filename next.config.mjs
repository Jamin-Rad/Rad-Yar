import { SHOULDER_MRI_PATH, shoulderMriTopics } from './data/shoulderMriChapter.mjs';

/** @type {import('next').NextConfig} */
const nextConfig = {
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

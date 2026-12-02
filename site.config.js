// Single source of truth for SEO / GEO / AEO. Set SITE_URL at build time:
//   SITE_URL=https://yourdomain.com npm run build
export const SITE_URL = (process.env.SITE_URL || 'https://rakeshpal.pages.dev').replace(/\/$/, '')
export const site = {
  url: SITE_URL,
  title: 'Rakesh Pal | Full Stack Web Developer in Kolkata',
  description: 'Rakesh Pal is a Kolkata-based MERN stack developer building React, Node.js and MongoDB web apps, online stores and real estate landing pages.',
  ogImage: '/og-image.jpg',
  locale: 'en_IN',
  themeColor: '#2442e8',
}

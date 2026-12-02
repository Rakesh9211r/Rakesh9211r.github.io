import { site } from './site.config.js'
import { profile, skillGroups, projects, education, certificates } from './src/data.js'
import { faq } from './src/faq.js'

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const U = p => site.url + p
const city = profile.location.split(',')[0].trim()
const country = profile.location.split(',')[1]?.trim() || 'India'
const allSkills = skillGroups.flatMap(g => g.items)


function jsonLd() {
  const personId = U('/#person')
  const graph = [
    {
      '@type': 'WebSite', '@id': U('/#website'), url: U('/'), name: `${profile.name} Portfolio`,
      description: site.description, inLanguage: 'en', publisher: { '@id': personId },
    },
    {
      '@type': 'ProfilePage', '@id': U('/#webpage'), url: U('/'), name: site.title,
      isPartOf: { '@id': U('/#website') }, about: { '@id': personId }, mainEntity: { '@id': personId },
      primaryImageOfPage: { '@type': 'ImageObject', url: U('/profile.webp') },
      inLanguage: 'en',
    },
    {
      '@type': 'Person', '@id': personId, name: profile.name, url: U('/'),
      image: U('/profile.webp'), email: profile.email,
      jobTitle: 'Full Stack Web Developer', description: profile.intro,
      address: { '@type': 'PostalAddress', addressLocality: city, addressCountry: 'IN' },
      homeLocation: { '@type': 'Place', name: profile.location },
      sameAs: profile.links.map(l => l.href),
      knowsAbout: allSkills,
      alumniOf: education.map(e => ({ '@type': 'CollegeOrUniversity', name: e.school, address: e.place })),
      hasCredential: certificates.map(c => ({ '@type': 'EducationalOccupationalCredential', name: c.title, ...(c.issuer && { recognizedBy: { '@type': 'Organization', name: c.issuer } }) })),
      hasOccupation: { '@type': 'Occupation', name: 'Full Stack Web Developer', occupationLocation: { '@type': 'City', name: city } },
    },
    {
      '@type': 'ItemList', '@id': U('/#projects'), name: `Projects by ${profile.name}`,
      itemListElement: projects.map((p, i) => ({
        '@type': 'ListItem', position: i + 1,
        item: { '@type': 'CreativeWork', name: p.title, description: p.summary, url: p.href, creator: { '@id': personId }, keywords: p.stack },
      })),
    },
    {
      '@type': 'FAQPage', '@id': U('/#faq'), mainEntity: faq.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
    },
  ]
  return `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph })}</script>`
}

function head() {
  return `
<title>${esc(site.title)}</title>
<meta name="description" content="${esc(site.description)}" />
<meta name="author" content="${esc(profile.name)}" />
<meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1" />
<meta name="theme-color" content="${site.themeColor}" />
<link rel="canonical" href="${U('/')}" />
<link rel="manifest" href="/site.webmanifest" />
<link rel="alternate" type="text/plain" href="/llms.txt" title="LLM-readable summary" />
<meta property="og:type" content="profile" />
<meta property="og:site_name" content="${esc(profile.name)}" />
<meta property="og:title" content="${esc(site.title)}" />
<meta property="og:description" content="${esc(site.description)}" />
<meta property="og:url" content="${U('/')}" />
<meta property="og:image" content="${U(site.ogImage)}" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
<meta property="og:image:alt" content="${esc(profile.name)} portfolio: full stack web developer in Kolkata, India" />
<meta property="og:locale" content="${site.locale}" />
<meta property="profile:first_name" content="${esc(profile.name.split(' ')[0])}" />
<meta property="profile:last_name" content="${esc(profile.name.split(' ').slice(1).join(' '))}" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="${esc(site.title)}" />
<meta name="twitter:description" content="${esc(site.description)}" />
<meta name="twitter:image" content="${U(site.ogImage)}" />
<meta name="geo.region" content="IN-WB" />
<meta name="geo.placename" content="${esc(city)}" />
${jsonLd()}`
}

// Crawlable, semantic HTML of everything React renders. React replaces it on load.
// Visible to search engines, AI crawlers, no-JS users and as a pre-React first paint.
function staticBody() {
  const li = a => a.map(x => `<li>${esc(x)}</li>`).join('')
  return `<div id="seo-static">
<header><h1>${esc(profile.name)}: Full Stack Web Developer in ${esc(city)}, ${esc(country)}</h1><p>${esc(profile.intro)}</p>
<nav aria-label="Primary"><a href="#about">About</a> <a href="#skills">Skills</a> <a href="#work">Projects</a> <a href="#edu">Education</a> <a href="#contact">Contact</a></nav></header>
<main>
<section id="about"><h2>About ${esc(profile.name)}</h2>${profile.about.map(p => `<p>${esc(p)}</p>`).join('')}<p>Strengths: ${esc(profile.softSkills.join(', '))}.</p></section>
<section id="skills"><h2>Skills and technologies</h2>${skillGroups.map(g => `<h3>${esc(g.title)}</h3><ul>${li(g.items)}</ul>`).join('')}</section>
<section id="work"><h2>Selected projects</h2>${projects.map(p => `<article><h3>${esc(p.title)}</h3><p><em>${esc(p.stack)}</em></p><p>${esc(p.summary)}</p><ul>${li(p.highlights)}</ul><a href="${esc(p.href)}" rel="noopener noreferrer">${p.github ? 'View on GitHub' : 'Visit live site'}: ${esc(p.title)}</a></article>`).join('')}</section>
<section id="edu"><h2>Education and certificates</h2>${education.map(e => `<h3>${esc(e.school)}</h3><p>${esc(e.degree)}, ${esc(e.period)}, ${esc(e.place)}</p>`).join('')}<ul>${certificates.map(c => `<li>${esc(c.title)}${c.issuer ? ' · ' + esc(c.issuer) : ''}</li>`).join('')}</ul></section>
<section id="faq"><h2>Frequently asked questions</h2>${faq.map(f => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`).join('')}</section>
<section id="contact"><h2>Contact ${esc(profile.name)}</h2><p><a href="mailto:${esc(profile.email)}">${esc(profile.email)}</a> ${profile.links.map(l => `<a href="${esc(l.href)}" rel="me noopener noreferrer">${esc(l.label)}</a>`).join(' ')}</p></section>
</main></div>`
}

const robots = () => `# Welcome, search engines and AI crawlers.
User-agent: *
Allow: /

# AI search / answer engines and assistants (GEO / AEO)
User-agent: GPTBot
Allow: /
User-agent: OAI-SearchBot
Allow: /
User-agent: ChatGPT-User
Allow: /
User-agent: ClaudeBot
Allow: /
User-agent: Claude-SearchBot
Allow: /
User-agent: Claude-User
Allow: /
User-agent: PerplexityBot
Allow: /
User-agent: Perplexity-User
Allow: /
User-agent: Google-Extended
Allow: /
User-agent: Applebot-Extended
Allow: /
User-agent: Bingbot
Allow: /

Sitemap: ${U('/sitemap.xml')}
`

const sitemap = () => `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
  <url><loc>${U('/')}</loc><lastmod>${new Date().toISOString().slice(0, 10)}</lastmod><changefreq>monthly</changefreq><priority>1.0</priority>
    <image:image><image:loc>${U('/profile.webp')}</image:loc><image:title>${esc(profile.name)}</image:title></image:image></url>
</urlset>
`

const llms = () => `# ${profile.name}

> ${site.description}

${profile.name} is a full stack web developer based in ${profile.location}. ${profile.intro}

## Contact
- Website: ${U('/')}
- Email: ${profile.email}
${profile.links.map(l => `- ${l.label}: ${l.href}`).join('\n')}

## About
${profile.about.map(p => p).join('\n\n')}

## Skills
${skillGroups.map(g => `- ${g.title}: ${g.items.join(', ')}`).join('\n')}

## Projects
${projects.map(p => `### ${p.title}\n${p.stack}. ${p.summary}\n${p.highlights.map(h => `- ${h}`).join('\n')}\nLink: ${p.href}`).join('\n\n')}

## Education
${education.map(e => `- ${e.degree}, ${e.school}, ${e.place} (${e.period})`).join('\n')}

## Certificates
${certificates.map(c => `- ${c.title}${c.issuer ? ' (' + c.issuer + ')' : ''}`).join('\n')}

## FAQ
${faq.map(f => `**${f.q}**\n${f.a}`).join('\n\n')}
`

const manifest = () => JSON.stringify({
  name: `${profile.name} | Full Stack Developer`, short_name: profile.name, description: site.description,
  start_url: '/', display: 'standalone', background_color: '#070816', theme_color: site.themeColor,
  icons: [{ src: '/favicon.png', sizes: '64x64', type: 'image/png' }, { src: '/logo.png', sizes: '256x256', type: 'image/png' }, { src: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
}, null, 2)

export function seoPlugin() {
  return {
    name: 'seo-prerender',
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        return html
          .replace(/<title>[\s\S]*?<\/title>\s*<meta name="description"[^>]*>/, '<!--HEAD-->')
          .replace('<!--HEAD-->', head())
          .replace('<div id="root"></div>', `<div id="root">${staticBody()}</div>`)
      },
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: robots() })
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemap() })
      this.emitFile({ type: 'asset', fileName: 'llms.txt', source: llms() })
      this.emitFile({ type: 'asset', fileName: 'site.webmanifest', source: manifest() })
    },
    configureServer(server) {
      const files = { '/robots.txt': [robots, 'text/plain'], '/sitemap.xml': [sitemap, 'application/xml'], '/llms.txt': [llms, 'text/plain; charset=utf-8'], '/site.webmanifest': [manifest, 'application/manifest+json'] }
      server.middlewares.use((req, res, next) => {
        const f = files[req.url?.split('?')[0]]
        if (!f) return next()
        res.setHeader('Content-Type', f[1]); res.end(f[0]())
      })
    },
  }
}

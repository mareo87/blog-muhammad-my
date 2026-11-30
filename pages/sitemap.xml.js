import { getPosts } from '../utils/mdx-utils';

export default function Sitemap() {
    // getServerSideProps will handle the sitemap generation
    return null;
}

function escapeXml(value) {
    return String(value).replace(/[&<>"']/g, (ch) => {
        switch (ch) {
            case '&':
                return '&amp;';
            case '<':
                return '&lt;';
            case '>':
                return '&gt;';
            case '"':
                return '&quot;';
            case "'":
                return '&apos;';
            default:
                return ch;
        }
    });
}

export async function getServerSideProps({ res }) {
    const posts = await getPosts();
    const baseUrl = 'https://muhammad.my';
    const generatedAt = escapeXml(new Date().toISOString());

    const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${escapeXml(baseUrl)}</loc>
    <lastmod>${generatedAt}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
  ${posts
            .map((post) => {
                const slug = post.filePath.replace(/\.mdx?$/, '');
                const parsedDate = new Date(post.data?.date);
                const lastMod = Number.isNaN(parsedDate.getTime())
                    ? generatedAt
                    : escapeXml(parsedDate.toISOString());
                const loc = escapeXml(`${baseUrl}/posts/${encodeURIComponent(slug)}`);

                return `
  <url>
    <loc>${loc}</loc>
    <lastmod>${lastMod}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
  </url>`;
            })
            .join('')}
</urlset>`;

    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.write(sitemap);
    res.end();

    return {
        props: {},
    };
}

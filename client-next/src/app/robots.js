// robots.txt generation for SEO
// Tells search engines which pages to crawl

export default function robots() {
    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://sagawalk.com';

    return {
        rules: [
            {
                userAgent: '*',
                allow: '/',
                disallow: ['/appbuilder', '/history', '/api/'],
            },
        ],
        sitemap: `${baseUrl}/sitemap.xml`,
    };
}

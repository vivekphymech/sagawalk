// Dynamic sitemap generation for SEO
// Next.js will automatically serve this at /sitemap.xml

export default function sitemap() {
    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://sagawalk.com';

    return [
        {
            url: baseUrl,
            lastModified: new Date(),
            changeFrequency: 'weekly',
            priority: 1.0,
        },
        {
            url: `${baseUrl}/login`,
            lastModified: new Date(),
            changeFrequency: 'monthly',
            priority: 0.8,
        },
        // Note: /appbuilder and /history are behind auth, 
        // so we don't include them in the public sitemap
    ];
}

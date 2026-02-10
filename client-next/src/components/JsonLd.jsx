// JSON-LD Structured Data for rich search results
// This helps Google understand SagaWalk as a software product

export default function JsonLd() {
    const structuredData = {
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        name: 'SagaWalk',
        applicationCategory: 'DeveloperApplication',
        operatingSystem: 'Web, iOS, Android',
        description: 'AI-powered mobile app builder that transforms natural language descriptions into fully functional mobile applications.',
        offers: {
            '@type': 'Offer',
            price: '0',
            priceCurrency: 'USD',
            description: 'Free tier available',
        },
        aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: '4.8',
            ratingCount: '150',
        },
        featureList: [
            'AI-powered app generation',
            'Natural language to code',
            'Real-time preview',
            'No coding required',
            'Export to React Native',
        ],
        author: {
            '@type': 'Organization',
            name: 'SagaWalk',
        },
    };

    return (
        <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
    );
}

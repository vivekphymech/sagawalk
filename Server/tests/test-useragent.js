const axios = require('axios');

async function testUserAgents() {
    const fontName = 'Archivo Black';
    const formattedName = fontName.replace(/\s+/g, '+');
    const url = `https://fonts.googleapis.com/css2?family=${formattedName}:wght@400;700;800`;

    const userAgents = [
        {
            name: 'MSIE 8.0',
            ua: 'Mozilla/4.0 (compatible; MSIE 8.0; Windows NT 6.0; Trident/4.0)'
        },
        {
            name: 'MSIE 6.0',
            ua: 'Mozilla/4.0 (compatible; MSIE 6.0; Windows NT 5.1)'
        },
        {
            name: 'Android 2.2',
            ua: 'Mozilla/5.0 (Linux; U; Android 2.2; en-gb; Nexus One Build/FRF91) AppleWebKit/533.1 (KHTML, like Gecko) Version/4.0 Mobile Safari/533.1'
        },
        {
            name: 'Firefox 31.0 (Win)',
            ua: 'Mozilla/5.0 (Windows NT 6.1; WOW64; rv:31.0) Gecko/20100101 Firefox/31.0'
        }
    ];

    for (const item of userAgents) {
        try {
            console.log(`Testing ${item.name}...`);
            const response = await axios.get(url, {
                headers: {
                    'User-Agent': item.ua
                },
                timeout: 3000
            });
            const css = response.data;
            const match = css.match(/url\((https:\/\/fonts\.gstatic\.com\/[^)]+)\)/);
            if (match) {
                console.log(`  URL: ${match[1]}`);
            } else {
                console.log(`  No URL matched!`);
            }
        } catch (err) {
            console.error(`  Error:`, err.message);
        }
    }
}

testUserAgents();

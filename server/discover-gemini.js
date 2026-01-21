const dotenv = require('dotenv');
dotenv.config();

const discover = async () => {
    const apiKey = (process.env.GEMINI_API_KEY || '').trim();
    if (!apiKey) {
        console.error('No API Key found');
        return;
    }

    const versions = ['v1', 'v1beta'];
    const models = [
        'gemini-1.5-flash',
        'gemini-1.5-pro',
        'gemini-1.0-pro',
        'gemini-pro',
        'gemini-1.5-flash-latest',
        'gemini-1.5-pro-latest'
    ];

    console.log('--- GEMINI DISCOVERY START ---');
    console.log(`Key starts with: ${apiKey.substring(0, 4)}`);

    for (const v of versions) {
        for (const m of models) {
            const url = `https://generativelanguage.googleapis.com/${v}/models/${m}:generateContent?key=${apiKey}`;
            try {
                const response = await fetch(url, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        contents: [{ parts: [{ text: "hi" }] }]
                    })
                });

                const status = response.status;
                if (status === 200) {
                    console.log(`✅ MATCH: Version: ${v}, Model: ${m}`);
                    const data = await response.json();
                    console.log('Sample output:', JSON.stringify(data).substring(0, 50));
                    return; // Stop if we find one
                } else if (status === 403) {
                    console.log(`❌ ${v}/${m}: 403 Forbidden (Check API permissions)`);
                } else if (status === 404) {
                    // console.log(`❌ ${v}/${m}: 404 Not Found`);
                } else {
                    console.log(`❌ ${v}/${m}: ${status}`);
                }
            } catch (e) {
                console.log(`❌ ${v}/${m}: Fetch error - ${e.message}`);
            }
        }
    }
    console.log('--- DISCOVERY FINISHED - NO MATCH FOUND ---');
};

discover();

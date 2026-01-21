const dotenv = require('dotenv');
dotenv.config();

const testRest = async () => {
    const apiKey = process.env.GEMINI_API_KEY;
    const models = ['gemini-1.5-flash', 'gemini-1.5-pro', 'gemini-1.0-pro', 'gemini-pro'];

    console.log('--- RAW REST API TEST ---');

    for (const model of models) {
        console.log(`\nTesting ${model}...`);
        try {
            const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
            const response = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    contents: [{ parts: [{ text: "hi" }] }]
                })
            });

            const data = await response.json();
            if (response.ok) {
                console.log(`✅ ${model} WORKS!`);
                console.log('Response:', JSON.stringify(data).substring(0, 100));
            } else {
                console.log(`❌ ${model} FAILED: ${response.status} ${response.statusText}`);
                console.log('Error Data:', JSON.stringify(data));
            }
        } catch (e) {
            console.log(`❌ ${model} EXCEPTION: ${e.message}`);
        }
    }
    console.log('\n--- TEST COMPLETE ---');
};

testRest();

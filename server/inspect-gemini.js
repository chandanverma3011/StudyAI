const dotenv = require('dotenv');
dotenv.config();

const inspect = async () => {
    const apiKey = (process.env.GEMINI_API_KEY || '').trim();
    if (!apiKey) {
        console.error('No API Key found');
        return;
    }

    console.log('--- GEMINI INSPECTION START ---');

    // 1. Try to list models (this confirms if the key is valid for Gemini)
    const listUrl = `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`;
    console.log('\n--- 1. Listing Models ---');
    try {
        const response = await fetch(listUrl);
        const status = response.status;
        const text = await response.text();
        console.log(`Status: ${status}`);
        console.log(`Body: ${text.substring(0, 500)}`);
    } catch (e) {
        console.log(`Error: ${e.message}`);
    }

    // 2. Try a single generateContent call with a very generic model
    const testUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
    console.log('\n--- 2. Single Flash Call ---');
    try {
        const response = await fetch(testUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{ parts: [{ text: "hi" }] }]
            })
        });
        const status = response.status;
        const text = await response.text();
        console.log(`Status: ${status}`);
        console.log(`Body: ${text.substring(0, 500)}`);
    } catch (e) {
        console.log(`Error: ${e.message}`);
    }

    console.log('\n--- INSPECTION END ---');
};

inspect();

const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

const diagnose = async () => {
    console.log('--- GEMINI DIAGNOSTIC START ---');
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
        console.error('CRITICAL: GEMINI_API_KEY is missing from .env');
        return;
    }
    console.log('API Key detected (starts with AIza)');

    const modelsToTry = [
        'gemini-1.5-flash',
        'gemini-1.5-flash-latest',
        'gemini-1.5-pro',
        'gemini-1.0-pro',
        'gemini-pro'
    ];

    const genAI = new GoogleGenerativeAI(apiKey);

    for (const modelName of modelsToTry) {
        console.log(`\nTesting model: ${modelName}...`);
        try {
            // Using a very short timeout if possible, but the SDK doesn't support it directly easily
            const model = genAI.getGenerativeModel({ model: modelName });

            // Try with a simple prompt
            const result = await model.generateContent({
                contents: [{ role: 'user', parts: [{ text: 'Respond with "OK"' }] }],
                generationConfig: { maxOutputTokens: 5 }
            });
            const response = await result.response;
            console.log(`✅ ${modelName}: SUCCESS - Response: "${response.text().trim()}"`);

            // If one works, we can stop or keep checking
        } catch (error) {
            console.error(`❌ ${modelName}: FAILED`);
            console.error(`   Error Message: ${error.message}`);
            if (error.message.includes('404')) {
                console.log(`   Tip: The model name "${modelName}" might be incorrect or unavailable for this key/region.`);
            } else if (error.message.includes('403')) {
                console.log(`   Tip: API Key might be invalid or Generative AI API is not enabled in Google Cloud Console.`);
            } else if (error.message.includes('fetch failed')) {
                console.log(`   Tip: This usually indicates a DNS or INTERNET connection issue.`);
            }
        }
    }
    console.log('\n--- DIAGNOSTIC COMPLETE ---');
};

diagnose();

const dotenv = require('dotenv');
dotenv.config();

const findModels = async () => {
    const apiKey = (process.env.GEMINI_API_KEY || '').trim();
    const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`;

    try {
        const response = await fetch(url);
        if (!response.ok) {
            console.log(`Error: ${response.status} ${await response.text()}`);
            return;
        }

        const data = await response.json();
        if (!data.models) {
            console.log('No models found in response');
            return;
        }

        const chatModels = data.models
            .filter(m => m.supportedGenerationMethods.includes('generateContent'))
            .map(m => m.name.replace('models/', ''));

        console.log('WORKING_MODELS_START');
        console.log(JSON.stringify(chatModels));
        console.log('WORKING_MODELS_END');
    } catch (e) {
        console.log(`Fatal Error: ${e.message}`);
    }
};

findModels();

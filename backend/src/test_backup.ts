
import OpenAI from 'openai';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// Load .env
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../.env') });

console.log('Testing Gemini API...');
console.log('Key:', process.env.GEMINI_API_KEY ? 'Found' : 'Missing');
console.log('Model:', process.env.GEMINI_MODEL);

import axios from 'axios';

// ... (imports)

async function test() {
    try {
        const apiKey = process.env.GEMINI_API_KEY;
        // Try with confirmed model
        const model = 'gemini-2.5-flash';
        // Note: url includes 'models/' already in my code below? 
        // No, I will try to hit the URL with the exact model name.

        // Correct URL pattern for REST: models/{model}:generateContent
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

        console.log(`Testing ${model}...`);

        const response = await axios.post(url, {
            contents: [{ parts: [{ text: "Hello" }] }]
        });

        console.log('Success:', response.data.candidates[0].content.parts[0].text);
    } catch (error) {
        if (axios.isAxiosError(error)) {
            console.error('Axios Error:', error.response?.data);
        } else {
            console.error('Error:', error);
        }
    }
}

test();

// LLM API Wrapper Service
import OpenAI from 'openai';
import axios from 'axios';
import { config } from '../utils/config.js';
import { logger } from '../utils/logger.js';

export class LLMService {
    private groqClient: OpenAI;
    private groqModel: string;
    private geminiModel: string;

    constructor() {
        // Primary: Groq (OpenAI-compatible, fast & high limits)
        this.groqClient = new OpenAI({
            apiKey: config.GROQ_API_KEY,
            baseURL: 'https://api.groq.com/openai/v1',
        });
        this.groqModel = config.GROQ_MODEL;

        // Backup: Gemini (per-agent keys)
        this.geminiModel = config.GEMINI_MODEL;
    }

    /**
     * Execute LLM call with fallback strategy
     */
    private async executeWithFallback<T>(
        primaryOperation: () => Promise<T>,
        backupOperation: () => Promise<T>
    ): Promise<T> {
        try {
            // Try Primary
            return await primaryOperation();
        } catch (error: any) {
            // Check if error is quota related or server error
            const isQuotaError = error?.status === 429 || error?.code === 'insufficient_quota';

            logger.warn('Primary LLM provider failed, switching to backup', {
                error: error.message,
                isQuotaError
            });

            try {
                // Try Backup
                return await backupOperation();
            } catch (backupError: any) {
                logger.error('Backup LLM provider also failed', {
                    backupError: backupError.message || backupError
                });
                throw backupError; // Throw the backup error if both fail
            }
        }
    }

    /**
     * Call Gemini API (Primary)
     */
    private async callGemini(prompt: string, temperature: number, jsonMode: boolean, apiKey: string): Promise<string> {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${this.geminiModel}:generateContent?key=${apiKey}`;

        const payload = {
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
                temperature: temperature,
                // JSON structure enforcement is limited in Gemini Flash without schema, 
                // but we can ask for JSON in prompt.
                // gemini-1.5-pro supports responseMimeType: "application/json"
                response_mime_type: jsonMode ? "application/json" : "text/plain"
            }
        };

        let lastError;
        const maxRetries = 5; // Increased from 3 to 5
        const baseDelay = 2000; // Increased base delay to 2s

        for (let i = 0; i < maxRetries; i++) {
            try {
                const response = await axios.post(url, payload);
                const text = response.data.candidates?.[0]?.content?.parts?.[0]?.text;

                if (!text) {
                    throw new Error('No response content from Gemini');
                }
                return text;
            } catch (error: any) {
                lastError = error;
                // Check for rate limit (429) or Service Unavailable (503)
                if (error.response?.status === 429 || error.response?.status === 503) {
                    // Exponential backoff with jitter: base * 2^i + random(0-1000ms)
                    const jitter = Math.floor(Math.random() * 1000);
                    const delay = (baseDelay * Math.pow(2, i)) + jitter;

                    logger.warn(`Gemini rate limit 429. Retrying in ${delay}ms... (Attempt ${i + 1}/${maxRetries})`);
                    await new Promise(resolve => setTimeout(resolve, delay));
                    continue;
                }
                throw error; // Throw other errors immediately
            }
        }

        throw lastError;
    }

    /**
     * Call LLM with structured JSON output
     */
    async generateStructuredResponse<T>(
        systemPrompt: string,
        userPrompt: string,
        jsonSchema?: any,
        temperature: number = 0.3,
        apiKey?: string
    ): Promise<T> {
        return this.executeWithFallback(
            // Primary: Groq
            async () => {
                const messages: OpenAI.Chat.ChatCompletionMessageParam[] = [
                    { role: 'system', content: systemPrompt },
                    { role: 'user', content: userPrompt },
                ];

                const response = await this.groqClient.chat.completions.create({
                    model: this.groqModel,
                    messages,
                    temperature,
                    max_tokens: 2000,
                    response_format: { type: 'json_object' },
                });

                const content = response.choices[0]?.message?.content;
                if (!content) throw new Error('No response from Groq');

                return JSON.parse(content) as T;
            },
            // Backup: Gemini
            async () => {
                const fullPrompt = `${systemPrompt}\n\nIMPORTANT: Respond with valid JSON only.\n\n${userPrompt}`;
                const geminiKey = apiKey || config.GEMINI_API_KEY_DHANVANTARI;
                const text = await this.callGemini(fullPrompt, temperature, true, geminiKey);

                const cleanText = text.replace(/```json/g, '').replace(/```/g, '').trim();
                return JSON.parse(cleanText) as T;
            }
        );
    }

    /**
     * Generate text response (non-structured)
     */
    async generateTextResponse(
        systemPrompt: string,
        userPrompt: string,
        temperature: number = 0.7,
        apiKey?: string
    ): Promise<string> {
        return this.executeWithFallback(
            // Primary: Groq
            async () => {
                const messages: OpenAI.Chat.ChatCompletionMessageParam[] = [
                    { role: 'system', content: systemPrompt },
                    { role: 'user', content: userPrompt },
                ];

                const response = await this.groqClient.chat.completions.create({
                    model: this.groqModel,
                    messages,
                    temperature,
                    max_tokens: 1000,
                });

                const content = response.choices[0]?.message?.content;
                if (!content) throw new Error('No response from Groq');
                return content;
            },
            // Backup: Gemini
            async () => {
                const fullPrompt = `${systemPrompt}\n\n${userPrompt}`;
                const geminiKey = apiKey || config.GEMINI_API_KEY_DHANVANTARI;
                return await this.callGemini(fullPrompt, temperature, false, geminiKey);
            }
        );
    }
}

export const llmService = new LLMService();

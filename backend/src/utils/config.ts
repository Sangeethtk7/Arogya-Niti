// Configuration Management
import dotenv from 'dotenv';

dotenv.config();

export const config = {
    NODE_ENV: process.env.NODE_ENV || 'development',
    PORT: parseInt(process.env.PORT || '4000', 10),

    // Database
    DATABASE_URL: process.env.DATABASE_URL || 'postgresql://localhost:5432/medicouncil',

    // OpenAI
    OPENAI_API_KEY: process.env.OPENAI_API_KEY || '',
    OPENAI_MODEL: process.env.OPENAI_MODEL || 'gpt-4-turbo-preview',

    // Groq (Primary)
    GROQ_API_KEY: process.env.GROQ_API_KEY || '',
    GROQ_MODEL: process.env.GROQ_MODEL || 'llama-3.3-70b-versatile',

    // Gemini (Per-Agent)
    GEMINI_API_KEY_DHANVANTARI: process.env.GEMINI_API_KEY_DHANVANTARI || '',
    GEMINI_API_KEY_VISHWAMITRA: process.env.GEMINI_API_KEY_VISHWAMITRA || '',
    GEMINI_API_KEY_CHANAKYA: process.env.GEMINI_API_KEY_CHANAKYA || '',
    GEMINI_API_KEY_BHISHMA: process.env.GEMINI_API_KEY_BHISHMA || '',
    GEMINI_MODEL: process.env.GEMINI_MODEL || 'gemini-2.0-flash-exp',

    // Tools
    TAVILY_API_KEY: process.env.TAVILY_API_KEY || '',

    // ML Service
    ML_SERVICE_URL: process.env.ML_SERVICE_URL || 'http://localhost:5001',

    // CORS
    CORS_ORIGIN: process.env.CORS_ORIGIN || 'http://localhost:3000',

    // Logging
    LOG_LEVEL: process.env.LOG_LEVEL || 'info',
};

// Validation
if (!config.OPENAI_API_KEY && config.NODE_ENV === 'production') {
    console.warn('WARNING: OPENAI_API_KEY not set. Using mock mode.');
}

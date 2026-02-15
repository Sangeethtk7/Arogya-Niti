// Rate Limiter Utility
// Prevents overwhelming API rate limits by adding delays between calls

export class RateLimiter {
    private lastCallTime: number = 0;
    private minDelayMs: number;

    constructor(minDelayMs: number = 1000) {
        this.minDelayMs = minDelayMs;
    }

    /**
     * Execute a function with rate limiting
     * Ensures minimum delay between consecutive calls
     */
    async execute<T>(fn: () => Promise<T>): Promise<T> {
        const now = Date.now();
        const timeSinceLastCall = now - this.lastCallTime;

        if (timeSinceLastCall < this.minDelayMs) {
            const delayNeeded = this.minDelayMs - timeSinceLastCall;
            await this.sleep(delayNeeded);
        }

        this.lastCallTime = Date.now();
        return await fn();
    }

    private sleep(ms: number): Promise<void> {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

/**
 * Execute an array of async functions sequentially with delays
 * Supports heterogeneous return types using tuple inference
 */
export async function executeSequentially<T extends readonly (() => Promise<any>)[]>(
    functions: [...T],
    delayMs: number = 1000
): Promise<{ [K in keyof T]: Awaited<ReturnType<T[K]>> }> {
    const results: any[] = [];

    for (let i = 0; i < functions.length; i++) {
        if (i > 0) {
            await new Promise(resolve => setTimeout(resolve, delayMs));
        }
        const result = await functions[i]();
        results.push(result);
    }

    return results as any;
}

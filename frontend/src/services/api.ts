// API Service for Backend Communication
import type { CaseInput } from '../types';

const API_BASE_URL = 'http://localhost:4000/api';

export class ApiService {
    /**
     * Check backend health status
     */
    async checkHealth(): Promise<{ status: string; timestamp: string }> {
        const response = await fetch(`${API_BASE_URL}/health`);
        if (!response.ok) {
            throw new Error('Backend health check failed');
        }
        return response.json();
    }

    /**
     * Submit a new medical case for deliberation
     */
    async submitCase(input: CaseInput): Promise<{ case_id: number; status: string }> {
        const response = await fetch(`${API_BASE_URL}/cases/submit`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(input),
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'Failed to submit case');
        }

        return response.json();
    }

    /**
     * Get case status and details
     */
    async getCaseStatus(caseId: number): Promise<any> {
        const response = await fetch(`${API_BASE_URL}/cases/${caseId}/status`);
        if (!response.ok) {
            throw new Error('Failed to fetch case status');
        }
        return response.json();
    }

    /**
     * Get full debate history for a case
     */
    async getDebateHistory(caseId: number): Promise<any> {
        const response = await fetch(`${API_BASE_URL}/cases/${caseId}/debate`);
        if (!response.ok) {
            throw new Error('Failed to fetch debate history');
        }
        return response.json();
    }

    /**
     * Run a demo case (1, 2, or 3)
     */
    async runDemoCase(demoNumber: 1 | 2 | 3): Promise<{ case_id: number; status: string }> {
        const response = await fetch(`${API_BASE_URL}/cases/demo/${demoNumber}`, {
            method: 'POST',
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'Failed to run demo case');
        }

        return response.json();
    }
}

export const apiService = new ApiService();

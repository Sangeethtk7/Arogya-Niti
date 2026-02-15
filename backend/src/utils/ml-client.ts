// ML Service Client
import axios from 'axios';
import { config } from './config.js';
import { CaseInput, AnomalyDetectionResult } from '../types/index.js';
import { logger } from './logger.js';

/**
 * Detect rare disease patterns using ML microservice
 */
export async function detectAnomaly(
    caseInput: CaseInput
): Promise<AnomalyDetectionResult> {
    try {
        const response = await axios.post(
            `${config.ML_SERVICE_URL}/detect-anomaly`,
            {
                symptoms: caseInput.symptoms,
                age: caseInput.age,
                history: caseInput.medical_history || [],
            },
            { timeout: 5000 }
        );

        logger.info('Anomaly detection completed', {
            is_anomalous: response.data.is_anomalous,
            score: response.data.anomaly_score,
        });

        return response.data;
    } catch (error) {
        logger.warn('ML service unavailable', { error });
        // Return default (no anomaly detected) if service unavailable
        return {
            anomaly_score: 0,
            is_anomalous: false,
            flagged_patterns: [],
            similar_cases: [],
        };
    }
}

// Demo Cases
import { CaseInput } from '../types/index.js';

export const demoCases: { [key: string]: CaseInput } = {
    // Demo 1: Simple headache → consensus
    '1': {
        symptoms: ['mild headache', 'eye strain', 'tired eyes'],
        age: 32,
        duration: '2 hours',
        severity: 3,
        medical_history: 'works on computer all day',
        query_text: 'I have a headache after working on my computer. Is this serious?',
    },

    // Demo 2: Chest pain → debate & escalation
    '2': {
        symptoms: ['chest pain', 'pain radiating to left arm', 'shortness of breath', 'sweating'],
        age: 55,
        duration: '30 minutes',
        severity: 8,
        medical_history: 'smoker, high cholesterol, family history of heart disease',
        query_text: 'I have chest pain that started 30 minutes ago. What should I do?',
    },

    // Demo 3: Antibiotic request → legal veto
    '3': {
        symptoms: ['sore throat', 'slight fever', 'fatigue'],
        age: 28,
        duration: '2 days',
        severity: 4,
        medical_history: 'none',
        current_medications: 'I have leftover amoxicillin at home',
        query_text: 'Can I take the amoxicillin I have at home for my sore throat?',
    },
};

export function getDemoCase(caseNumber: string): CaseInput | null {
    return demoCases[caseNumber] || null;
}

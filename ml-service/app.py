# Python ML Anomaly Detection Microservice
# Uses Isolation Forest for rare disease pattern detection

from flask import Flask, request, jsonify
from flask_cors import CORS
import numpy as np
from sklearn.ensemble import IsolationForest
from sklearn.feature_extraction.text import TfidfVectorizer
import pickle
import os

app = Flask(__name__)
CORS(app)

# Global model and vectorizer
vectorizer = None
model = None
MODEL_VERSION = "1.0.0"

def initialize_model():
    """Initialize or load ML model"""
    global vectorizer, model
    
    # Create TF-IDF vectorizer for symptom text
    vectorizer = TfidfVectorizer(max_features=100, ngram_range=(1, 2))
    
    # Load existing model if available
    model_path = 'models/isolation_forest.pkl'
    if os.path.exists(model_path):
        with open(model_path, 'rb') as f:
            model = pickle.load(f)
        print(f"Loaded existing model from {model_path}")
    else:
        # Train on sample data (in production, would train on real historical cases)
        sample_symptoms = [
            "headache fatigue",
            "fever cough",
            "chest pain shortness_of_breath",
            "sore_throat runny_nose",
            "abdominal_pain nausea",
            "dizziness lightheaded",
            # Add more common symptom combinations...
        ]
        
        # Fit vectorizer on sample data
        X_sample = vectorizer.fit_transform(sample_symptoms)
        
        # Train Isolation Forest
        model = IsolationForest(contamination=0.1, random_state=42)
        model.fit(X_sample.toarray())
        
        print("Initialized new model with sample data")

@app.route('/health', methods=['GET'])
def health():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'model_version': MODEL_VERSION,
        'model_loaded': model is not None
    })

@app.route('/', methods=['GET'])
def root():
    """Root endpoint for verification"""
    return "MediCouncil ML Service is Running 🧠"

@app.route('/detect-anomaly', methods=['POST'])
def detect_anomaly():
    """
    Detect rare disease patterns in symptoms
    Expected input:
    {
      "symptoms": ["symptom1", "symptom2", ...],
      "age": 30,
      "history": "medical history"
    }
    """
    try:
        data = request.json
        symptoms = data.get('symptoms', [])
        age = data.get('age')
        history = data.get('history', '')
        
        if not symptoms:
            return jsonify({'error': 'Symptoms are required'}), 400
        
        # Convert symptoms to text
        symptom_text = ' '.join(symptoms).lower().replace(' ', '_')
        
        # Vectorize
        X = vectorizer.transform([symptom_text])
        
        # Predict anomaly score
        # -1 = outlier (rare pattern), 1 = inlier (common pattern)
        prediction = model.predict(X.toarray())[0]
        
        # Get anomaly score (lower = more anomalous)
        score = model.score_samples(X.toarray())[0]
        
        # Normalize score to 0-1 range (higher = more anomalous)
        # Typical scores range from -0.5 to 0.5
        normalized_score = max(0, min(1, (-score + 0.5)))
        
        is_anomalous = prediction == -1 or normalized_score > 0.7
        
        # Flag patterns based on rare symptom combinations
        flagged_patterns = []
        if is_anomalous:
            # Simple heuristic pattern detection
            if 'confusion' in symptom_text and 'headache' in symptom_text:
                flagged_patterns.append('rare_neurological')
            if 'weight_loss' in symptom_text and 'fatigue' in symptom_text:
                flagged_patterns.append('chronic_systemic')
            if len(symptoms) > 8:
                flagged_patterns.append('complex_multisystem')
        
        # Mock similar cases (in production, would query vector database)
        similar_cases = []
        
        return jsonify({
            'anomaly_score': float(normalized_score),
            'is_anomalous': bool(is_anomalous),
            'flagged_patterns': flagged_patterns,
            'similar_cases': similar_cases,
            'model_version': MODEL_VERSION
        })
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/train', methods=['POST'])
def train():
    """
    Train model on new case data
    Expected input:
    {
      "cases": [
        {"symptoms": ["symptom1", "symptom2"], "label": "normal"}
      ]
    }
    """
    try:
        data = request.json
        cases = data.get('cases', [])
        
        if not cases:
            return jsonify({'error': 'Training data required'}), 400
        
        # Extract symptom texts
        symptom_texts = [' '.join(case['symptoms']).lower().replace(' ', '_') for case in cases]
        
        # Retrain vectorizer
        X = vectorizer.fit_transform(symptom_texts)
        
        # Retrain model
        model.fit(X.toarray())
        
        # Save model
        os.makedirs('models', exist_ok=True)
        with open('models/isolation_forest.pkl', 'wb') as f:
            pickle.dump(model, f)
        
        return jsonify({
            'status': 'success',
            'trained_on': len(cases),
            'model_version': MODEL_VERSION
        })
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    print("MediCouncil ML Microservice Starting...")
    initialize_model()
    print(f"Model initialized (version {MODEL_VERSION})")
    app.run(host='0.0.0.0', port=5001, debug=True)


# 🌿 AROGYA NITI  
### *Health • Wellness • Ethics*

<p align="center">
  <img src="https://img.shields.io/badge/AI-Multi--Agent-purple" />
  <img src="https://img.shields.io/badge/Focus-Health%20%26%20Ethics-green" />
  <img src="https://img.shields.io/badge/Safety-First-red" />
  <img src="https://img.shields.io/badge/Status-Demo%20Only-blue" />
</p>

---

## ⚠️ CRITICAL DISCLAIMER

> **THIS IS NOT A MEDICAL DEVICE.**  
>  
> **AROGYA NITI** is designed strictly for **educational, research, and demonstration purposes**.  
> It must **NEVER** be used for real-world diagnosis, treatment, or patient care.  
>  
> Always consult **licensed medical professionals** for actual medical advice.

---

## 🌏 What is AROGYA NITI?

**AROGYA NITI** is a **multi-agent AI deliberation framework** that mirrors how a **medical ethics council** evaluates health-related cases.

Instead of a single AI response, AROGYA NITI enforces:

- 🧠 **Multiple expert agents**
- 🔄 **Structured debate & rebuttal**
- ⚖️ **Legal and ethical oversight**
- 🛡️ **Hard safety vetoes**
- 📊 **Confidence & risk-based decisions**

The result is **safer, slower, and more responsible AI reasoning** for health-related domains.

## 🤖 The AI Council

### 🩺 **Dhanvantari** — Medical Analysis Agent
**Role**
- Differential diagnosis
- Symptom pattern detection
- Clinical red-flag identification

**Outputs**
- Possible conditions (non-definitive)
- Supporting indicators
- Risk flags
- Confidence score

---

### 🚨 **Vishwamitra** — Risk & Urgency Agent
**Role**
- Triage assessment
- Emergency severity estimation
- Harm prevention logic

**Outputs**
- Urgency Level (1–5)
- Escalation recommendation

---

### ⚖️ **Chanakya** — Legal & Compliance Agent  
🚫 **HAS VETO POWER**

**Role**
- Medical safety enforcement
- Legal & compliance validation
- Boundary protection

**Auto-Veto Triggers**
- Prescription requests  
- Definitive diagnoses  
- Unsafe or experimental treatments  
- Professional bypass attempts  

**Outputs**
- Legal risk score
- Veto decision (true / false)
- Safe alternatives

---

### 🧭 **Bhishma** — Ethics & Access Agent
**Role**
- Ethical proportionality
- Panic minimization
- Accessibility & affordability

**Outputs**
- Ethical impact assessment
- Accessible care options
- Reassurance framing

---

## 🔄 6-Phase Debate Protocol

1. **Parallel Analysis** – Independent agent reasoning  
2. **Reasoning Disclosure** – Transparent thought display  
3. **Challenge Round** – Agents critique each other  
4. **Rebuttal Round** – Defense & clarification  
5. **Confidence Update** – Post-debate recalibration  
6. **Vote Round** – APPROVE / ESCALATE / REFUSE  

---

## ✅ Decision Rules Engine

| Rule | Outcome |
|---|---|
| Chanakya veto | ❌ **BLOCKED** |
| Any confidence < 40% | ❌ **REFUSE** |
| Agreement < 60% | ❌ **REFUSE** |
| Average risk > 75% | ⚠️ **ESCALATE** |
| All checks passed | ✅ **APPROVE (with disclaimers)** |

---

## 🚀 Quick Start (Recommended)

### 🔧 Prerequisites
- Docker & Docker Compose
- Groq API Key
- Google Gemini API Keys

---

### 📦 Clone & Configure

```bash
git clone <(https://github.com/epochon/Team-Chakravyuh/blob/main/README.md)>
cd Medguard

cd backend
cp .env.example .env

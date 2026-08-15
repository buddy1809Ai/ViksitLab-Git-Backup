# ViksitLab AI Module — Student Playground Integration Contract

**Owner**: AI / LLM Intelligence Layer  
**Target Integration**: Full-Stack Student Playground (Himesh)  
**Base URL**: `http://localhost:5000/api/ai`  

---

## 1. Integration Overview & Boundaries

The **ViksitLab AI Module** provides an experiment-aware, multilingual, voice-enabled intelligent tutoring system. All state persistence (MongoDB user records, activity history, quiz submission logs, and student dashboard timelines) is managed by the **Full-Stack / Student Playground** layer.

### System Architecture Flow

```
Student (Browser)
   │
   ├─► Simulation UI (Live parameters: Force, Mass, Acceleration)
   │      │
   │      ▼
   ├─► AIAssistant Component (<AIAssistant context={simulationContext} />)
   │      │
   │      ▼
   ├─► client/src/services/aiAPI.js (Attaches Authorization: Bearer <token>)
   │      │
   │      ▼
   ├─► Express Server (/api/ai/*) ──► authMiddleware (JWT Validation)
   │      │
   │      ▼
   ├─► server/services/aiService.js (Gemini 3.5 Flash + Exponential Retry + Fallback)
   │      │
   │      ▼
   └─► Activity Event Boundary ──► Himesh's Playground / MongoDB Persistence
```

---

## 2. Activity Event Boundary & Payload Contract

When the frontend triggers AI events, the returned response emits structured metadata that Himesh's Playground layer can directly intercept and persist into student activity models.

### Activity Types List

| Event Type | Description | Trigger Endpoint | Key Event Payload Metadata |
|---|---|---|---|
| `AI_CHAT` | Student asked an AI question | `POST /api/ai/chat` | `{ message, reply, language, voiceText, isFallback }` |
| `AI_HINT` | Socratic hint requested | `POST /api/ai/hint` | `{ hint, nudge, level, voiceText, isFallback }` |
| `AI_QUIZ_GENERATED` | AI quiz generated for student | `POST /api/ai/quiz` | `{ difficulty, questionCount, questions: [...] }` |
| `AI_ANSWER_EVALUATED` | Student submitted quiz answer | `POST /api/ai/evaluate` | `{ correct, score, feedback, conceptGap, hint }` |
| `AI_PERFORMANCE_ANALYSIS` | AI performance report generated | `POST /api/ai/performance` | `{ summary, strengths, weakTopics, trend, recommendations }` |
| `AI_REPORT_GENERATED` | AI lab report generated | `POST /api/ai/report` | `{ title, objective, calculations, conclusion }` |
| `VOICE_QUERY` | Voice microphone input converted to text | `POST /api/ai/chat` | `{ message, reply, voiceText, isVoiceQuestion: true }` |

---

## 3. Simulation Context Contract (`simulationContext`)

The `AIAssistant` component expects a `context` prop from `Simulation.jsx`:

```javascript
<AIAssistant context={simulationContext} />
```

### Context Schema Specification

```json
{
  "experiment": {
    "id": "newton",
    "title": "Newton's Second Law Interactive Lab",
    "subject": "Physics",
    "objective": "To verify F = ma",
    "theory": "Acceleration is directly proportional to net force and inversely proportional to mass.",
    "formula": "F = m * a",
    "currentStep": 1
  },
  "simulation": {
    "isRunning": true,
    "parameters": [
      { "name": "Applied Force", "value": 4.0, "unit": "N" },
      { "name": "Cart Mass", "value": 1.0, "unit": "kg" }
    ],
    "derived": {
      "acceleration": 4.0,
      "unit": "m/s²"
    },
    "observations": ["Applied Force is 4.0 N, Cart Mass is 1.0 kg."]
  },
  "student": {
    "name": "Guest Student",
    "level": "intermediate"
  }
}
```

---

## 4. Protected AI Endpoints API Reference

All requests must include `Authorization: Bearer <JWT_TOKEN>`.

### 1. `POST /api/ai/chat`
- **Body**: `{ "message": "What is acceleration?", "language": "en", "context": {...}, "history": [...] }`
- **Response**: `{ "success": true, "statusCode": 200, "data": { "type": "chat", "reply": "...", "voiceText": "...", "suggestedPrompts": [...], "language": "en" } }`

### 2. `POST /api/ai/hint`
- **Body**: `{ "level": 1, "language": "en", "context": {...} }`
- **Response**: `{ "success": true, "statusCode": 200, "data": { "type": "hint", "hint": "...", "nudge": "...", "level": 1, "voiceText": "..." } }`

### 3. `POST /api/ai/quiz`
- **Body**: `{ "difficulty": "medium", "questionCount": 2, "experiment": {...}, "language": "en" }`
- **Response**: `{ "success": true, "statusCode": 200, "data": { "type": "quiz", "questions": [...], "difficulty": "medium" } }`

### 4. `POST /api/ai/evaluate`
- **Body**: `{ "question": {...}, "studentAnswer": "...", "language": "en" }`
- **Response**: `{ "success": true, "statusCode": 200, "data": { "type": "evaluation", "correct": true, "score": 1, "feedback": "...", "conceptGap": null } }`

### 5. `POST /api/ai/performance`
- **Body**: `{ "studentPerformance": {...}, "student": {...}, "availableExperiments": [...], "language": "en" }`
- **Response**: `{ "success": true, "statusCode": 200, "data": { "type": "performance", "summary": "...", "strengths": [...], "weakTopics": [...], "recommendations": [...] } }`

### 6. `POST /api/ai/report`
- **Body**: `{ "experiment": {...}, "simulation": {...}, "student": {...}, "language": "en" }`
- **Response**: `{ "success": true, "statusCode": 200, "data": { "type": "report", "title": "...", "objective": "...", "calculations": [...], "conclusion": "..." } }`

---

## 5. Security & Fallback Resilience Summary

1. **API Key Isolation**: `GEMINI_API_KEY` remains strictly server-side in `server/.env`.
2. **Transient Error Handling**: `generateWithRetry` performs exponential backoff retries on `503 Service Unavailable` and `429 Too Many Requests`.
3. **Offline Fallback Engine**: If Gemini API or network connectivity is unavailable, all endpoints return valid structured responses (`isFallback: true`) with HTTP 200 status.

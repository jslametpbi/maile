# MAILE: Multi-Agent Intelligent Learning Environment

This package is a polished, interactive browser application for the MAILE multi-agent intelligent learning environment.

## Included and tested
- Responsive dashboard
- Learning Studio with 8 tasks
- Live word counter
- Adaptive hint interaction
- Four scaffolding levels
- Formative assessment
- Four assessment dimensions
- Revision loop
- Automatic next-task progression
- Dynamic English/SRL estimates
- Feedback uptake
- AI interaction counter
- Self-regulated-learning reflection
- Six-agent console
- Persistent learning history using browser localStorage
- Secure backend endpoint configuration
- Mobile-responsive layout

## GitHub Pages

Recommended repository name: `maile`  
Live URL: `https://jslametpbi.github.io/maile/`
Upload `index.html`, `styles.css`, and `app.js` to the root of a GitHub repository. Enable:
Settings → Pages → Deploy from branch → main → /(root).

## Real AI
The front end can call:
POST `<backend>/evaluate`

Payload:
```json
{
  "participant_id": "P001",
  "task": ["title", "instruction", "objective"],
  "answer": "learner response",
  "scaffold_level": 2,
  "interaction_count": 3
}
```

Return:
```json
{
  "score": 82,
  "feedback": "Specific formative feedback...",
  "uptake": 0.78,
  "dimensions": {
    "accuracy": 4,
    "relevance": 4,
    "specificity": 4,
    "pedagogical_quality": 5
  }
}
```

If the endpoint is unavailable, the app uses its local rule-based formative assessment so the interface remains functional.

## Security
Do not put a private model-provider API key in GitHub Pages. Use a secure backend for provider calls, authentication, database storage, logging, consent, rate limiting, and prompt/version management.

## Research deployment
Before collecting real participant data, implement ethics-approved consent, participant authentication/coding, database persistence, model/version logging, audit trails, privacy controls, and protocol locking. The browser localStorage state is for demonstration/prototyping, not secure research data storage.

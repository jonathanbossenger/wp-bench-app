---
id: WPBA-013
title: "Test connection and fetch provider model lists"
labels: [providers]
milestone: "M3 Providers"
depends_on: [WPBA-004, WPBA-012]
---
## Summary
Verify a provider works using the same LiteLLM routing wp-bench uses, and offer a model picker.

## Tasks
- [ ] Ship a small Python helper that runs a one-token LiteLLM completion in the managed venv.
- [ ] Map errors (auth, not found, rate limit, network) to clear messages.
- [ ] Fetch models: OpenAI/Anthropic/Gemini/OpenRouter `/models`, Ollama `/api/tags`; free-text fallback.

## Acceptance criteria
- Valid key shows success; bad key shows an auth error; model list populates for each provider.

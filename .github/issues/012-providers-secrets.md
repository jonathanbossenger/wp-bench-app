---
id: WPBA-012
title: "AI provider registry and keychain-backed secrets"
labels: [providers]
milestone: "M3 Providers"
depends_on: [WPBA-003]
---
## Summary
Let users connect their AI of choice. wp-bench routes via LiteLLM model strings and reads keys from env vars.

## Tasks
- [ ] Registry: OpenAI, Anthropic, Google Gemini, OpenRouter, Ollama (base URL), OpenAI-compatible (base URL + key; `openai/<model>` + `OPENAI_API_BASE`). Each with env var names and LiteLLM prefix.
- [ ] Store keys with Electron `safeStorage`; never write them to YAML, `.env` or logs.
- [ ] Build the child-process env from the selected providers.
- [ ] Providers page UI: add, edit, remove.

## Acceptance criteria
- Keys survive restart, are unreadable on disk without the OS keychain, and appear only in the child process env.

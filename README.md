# Promptious

Promptious is a local-first AI productivity extension that helps you reduce token usage, preserve context, improve prompt quality, protect sensitive data, and reuse project knowledge across multiple AI platforms.

---

## 🚀 Quick Start

For a complete step-by-step guide, see: [docs/GETTING_STARTED.md](docs/GETTING_STARTED.md)

### TL;DR
1. Install dependencies: `npm install`
2. Build packages: `npm run build --workspace=packages/shared && npm run build --workspace=packages/core && npm run build --workspace=packages/browser-extension && npm run compile --workspace=packages/vscode-extension`
3. Load browser extension in Chrome or Edge: `packages/browser-extension/dist`
4. Run VS Code extension by opening `packages/vscode-extension` in VS Code and pressing F5

---

## ✨ Features So Far
- **Prompt Optimizer**: Remove filler words and optimize prompts
- **Sensitive Data Scanner & Masker**: Detect and mask API keys, emails, etc.
- **Local Storage Manager**: User-owned, no cloud storage
- **Conversation Memory**: Save entire conversations with user and assistant messages
- **File Management**: Add files to create prompt patterns
- **Prompt Pattern Generator**: Generate comprehensive prompts from files and context
- **Monorepo structure** with shared/core/browser/vscode packages
- **Browser support**: Google Chrome and Microsoft Edge
- **VS Code extension**: Commands for optimizing and scanning

---

## 📚 Documentation
- [Product Requirements](docs/PRODUCT_REQUIREMENTS.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Roadmap](docs/ROADMAP.md)

---

## 📝 License
MIT

# ContextPilot Architecture

## 1. High-Level Architecture

```
┌───────────────────────────────────────────────────────────────────┐
│                         User Interfaces                           │
├───────────────────────────────────────────────────────────────────┤
│  ┌─────────────────────────────┐  ┌───────────────────────────┐  │
│  │    Browser Extension        │  │    VS Code Extension      │  │
│  │  (ChatGPT, Claude, etc.)    │  │   (Cursor, Windsurf, etc.)│  │
│  └─────────────────────────────┘  └───────────────────────────┘  │
└───────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌───────────────────────────────────────────────────────────────────┐
│                    Core Logic Layer                                │
├───────────────────────────────────────────────────────────────────┤
│  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐│
│  │  Prompt Optimizer│  │Context Compressor│  │  Sensitive Data  ││
│  └──────────────────┘  └──────────────────┘  │     Scanner      ││
│  ┌──────────────────┐  ┌──────────────────┐  └──────────────────┘│
│  │  Project Memory  │  │  Token Analytics │  ┌──────────────────┐│
│  │     System       │  │                  │  │  Humanizer       ││
│  └──────────────────┘  └──────────────────┘  └──────────────────┘│
│  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐│
│  │ Context Snapshots│  │Smart File Select │  │  Templates       ││
│  └──────────────────┘  └──────────────────┘  └──────────────────┘│
│  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐│
│  │   Local Search   │  │Cost Optimizer    │  │Knowledge Generator││
│  └──────────────────┘  └──────────────────┘  └──────────────────┘│
└───────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌───────────────────────────────────────────────────────────────────┐
│                    Local Storage Layer                            │
├───────────────────────────────────────────────────────────────────┤
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐│
│  │ Projects │ │ Templates│ │Snapshots │ │ Settings │ │Analytics ││
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘ └──────────┘│
│                           ┌──────────┐                            │
│                           │  Index   │                            │
│                           └──────────┘                            │
└───────────────────────────────────────────────────────────────────┘
```

## 2. Folder Structure

```
ContextPilot/
├── docs/                           # Documentation
│   ├── PRODUCT_REQUIREMENTS.md
│   ├── ARCHITECTURE.md
│   └── ...
├── packages/                       # Monorepo packages
│   ├── core/                       # Core logic (shared between extensions)
│   │   ├── src/
│   │   │   ├── optimizer/         # Prompt Optimizer
│   │   │   ├── compressor/        # Context Compression
│   │   │   ├── memory/            # Project Memory System
│   │   │   ├── scanner/           # Sensitive Data Scanner
│   │   │   ├── analytics/         # Token Analytics
│   │   │   ├── templates/         # Prompt Templates
│   │   │   ├── humanizer/         # Humanizer Engine
│   │   │   ├── search/            # Local Search Engine
│   │   │   └── storage/           # Storage layer
│   │   └── package.json
│   ├── browser-extension/         # Browser extension
│   │   ├── src/
│   │   │   ├── adapters/          # Platform adapters (ChatGPT, Claude, etc.)
│   │   │   ├── background/
│   │   │   ├── content-scripts/
│   │   │   ├── popup/
│   │   │   └── sidepanel/
│   │   ├── manifest.json
│   │   └── package.json
│   ├── vscode-extension/          # VS Code extension
│   │   ├── src/
│   │   │   ├── commands/
│   │   │   ├── panels/
│   │   │   └── providers/
│   │   ├── package.json
│   │   └── tsconfig.json
│   └── shared/                     # Shared utilities
│       ├── src/
│       │   ├── types/
│       │   └── utils/
│       └── package.json
└── package.json                    # Root package.json
```

## 3. Core Package Architecture (`packages/core`)

The core package contains all shared business logic used by both extensions.

### Core Modules

- **optimizer/**: Prompt optimization logic
- **compressor/**: Context compression engine
- **memory/**: Project memory management
- **scanner/**: Sensitive data detection
- **analytics/**: Token and cost analytics
- **templates/**: Template management
- **humanizer/**: Text humanization
- **search/**: Local search engine
- **storage/**: File system operations

## 4. Browser Extension Architecture (`packages/browser-extension`)

### Architecture Overview

```
Browser Extension
├── Background Script
├── Content Scripts (injected into AI websites)
├── Popup UI
├── Side Panel UI
└── Adapters (for each AI platform)
```

### Adapters

Each AI platform has an adapter that:
- Detects the current platform
- Intercepts prompt input
- Intercepts AI responses
- Integrates with the side panel
- Manages platform-specific UI elements

Supported adapters:
- ChatGPT
- Claude
- Gemini
- Perplexity
- Grok

## 5. VS Code Extension Architecture (`packages/vscode-extension`)

### Extension Components

```
VS Code Extension
├── Commands
├── Sidebar Panels
├── Status Bar Items
├── Webview Panels
└── Code Analysis Providers
```

### Sidebar Panels

1. Project Memory
2. Token Usage
3. Snapshots
4. Templates
5. Context Search

## 6. Local Storage Architecture

### Storage Root Location

- Windows: `%APPDATA%/ContextPilot/`
- macOS: `~/Library/Application Support/ContextPilot/`
- Linux: `~/.config/ContextPilot/`

### Storage Structure

```
ContextPilot/
├── Projects/
│   └── [project-id]/
│       ├── project-memory.json
│       ├── conversations/
│       │   └── [conversation-id].json
│       ├── references/
│       └── knowledge/
│           └── project-summary.json
├── Templates/
│   ├── built-in/
│   └── user/
│       └── [template-id].json
├── Snapshots/
│   └── [project-id]/
│       └── [snapshot-id].json
├── Settings/
│   └── settings.json
├── Analytics/
│   ├── daily.json
│   ├── weekly.json
│   └── monthly.json
└── Index/
    └── search-index.json
```

## 7. Data Schemas

### Project Memory Schema (`project-memory.json`)
```json
{
  "id": "string",
  "name": "string",
  "createdAt": "ISO-8601",
  "updatedAt": "ISO-8601",
  "context": {
    "description": "string",
    "goals": ["string"],
    "stack": ["string"],
    "architecture": "string"
  },
  "requirements": ["string"],
  "constraints": ["string"],
  "decisions": [
    {
      "id": "string",
      "title": "string",
      "description": "string",
      "timestamp": "ISO-8601"
    }
  ],
  "apis": [
    {
      "name": "string",
      "endpoint": "string",
      "description": "string"
    }
  ],
  "database": {
    "schema": "string",
    "tables": ["string"]
  },
  "notes": ["string"]
}
```

### Snapshot Schema (`snapshot.json`)
```json
{
  "id": "string",
  "projectId": "string",
  "name": "string",
  "createdAt": "ISO-8601",
  "context": {},
  "decisions": [],
  "tasks": {
    "completed": [],
    "pending": []
  }
}
```

## 8. Security Architecture

### Security Principles

1. **Local First**: No cloud storage required
2. **Offline First**: Works without internet
3. **Data Ownership**: All data stored locally
4. **No Data Collection**: No telemetry or analytics sent to external servers
5. **Encryption Option**: Optional encryption for local storage

## 9. State Management

- **Browser Extension**: Chrome Storage API + Zustand
- **VS Code Extension**: VS Code Storage API + Zustand
- **Core**: Pure functions with immutable state

## 10. Performance Optimization

- Lazy loading of modules
- Indexing for fast local search
- Efficient file I/O operations
- Debouncing for frequent operations
- Caching of frequently accessed data

# 🚀 Getting Started with ContextPilot

Hey there! Welcome to ContextPilot! Let's get you up and running with both the browser extension and VS Code extension!

---

## ✅ Prerequisites

First, make sure you have these installed:

1. **Node.js**: Version 18+ (v22.16.0 works great!)
2. **npm**: Should come with Node.js
3. **Browser**: Google Chrome OR Microsoft Edge (both use Chromium, so same extension!)
4. **VS Code**: For the VS Code extension

---

## 📦 Step 1: Install Dependencies

Let's install all dependencies! Open a terminal in the root project directory and run:
```bash
npm install
```

---

## 🔨 Step 2: Build the Packages

Let's compile all packages in order:
```bash
# Build shared first (contains types used by all)
npm run build --workspace=packages/shared

# Then build core (contains our main logic)
npm run build --workspace=packages/core

# Finally, build browser extension
npm run build --workspace=packages/browser-extension
```

---

## 🌐 How to Run the Browser Extension (Chrome OR Edge)

Great! Now let's load the browser extension!

### For Chrome:
1. Open Chrome, go to `chrome://extensions/`
2. Turn on **Developer mode** in the top right corner
3. Click **Load unpacked**
4. Navigate to this EXACT folder:
   ```
   c:\Users\daoud\OneDrive\Documents\Projects\Prompt Partner\packages\browser-extension\dist
   ```
   **IMPORTANT**: Do NOT select `packages/browser-extension/src` or `packages/browser-extension/dist/src` - only select the root `dist` folder!
5. Click "Select Folder"!

### For Microsoft Edge:
1. Open Edge, go to `edge://extensions/`
2. Turn on **Developer mode** in the left sidebar
3. Click **Load unpacked**
4. Navigate to this EXACT folder:
   ```
   c:\Users\daoud\OneDrive\Documents\Projects\Prompt Partner\packages\browser-extension\dist
   ```
   **IMPORTANT**: Do NOT select `packages/browser-extension/src` or `packages/browser-extension/dist/src` - only select the root `dist` folder!
5. Click "Select Folder"!

### Use the Side Panel:
- Go to any website (like `chat.openai.com` or `claude.ai`)
- In your browser's toolbar, click the puzzle piece icon (Extensions)
- Find **ContextPilot** → click **Open Side Panel**
- You should see the ContextPilot sidebar! Try:
  - Entering a prompt in the "Prompt Optimizer" box and clicking "Optimize Prompt"
  - Entering text with an email/API key in the "Sensitive Data Scanner" box and clicking "Scan"

---

## 💻 How to Run the VS Code Extension (F5 should now work!)

Let's get the VS Code extension running!

### 1. Open the VS Code Extension Folder in VS Code
First, make sure you open the **VS Code extension's specific folder** in VS Code:
```
c:\Users\daoud\OneDrive\Documents\Projects\Prompt Partner\packages\vscode-extension
```
*(Important: Open this folder, not the root project folder, for F5 debugging to work!)*

### 2. Build the VS Code Extension (if you haven't already)
Open a VS Code terminal and run:
```bash
npm run compile
```

### 3. Run the Extension (Press F5!)
- Press **F5** in VS Code!
- A new **Extension Development Host** window will open! This is where we test!

### 4. Test the VS Code Extension Commands
In the Extension Development Host window:
1. Create or open a text file
2. Type some text (like a long prompt or text with an email/API key)
3. Select the text
4. Press `Ctrl+Shift+P` (or `Cmd+Shift+P` on macOS) to open the Command Palette
5. Run:
   - **ContextPilot: Optimize Prompt**
   - **ContextPilot: Scan Sensitive Data**

---

## 🧪 Test Core Modules via CLI

We also have a test script to try core features! Just run in terminal:
```bash
node test-core.js
```

---

## 🎯 What's Next?

Now that you have it running, check out our documentation:
- Product Requirements: `docs/PRODUCT_REQUIREMENTS.md`
- Architecture: `docs/ARCHITECTURE.md`
- Roadmap: `docs/ROADMAP.md`

---

## Troubleshooting

- **npm install errors?** Try running `npm cache clean --force` then reinstall
- **TypeScript errors?** Make sure you built packages in order: shared → core → others
- **Browser extension doesn't show up?** Make sure you're loading the `dist` folder inside `packages/browser-extension`, not the `src` folder!
- **VS Code extension F5 not working?** Make sure you opened `packages/vscode-extension` as the VS Code workspace folder (not the root project folder)!
- **VS Code extension commands not showing up?** Make sure you're in the Extension Development Host window (the one that opened when you pressed F5)!

Have fun with ContextPilot! 🎉

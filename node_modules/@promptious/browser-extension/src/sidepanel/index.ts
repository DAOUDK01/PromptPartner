import * as pdfjsLib from 'pdfjs-dist';
import * as mammoth from 'mammoth';

// Set worker for pdf.js - use CDN or included worker file
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

// === New Types First ===
type SavedContext = {
  id: string;
  timestamp: number;
  title: string;
  messages: Array<{ role: string; content: string }>;
  files: FileData[];
};

type FileData = {
  name: string;
  content: string;
  type?: string;
};

// === Sensitive Data Patterns ===
const sensitivePatterns = [
  { name: "OpenAI API Key", regex: /sk[-_][a-zA-Z0-9_-]{20,}/g, risk: "critical" },
  { name: "AWS Access Key", regex: /AKIA[0-9A-Z]{16}/g, risk: "critical" },
  { name: "Email", regex: /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, risk: "medium" },
  { name: "Phone", regex: /\b(?:\+1[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}\b/g, risk: "medium" },
  { name: "Password", regex: /(password|passwd|pwd)['":\s]*['"]([^\s'"]{4,})['"]/gi, risk: "critical" },
  { name: "JWT", regex: /eyJ[a-zA-Z0-9_-]*\.eyJ[a-zA-Z0-9_-]*\.[a-zA-Z0-9_-]*/g, risk: "critical" },
];

function maskSensitiveData(text: string): string {
  if (!text) return text;
  let masked = text;
  
  // Patterns to match - ordered from most specific to least
  const patterns = [
    // OpenAI API keys (sk- followed by any alphanumeric/underscore/hyphen, at least 20 chars)
    { name: "OpenAI API Key", regex: /sk-[a-zA-Z0-9_-]{20,}/g },
    // OpenAI Organization IDs (org-)
    { name: "OpenAI Org ID", regex: /org-[a-zA-Z0-9_-]{20,}/g },
    // OpenAI Project IDs (proj-)
    { name: "OpenAI Project ID", regex: /proj_[a-zA-Z0-9_-]{20,}/g },
    // AWS Access Keys (AKIA, ASIA, AROA, ANPA, ANVA, etc.)
    { name: "AWS Access Key", regex: /AKIA[0-9A-Z]{16}|ASIA[0-9A-Z]{16}|AROA[0-9A-Z]{16}|ANPA[0-9A-Z]{16}|ANVA[0-9A-Z]{16}/g },
    // AWS Secret Keys (40+ chars)
    { name: "AWS Secret Key", regex: /[a-zA-Z0-9/+=]{40,}/g },
    // Anthropic API keys
    { name: "Anthropic API Key", regex: /sk-ant-api03-[a-zA-Z0-9_-]{100,}/g },
    // Google API keys
    { name: "Google API Key", regex: /AIza[0-9A-Za-z_-]{35}/g },
    // Stripe keys
    { name: "Stripe API Key", regex: /sk_live_[0-9a-zA-Z]{24,}|pk_live_[0-9a-zA-Z]{24,}/g },
    // Emails
    { name: "Email", regex: /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g },
    // Phone numbers (US and international)
    { name: "Phone", regex: /\b(?:\+1[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}\b|\b\+\d{11,}\b/g },
    // JWT Tokens
    { name: "JWT", regex: /eyJ[a-zA-Z0-9_-]*\.eyJ[a-zA-Z0-9_-]*\.[a-zA-Z0-9_-]*/g },
    // Database URLs
    { name: "Database URL", regex: /(mongodb|postgresql|mysql|redis|sqlite|postgres):\/\/[^\s]+/g },
    // IP Addresses
    { name: "IP Address", regex: /\b(?:\d{1,3}\.){3}\d{1,3}\b/g },
    // Credit Card Numbers
    { name: "Credit Card", regex: /\b(?:\d[ -]*?){13,16}\b/g },
    // Password patterns (more flexible - any length 1+)
    { name: "Password", regex: /(password|passwd|pwd|api[_-]?key|secret|api[_-]?secret|apikey|secretkey|token|auth)[\s:=]+['"]?([^\s'"]{1,})['"]?/gi },
  ];
  
  // Debug log: show what patterns are being applied
  console.log('=== Masking Sensitive Data ===');
  console.log('Original text:', text.substring(0, 200));
  
  patterns.forEach(({ regex, name }) => {
    const matches = text.match(regex);
    if (matches) {
      console.log(`Found ${matches.length} ${name}(s):`, matches);
    }
    
    masked = masked.replace(regex, (match, ...groups) => {
      // For password patterns, only mask the value part, not the key
      if (name === "Password" && groups.length > 1) {
        const key = groups[0];
        return `${key} ********`;
      }
      // Otherwise, mask the whole match
      const maskLength = Math.max(4, Math.min(16, match.length));
      return "*".repeat(maskLength);
    });
  });
  
  console.log('Masked text:', masked.substring(0, 200));
  console.log('==============================');
  
  return masked;
}

async function extractTextFromFile(file: FileData): Promise<string> {
  if (!file.content) return '';

  if (file.content.startsWith("data:")) {
    // Extract base64 data first for all file types
    const base64Data = file.content.split(',')[1];
    if (!base64Data) return `[Could not read file: ${file.name}]`;

    // Convert base64 to ArrayBuffer
    const binaryString = atob(base64Data);
    const uint8Array = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      uint8Array[i] = binaryString.charCodeAt(i);
    }
    const arrayBuffer = uint8Array.buffer;

    // Check file type
    const isPDF = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    const isDOCX = file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' || 
                   file.name.toLowerCase().endsWith('.docx');

    if (isPDF) {
      try {
        // Load PDF document
        const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
        let fullText = '';

        // Extract text from each page
        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const content = await page.getTextContent();
          const pageText = (content.items as any[])
            .map((item) => item.str)
            .join(' ')
            .replace(/\s+/g, ' ')
            .trim();
          
          fullText += pageText + '\n\n';
        }

        return fullText.trim() || `[No text found in PDF: ${file.name}]`;
      } catch (error) {
        console.error('Error extracting PDF text:', error);
        return `[Error reading PDF file: ${file.name} - ${(error as Error).message}]`;
      }
    }

    if (isDOCX) {
      try {
        const result = await mammoth.extractRawText({ arrayBuffer });
        return result.value.trim() || `[No text found in DOCX: ${file.name}]`;
      } catch (error) {
        console.error('Error extracting DOCX text:', error);
        return `[Error reading DOCX file: ${file.name} - ${(error as Error).message}]`;
      }
    }

    // For text files
    const isText = file.type?.startsWith('text/') ||
      file.name.endsWith('.txt') ||
      file.name.endsWith('.md') ||
      file.name.endsWith('.json') ||
      file.name.endsWith('.csv') ||
      file.name.endsWith('.ts') ||
      file.name.endsWith('.tsx') ||
      file.name.endsWith('.js') ||
      file.name.endsWith('.jsx') ||
      file.name.endsWith('.py') ||
      file.name.endsWith('.html') ||
      file.name.endsWith('.css');

    if (isText) {
      try {
        return atob(base64Data);
      } catch (e) {
        console.error('Error decoding text file:', e);
      }
    }

    // Fallback for other files
    return `[Binary file: ${file.name}, type: ${file.type || 'unknown'}]`;
  }

  // If content is already plain text
  return file.content;
}

// Type for context file content
interface ContextFile {
  id: string;
  title: string;
  timestamp: number;
  messages: Array<{ role: string; content: string }>;
  lastUserMessage?: string | null;
  response?: string | null;
  files: FileData[];
}

// Track added context files
let addedContexts: Array<{ id: string; name: string; context: ContextFile }> = [];
let activeContextIds: Set<string> = new Set();

// === New Functions ===
function normalizeContextFile(raw: Partial<ContextFile>): ContextFile {
  const messages = Array.isArray(raw.messages) ? raw.messages : [];
  const files = Array.isArray(raw.files) ? raw.files : [];
  const lastUserMessage = raw.lastUserMessage ?? getLastMessageByRole(messages, 'user');
  const response = raw.response ?? getLastMessageByRole(messages, 'assistant');

  return {
    id: raw.id || Date.now().toString(),
    title: raw.title || 'Imported Context',
    timestamp: raw.timestamp || Date.now(),
    messages,
    lastUserMessage,
    response,
    files
  };
}

function getLastMessageByRole(messages: Array<{ role: string; content: string }>, role: string): string | null {
  for (let i = messages.length - 1; i >= 0; i--) {
    if (messages[i].role === role && messages[i].content?.trim()) {
      return messages[i].content.trim();
    }
  }
  return null;
}

function formatContextForChat(context: ContextFile): string {
  const parts: string[] = [`# Context: ${context.title}`];

  if (context.lastUserMessage) {
    parts.push(`USER: ${context.lastUserMessage}`);
  }

  if (context.response) {
    parts.push(`ASSISTANT: ${context.response}`);
  }

  if (!context.lastUserMessage && !context.response && context.messages.length > 0) {
    parts.push(context.messages.map(m => `${m.role.toUpperCase()}: ${m.content}`).join('\n\n'));
  }

  if (context.files.length > 0) {
    parts.push(`FILES: ${context.files.map(file => file.name).join(', ')}`);
  }

  return parts.join('\n\n');
}

async function addContextToChat(context: ContextFile) {
  const textarea = document.getElementById('mainTextarea') as HTMLTextAreaElement;
  const addition = formatContextForChat(context);
  textarea.value = textarea.value.trim()
    ? `${textarea.value.trim()}\n\n${addition}`
    : addition;

  for (const file of context.files) {
    if (!addedFiles.some(existing => existing.name === file.name && existing.content === file.content)) {
      addedFiles.push(file);
    }
  }

  renderAddedFiles();
  await updateTotalTokens();
}

function addImportedContext(context: ContextFile, name: string) {
  const existingIndex = addedContexts.findIndex(item => item.id === context.id);
  const item = { id: context.id, name, context };
  if (existingIndex >= 0) {
    addedContexts[existingIndex] = item;
  } else {
    addedContexts.push(item);
  }
  activeContextIds.add(context.id);
  renderAddedContexts();
}

async function importContextFiles(files: FileList | File[]) {
  for (const file of Array.from(files)) {
    const content = await file.text();
    const context = normalizeContextFile(JSON.parse(content));
    addImportedContext(context, file.name);
  }
}

function renderAddedContexts() {
  const container = document.getElementById('addedContextsList') as HTMLElement;
  container.innerHTML = '';
  if (addedContexts.length === 0) {
    container.innerHTML = '<p style="color:#a1a1aa; font-size:12px;">No context files added</p>';
    return;
  }
  
  addedContexts.forEach((ctxItem, idx) => {
    const isActive = activeContextIds.has(ctxItem.id);
    const el = document.createElement('div');
    el.className = 'file-item';
    el.style.background = isActive ? '#1e1e2e' : '#18181b';
    el.innerHTML = `
      <div style="display:flex; gap:8px; align-items:center;">
        <input type="checkbox" data-id="${ctxItem.id}" class="toggle-context" ${isActive ? 'checked' : ''} style="accent-color:#f97316; width:16px; height:16px; cursor:pointer;">
        <div style="flex:1;">
          <strong style="font-size:12px; display:block;">${ctxItem.context.title} (${ctxItem.name})</strong>
          <small style="color:#71717a; display:block;">${new Date(ctxItem.context.timestamp).toLocaleString()}</small>
          <small style="color:#a1a1aa; display:block;">${ctxItem.context.messages.length} messages • ${ctxItem.context.files.length} files</small>
        </div>
      </div>
      <div style="display:flex; gap:6px; align-items:center;">
        <button class="add-context-btn" data-idx="${idx}" title="Add context to chat" style="background:none; border:1px solid #3f3f46; border-radius:6px; color:#10b981; cursor:pointer; font-size:13px; padding:4px 8px;">Add</button>
        <button class="remove-context-btn" data-idx="${idx}" title="Delete context" style="background:none; border:none; color:#ef4444; cursor:pointer; font-size:14px; padding:4px 8px;">X</button>
      </div>
    `;
    container.appendChild(el);
  });
  
  // Add toggle listeners
  document.querySelectorAll('#addedContextsList .toggle-context').forEach(checkbox => {
    checkbox.addEventListener('change', (e) => {
      const id = (e.target as HTMLInputElement).dataset.id;
      if (!id) return;
      if ((e.target as HTMLInputElement).checked) {
        activeContextIds.add(id);
      } else {
        activeContextIds.delete(id);
      }
      renderAddedContexts();
      renderActiveContexts();
    });
  });

  document.querySelectorAll('#addedContextsList .add-context-btn').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      const idx = parseInt((e.target as HTMLElement).dataset.idx || '0');
      const item = addedContexts[idx];
      if (!item) return;
      await addContextToChat(item.context);
      activeContextIds.add(item.id);
      renderAddedContexts();
      renderActiveContexts();
    });
  });

  // Add remove listeners
  document.querySelectorAll('#addedContextsList .remove-context-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const idx = parseInt((e.target as HTMLElement).dataset.idx || '0');
      const removedItem = addedContexts[idx];
      if (removedItem) {
        activeContextIds.delete(removedItem.id);
      }
      addedContexts.splice(idx, 1);
      renderAddedContexts();
      renderActiveContexts();
    });
  });

  // Also render active contexts
  renderActiveContexts();
}

function renderActiveContexts() {
  const container = document.getElementById('activeContextsList') as HTMLElement;
  const activeContexts = addedContexts.filter(ctx => activeContextIds.has(ctx.id));
  if (activeContexts.length === 0) {
    container.innerHTML = '<p style="color:#71717a; font-size:12px;">No active contexts</p>';
    return;
  }
  container.innerHTML = activeContexts.map(ctx => `
    <div class="file-item" style="background:#1e1e2e; border:1px solid #27272a;">
      <div style="flex:1;">
        <strong style="font-size:12px; display:block;">${ctx.context.title}</strong>
        <small style="color:#a1a1aa; display:block;">${ctx.context.messages.length} messages • ${ctx.context.files.length} files</small>
      </div>
    </div>
  `).join('');
}

async function renderAgentUsage() {
  const agentUsageList = document.getElementById('agentUsageList') as HTMLElement;
  const { agentUsage = {} } = await chrome.storage.local.get('agentUsage');
  agentUsageList.innerHTML = Object.keys(agentUsage).length === 0 
    ? '<p style="color:#71717a;">No usage yet</p>'
    : Object.entries(agentUsage).map(([agent, data]: [string, any]) => `
      <div style="padding:8px; border:1px solid #27272a; border-radius:8px; margin-bottom:6px;">
        <strong>${agent}</strong><br>
        <span style="color:#f97316;">${data.tokensUsed.toLocaleString()} tokens</span> • ${data.count} chats
      </div>
    `).join('');
}

function showCopiedFeedback(btn: HTMLElement) {
  const originalContent = btn.innerHTML;
  btn.innerHTML = '✅';
  btn.style.color = '#10b981';
  setTimeout(() => {
    btn.innerHTML = originalContent;
    btn.style.color = '#a1a1aa';
  }, 1500);
}


// === Realistic Token Counter ===
function countTokens(text: string): number {
  if (!text) return 0;
  const re = /[a-zA-Z]+|[0-9]+|[^a-zA-Z0-9\s]+/g;
  const tokens = text.match(re) || [];
  return Math.ceil(tokens.length * 0.75);
}

function animateTokenCount(element: HTMLElement, from: number, to: number) {
  const duration = 500;
  const startTime = performance.now();
  const tick = (currentTime: number) => {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const ease = 1 - Math.pow(1 - progress, 3);
    element.textContent = Math.round(from + (to - from) * ease).toString();
    if (progress < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

function cleanWhitespace(text: string): string {
  // Replace multiple spaces/newlines with single ones
  return text
    .replace(/\s+/g, ' ')
    .replace(/\n\s*\n/g, '\n')
    .trim();
}

function deduplicateText(texts: string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const text of texts) {
    const normalized = cleanWhitespace(text);
    const key = normalized.slice(0, 500); // Use first 500 chars as key to avoid exact match issues
    if (!seen.has(key)) {
      seen.add(key);
      result.push(normalized);
    }
  }
  return result;
}

// === Improved Prompt Generation ===
async function generateProfessionalPrompt(input: { 
  text: string; 
  files: FileData[]; 
}): Promise<string> {
  const contextsToUse = addedContexts.filter(ctx => activeContextIds.has(ctx.id));
  
  const parts: string[] = [];
  parts.push("# Professional Prompt");
  parts.push("");
  
  if (contextsToUse.length > 0) {
    parts.push("## Saved Contexts");
    for (const ctxItem of contextsToUse) {
      const ctx = ctxItem.context;
      parts.push(`### ${ctx.title}`);
      if (ctx.messages && ctx.messages.length > 0) {
        const messageTexts = ctx.messages.map(m => `${m.role.toUpperCase()}: ${m.content}`);
        const uniqueMessages = deduplicateText(messageTexts);
        parts.push(uniqueMessages.join('\n'));
      }
      if (ctx.files && ctx.files.length > 0) {
        parts.push("#### Files:");
        for (const file of ctx.files) {
          const fileText = await extractTextFromFile(file);
          const cleanedFileText = cleanWhitespace(fileText);
          parts.push(`##### ${file.name}`);
          parts.push("```");
          parts.push(cleanedFileText.slice(0, 3000));
          parts.push("```");
        }
      }
      parts.push("");
    }
  }
  
  if (input.text.trim()) {
    parts.push("## Primary Objective");
    parts.push(cleanWhitespace(input.text.trim()));
    parts.push("");
  }
  
  if (input.files.length > 0) {
    parts.push("## Attached Files");
    for (let idx = 0; idx < input.files.length; idx++) {
      const file = input.files[idx];
      const fileText = await extractTextFromFile(file);
      const cleanedFileText = cleanWhitespace(fileText);
      parts.push(`### ${idx + 1}. ${file.name}`);
      parts.push("```");
      parts.push(cleanedFileText.slice(0, 3000));
      parts.push("```");
      parts.push("");
    }
  }
  
  parts.push("## Requirements");
  parts.push("- Provide detailed, high-quality, accurate answers");
  parts.push("- Structure responses logically with clear sections");
  parts.push("- Prioritize critical information first");
  parts.push("- Use code examples when relevant");
  parts.push("- Be thorough and precise");
  return deduplicateText(parts).join("\n");
}

async function generateMachineOptimized(input: { 
  text: string; 
  files: FileData[]; 
}): Promise<string> {
  const contextsToUse = addedContexts.filter(ctx => activeContextIds.has(ctx.id));
  
  let text = cleanWhitespace(input.text.trim());
  const fillers = [
    "um", "uh", "er", "like", "you know", "sort of", "kind of",
    "basically", "actually", "literally", "really", "very",
    "just", "so", "well", "okay", "right", "I think", "I feel",
    "maybe", "probably", "possibly", "perhaps", "approximately"
  ];
  fillers.forEach(word => {
    const regex = new RegExp(`(\\s+)?\\b${word}\\b(\\s+)?`, 'gi');
    text = text.replace(regex, ' ');
  });
  
  const parts: string[] = [];
  
  if (contextsToUse.length > 0) {
    for (const ctxItem of contextsToUse) {
      const ctx = ctxItem.context;
      if (ctx.messages && ctx.messages.length > 0) {
        const messageTexts = ctx.messages.map(m => `${m.role}: ${m.content}`);
        const uniqueMessages = deduplicateText(messageTexts);
        parts.push(`context_${ctx.title.replace(/[^a-zA-Z0-9]/g, '_')}=${uniqueMessages.join(' | ').replace(/"/g, '\\"')}`);
      }
      if (ctx.files && ctx.files.length > 0) {
        for (const file of ctx.files) {
          const fileText = await extractTextFromFile(file);
          parts.push(`file_${ctx.title.replace(/[^a-zA-Z0-9]/g, '_')}_${file.name.replace(/[^a-zA-Z0-9]/g, '_')}=${cleanWhitespace(fileText).slice(0, 1500).replace(/\n/g, ' ').replace(/"/g, '\\"')}`);
        }
      }
    }
  }
  
  parts.push(`task=${text.replace(/"/g, '\\"')}`);
  
  for (const file of input.files) {
    const fileText = await extractTextFromFile(file);
    parts.push(`file_${file.name.replace(/[^a-zA-Z0-9]/g, '_')}=${cleanWhitespace(fileText).slice(0, 1500).replace(/\n/g, ' ').replace(/"/g, '\\"')}`);
  }
  
  return deduplicateText(parts).join(' | ');
}

// === Token Usage Tracking ===
const TOKEN_LIMIT = 50000;
let tokensUsed = 17500;

async function getSavedTokensUsed(): Promise<number> {
  const { tokensUsed: saved = 17500 } = await chrome.storage.local.get('tokensUsed');
  return saved;
}

async function saveTokensUsed(value: number) {
  await chrome.storage.local.set({ tokensUsed: value });
}

async function updateTokenUsage(additional: number = 0) {
  tokensUsed = await getSavedTokensUsed();
  tokensUsed += additional;
  await saveTokensUsed(tokensUsed);
  const remaining = TOKEN_LIMIT - tokensUsed;
  const usedEl = document.getElementById('tokenUsed') as HTMLElement;
  const remEl = document.getElementById('tokenRemaining') as HTMLElement;
  const fillEl = document.getElementById('tokenBarFill') as HTMLElement;
  usedEl.textContent = `${tokensUsed.toLocaleString()} tokens used`;
  remEl.textContent = `${remaining.toLocaleString()} left`;
  fillEl.style.width = `${(tokensUsed / TOKEN_LIMIT) * 100}%`;
}

let addedFiles: FileData[] = [];

function renderAddedFiles() {
  const container = document.getElementById('addedFiles') as HTMLElement;
  container.innerHTML = '';
  addedFiles.forEach((file, idx) => {
    const el = document.createElement('div');
    el.className = 'file-item';
    el.innerHTML = `
      <span>${file.name}</span>
      <button class="remove-file-btn" data-index="${idx}">×</button>
    `;
    container.appendChild(el);
  });
  document.querySelectorAll('.remove-file-btn').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      const index = parseInt((e.target as HTMLElement).dataset.index || '0');
      addedFiles.splice(index, 1);
      renderAddedFiles();
      await updateTotalTokens();
    });
  });
}

// Cost per model (USD per 1000 tokens input)
const MODEL_COSTS: Record<string, number> = {
  'gpt-4': 0.03,
  'gpt-4o': 0.0025,
  'gpt-4o-mini': 0.00015,
  'gpt-3.5-turbo': 0.0015,
  'gpt-3.5-turbo-128k': 0.003,
  'claude-3-opus': 0.015,
  'claude-3-sonnet': 0.003,
  'claude-3-haiku': 0.00025,
  'claude-3.5-sonnet': 0.003,
  'gemini-pro': 0.001,
  'gemini-ultra': 0.0125,
  'llama-3-8b': 0.00015,
  'llama-3-70b': 0.0015,
  'mistral-large': 0.008,
  'mistral-small': 0.0002
};

async function updateTotalTokens() {
  const text = (document.getElementById('mainTextarea') as HTMLTextAreaElement).value;
  let total = countTokens(text);
  
  for (const file of addedFiles) {
    const fileText = await extractTextFromFile(file);
    total += countTokens(fileText);
  }
  
  // Update token count with animation
  const tokenCountEl = document.getElementById('tokenCount') as HTMLElement;
  animateTokenCount(tokenCountEl, parseInt(tokenCountEl.textContent || '0'), total);

  // Calculate and update cost estimate
  const modelSelector = document.getElementById('modelSelector') as HTMLSelectElement;
  const selectedModel = modelSelector ? modelSelector.value : 'gpt-3.5-turbo';
  const costPerThousand = MODEL_COSTS[selectedModel] || 0.0015;
  const totalCost = (total / 1000) * costPerThousand;
  
  const costEstimateEl = document.getElementById('costEstimate') as HTMLElement;
  if (costEstimateEl) {
    // Animate cost
    const currentCost = parseFloat(costEstimateEl.textContent?.replace('$', '') || '0');
    let startTime: number | null = null;
    const animateCost = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / 500, 1);
      const current = currentCost + (totalCost - currentCost) * (1 - Math.pow(1 - progress, 3));
      costEstimateEl.textContent = `$${current.toFixed(4)}`;
      if (progress < 1) requestAnimationFrame(animateCost);
    };
    requestAnimationFrame(animateCost);
  }
}

// === Templates ===
type PromptTemplate = {
  id: string;
  name: string;
  content: string;
};

async function getTemplates(): Promise<PromptTemplate[]> {
  const { templates = [] } = await chrome.storage.local.get('templates');
  return templates;
}

async function saveTemplate(template: PromptTemplate) {
  const templates = await getTemplates();
  templates.push(template);
  await chrome.storage.local.set({ templates });
  renderTemplates();
}

async function deleteTemplate(id: string) {
  const templates = await getTemplates();
  const filtered = templates.filter(t => t.id !== id);
  await chrome.storage.local.set({ templates: filtered });
  renderTemplates();
}

async function renderTemplates() {
  const container = document.getElementById('templateList') as HTMLElement;
  container.innerHTML = '';
  const templates = await getTemplates();
  templates.forEach(template => {
    const el = document.createElement('div');
    el.className = 'template-item';
    el.innerHTML = `
      <span>${template.name}</span>
      <button class="remove-file-btn" data-id="${template.id}">×</button>
    `;
    el.addEventListener('click', async (e) => {
      if (!(e.target as HTMLElement).classList.contains('remove-file-btn')) {
        const textarea = document.getElementById('mainTextarea') as HTMLTextAreaElement;
        textarea.value = template.content;
        await updateTotalTokens();
      }
    });
    container.appendChild(el);
  });
  document.querySelectorAll('.template-item .remove-file-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const id = (e.target as HTMLElement).dataset.id || '';
      deleteTemplate(id);
    });
  });
}



// === DOM ===
document.addEventListener('DOMContentLoaded', async () => {
  const mainTextarea = document.getElementById('mainTextarea') as HTMLTextAreaElement;
  const processBtn = document.getElementById('processBtn') as HTMLButtonElement;
  const saveContextBtn = document.getElementById('saveContextBtn') as HTMLButtonElement;
  const saveContextFromSettingsBtn = document.getElementById('saveContextFromSettingsBtn') as HTMLButtonElement;
  const loadContextBtn = document.getElementById('loadContextBtn') as HTMLButtonElement;
  const clearBtn = document.getElementById('clearBtn') as HTMLButtonElement;
  const outputGroup = document.getElementById('outputGroup') as HTMLElement;
  const proOutput = document.getElementById('proOutput') as HTMLElement;
  const machineOutput = document.getElementById('machineOutput') as HTMLElement;
  const copyProBtn = document.getElementById('copyProBtn') as HTMLButtonElement;
  const copyMachineBtn = document.getElementById('copyMachineBtn') as HTMLButtonElement;
  const secureModeToggle = document.getElementById('secureModeToggle') as HTMLInputElement;
  const fileInput = document.getElementById('fileInput') as HTMLInputElement;
  const addContextFileInput = document.getElementById('addContextFileInput') as HTMLInputElement;
  const addContextFromMain = document.getElementById('addContextFromMain') as HTMLInputElement;
  const settingsBtn = document.getElementById('settingsBtn') as HTMLButtonElement;
  const closeSettingsBtn = document.getElementById('closeSettingsBtn') as HTMLButtonElement;
  const settingsPanel = document.getElementById('settingsPanel') as HTMLElement;
  const newTemplateInput = document.getElementById('newTemplateInput') as HTMLTextAreaElement;
  const saveTemplateBtn = document.getElementById('saveTemplateBtn') as HTMLButtonElement;
  const responsePreferenceSelect = document.getElementById('responsePreferenceSelect') as HTMLSelectElement;

  let lastGenerated: {
    timestamp: number;
    text: string;
    files: FileData[];
    professional: string;
    machine: string;
  } | null = null;

  // Initialization
  await updateTokenUsage(0);
  await renderTemplates();
  renderAddedContexts();
  await renderAgentUsage();
  
  // Load saved preferences
  const { responsePreference = 'detailed', selectedModel = 'gpt-3.5-turbo' } = await chrome.storage.local.get(['responsePreference', 'selectedModel']);
  if (responsePreferenceSelect) {
    responsePreferenceSelect.value = responsePreference;
    responsePreferenceSelect.addEventListener('change', async () => {
      await chrome.storage.local.set({ responsePreference: responsePreferenceSelect.value });
    });
  }
  const modelSelector = document.getElementById('modelSelector') as HTMLSelectElement;
  if (modelSelector) {
    modelSelector.value = selectedModel;
    modelSelector.addEventListener('change', async () => {
      await chrome.storage.local.set({ selectedModel: modelSelector.value });
      updateTotalTokens(); // Recalculate cost
    });
  }


  // Settings
  settingsBtn.addEventListener('click', () => settingsPanel.classList.add('open'));
  closeSettingsBtn.addEventListener('click', () => settingsPanel.classList.remove('open'));

  saveTemplateBtn.addEventListener('click', async () => {
    const content = newTemplateInput.value.trim();
    if (!content) return;
    const name = prompt('Template name:') || 'Unnamed Template';
    await saveTemplate({ id: Date.now().toString(), name, content });
    newTemplateInput.value = '';
  });

  // File input - read all files as DataURL for maximum compatibility!
  fileInput.addEventListener('change', async (e) => {
    const files = (e.target as HTMLInputElement).files;
    if (!files) return;
    for (const file of Array.from(files)) {
      const reader = new FileReader();
      reader.onload = async (event) => {
        addedFiles.push({
          name: file.name,
          content: event.target?.result as string,
          type: file.type
        });
        renderAddedFiles();
        await updateTotalTokens();
      };
      reader.readAsDataURL(file);
    }
    (e.target as HTMLInputElement).value = '';
  });

  const handleContextFileInput = async (e: Event) => {
    const files = (e.target as HTMLInputElement).files;
    if (!files) return;
    try {
      await importContextFiles(files);
    } catch (err) {
      console.error('Error parsing context file:', err);
      alert('Failed to parse context file: ' + (err as Error).message);
    }
    (e.target as HTMLInputElement).value = '';
  };

  // Add context file inputs
  addContextFileInput.addEventListener('change', handleContextFileInput);
  addContextFromMain.addEventListener('change', handleContextFileInput);

  // Update token count on input
  mainTextarea.addEventListener('input', async () => {
    await updateTotalTokens();
  });

  // Process button
  processBtn.addEventListener('click', async () => {
    let text = mainTextarea.value.trim();
    if (!text && addedFiles.length === 0 && addedContexts.length === 0) {
      alert('Please enter some text, add files, or add contexts first!');
      return;
    }

    let filesForProcessing = [...addedFiles];
    if (secureModeToggle.checked) {
      text = maskSensitiveData(text);
      // Create a new array with masked files, preserve original addedFiles
      const maskedFiles: FileData[] = [];
      for (let i = 0; i < addedFiles.length; i++) {
        const file = addedFiles[i];
        const fileText = await extractTextFromFile(file);
        const maskedText = maskSensitiveData(fileText);
        maskedFiles.push({
          ...file,
          content: maskedText
        });
      }
      filesForProcessing = maskedFiles;
    }

    const inputData = { text, files: filesForProcessing };
    const professional = await generateProfessionalPrompt(inputData);
    const machine = await generateMachineOptimized(inputData);

    lastGenerated = {
      timestamp: Date.now(),
      text,
      files: filesForProcessing,
      professional,
      machine
    };

    proOutput.textContent = professional;
    machineOutput.textContent = machine;
    outputGroup.classList.remove('hidden');

    const tokens = countTokens(professional) + countTokens(machine);
    updateTokenUsage(tokens);
  });

  // Save context button - save to JSON file
  saveContextBtn.addEventListener('click', async () => {
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      console.log('📌 Active tab:', tab);
      
      if (!tab?.id) {
        alert('❌ No active tab found!');
        return;
      }

      // Try to send message first
      let messages: any[] = [];
      let lastUserMessage: string | null = null;
      let responseText: string | null = null;
      try {
        console.log('📤 Sending message to content script...');
        const response = await chrome.tabs.sendMessage(tab.id, { action: "extractConversation" });
        console.log('📥 Response:', response);
        messages = response?.messages || [];
        lastUserMessage = response?.lastUserMessage ?? getLastMessageByRole(messages, 'user');
        responseText = response?.response ?? getLastMessageByRole(messages, 'assistant');
        console.log('📬 Messages received:', messages.length);
      } catch (err) {
        console.log("⚠️ Content script not found, trying to inject...", err);
        alert('⚠️ Injecting content script, please wait...');
        // If message failed, try to inject content script
        try {
          await chrome.scripting.executeScript({
            target: { tabId: tab.id, allFrames: true },
            files: ['src/content-scripts/index.js']
          });
          console.log('✅ Content script injected!');
          // Wait a bit, then try again
          await new Promise(r => setTimeout(r, 1000));
          const retryResponse = await chrome.tabs.sendMessage(tab.id, { action: "extractConversation" });
          messages = retryResponse?.messages || [];
          lastUserMessage = retryResponse?.lastUserMessage ?? getLastMessageByRole(messages, 'user');
          responseText = retryResponse?.response ?? getLastMessageByRole(messages, 'assistant');
          console.log('📬 Messages after retry:', messages.length);
        } catch (injectErr) {
          console.error("❌ Inject failed:", injectErr);
          alert('❌ Failed to inject content script: ' + (injectErr as Error).message);
        }
      }

      if (messages.length === 0) {
        const typedText = mainTextarea.value.trim();
        const generatedResponse = lastGenerated?.professional || proOutput.textContent?.trim() || machineOutput.textContent?.trim() || '';

        if (typedText) {
          messages.push({ role: 'user', content: typedText });
          lastUserMessage = lastUserMessage || typedText;
        }

        if (generatedResponse) {
          messages.push({ role: 'assistant', content: generatedResponse });
          responseText = responseText || generatedResponse;
        }
      }

      if (messages.length === 0 && addedFiles.length === 0) {
        alert('No conversation was found on the current tab. Open the chat tab you want to save, or enter text/process a prompt in Promptious first.');
        return;
      }

      // If no conversation, just use current text and files
      const title = prompt('Enter a title for this context:', `Context - ${new Date().toLocaleDateString()}`);
      if (!title) return;
      
      const contextToSave: ContextFile = {
        id: Date.now().toString(),
        timestamp: Date.now(),
        title,
        messages,
        lastUserMessage: lastUserMessage ?? (mainTextarea.value.trim() || null),
        response: responseText ?? lastGenerated?.professional ?? null,
        files: [...addedFiles]
      };
      
      // Download as JSON file
      const blob = new Blob([JSON.stringify(contextToSave, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${title.replace(/[^a-zA-Z0-9]/g, '_')}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      // Update agent usage
      if (tab?.url) {
        const { agentUsage = {} } = await chrome.storage.local.get('agentUsage');
        const host = new URL(tab.url).hostname;
        const agentName = host.includes('chat.openai') ? 'ChatGPT' : 
                        host.includes('claude.ai') ? 'Claude' : 
                        host.includes('gemini') ? 'Gemini' : 'Unknown Agent';
        
        if (!agentUsage[agentName]) {
          agentUsage[agentName] = { tokensUsed: 0, count: 0 };
        }
        let totalTokens = 0;
        if (messages.length > 0) {
          totalTokens = countTokens(messages.map(m => m.content).join('\n'));
        }
        if (mainTextarea.value.trim()) {
          totalTokens += countTokens(mainTextarea.value.trim());
        }
        for (const file of addedFiles) {
          const fileText = await extractTextFromFile(file);
          totalTokens += countTokens(fileText);
        }
        agentUsage[agentName].tokensUsed += totalTokens;
        agentUsage[agentName].count += 1;
        await chrome.storage.local.set({ agentUsage });
        await renderAgentUsage();
      }
      
      alert('Context saved successfully!');
    } catch (e) {
        console.error('Error saving context:', e);
        alert('Error saving context: ' + (e instanceof Error ? e.message : 'Unknown error'));
      }
  });

  // Save context from settings button - same logic
  saveContextFromSettingsBtn.addEventListener('click', async () => {
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      console.log('📌 Active tab:', tab);
      
      if (!tab?.id) {
        alert('❌ No active tab found!');
        return;
      }

      // Try to send message first
      let messages: any[] = [];
      let lastUserMessage: string | null = null;
      let responseText: string | null = null;
      try {
        console.log('📤 Sending message to content script...');
        const response = await chrome.tabs.sendMessage(tab.id, { action: "extractConversation" });
        console.log('📥 Response:', response);
        messages = response?.messages || [];
        lastUserMessage = response?.lastUserMessage ?? getLastMessageByRole(messages, 'user');
        responseText = response?.response ?? getLastMessageByRole(messages, 'assistant');
        console.log('📬 Messages received:', messages.length);
      } catch (err) {
        console.log("⚠️ Content script not found, trying to inject...", err);
        alert('⚠️ Injecting content script, please wait...');
        // If message failed, try to inject content script
        try {
          await chrome.scripting.executeScript({
            target: { tabId: tab.id, allFrames: true },
            files: ['src/content-scripts/index.js']
          });
          console.log('✅ Content script injected!');
          // Wait a bit, then try again
          await new Promise(r => setTimeout(r, 1000));
          const retryResponse = await chrome.tabs.sendMessage(tab.id, { action: "extractConversation" });
          messages = retryResponse?.messages || [];
          lastUserMessage = retryResponse?.lastUserMessage ?? getLastMessageByRole(messages, 'user');
          responseText = retryResponse?.response ?? getLastMessageByRole(messages, 'assistant');
          console.log('📬 Messages after retry:', messages.length);
        } catch (injectErr) {
          console.error("❌ Inject failed:", injectErr);
          alert('❌ Failed to inject content script: ' + (injectErr as Error).message);
        }
      }

      if (messages.length === 0) {
        const typedText = mainTextarea.value.trim();
        const generatedResponse = lastGenerated?.professional || proOutput.textContent?.trim() || machineOutput.textContent?.trim() || '';

        if (typedText) {
          messages.push({ role: 'user', content: typedText });
          lastUserMessage = lastUserMessage || typedText;
        }

        if (generatedResponse) {
          messages.push({ role: 'assistant', content: generatedResponse });
          responseText = responseText || generatedResponse;
        }
      }

      if (messages.length === 0 && addedFiles.length === 0) {
        alert('No conversation was found on the current tab. Open the chat tab you want to save, or enter text/process a prompt in Promptious first.');
        return;
      }

      // If no conversation, just use current text and files
      const title = prompt('Enter a title for this context:', `Context - ${new Date().toLocaleDateString()}`);
      if (!title) return;
      
      const contextToSave: ContextFile = {
        id: Date.now().toString(),
        timestamp: Date.now(),
        title,
        messages,
        lastUserMessage: lastUserMessage ?? (mainTextarea.value.trim() || null),
        response: responseText ?? lastGenerated?.professional ?? null,
        files: [...addedFiles]
      };
      
      // Download as JSON file
      const blob = new Blob([JSON.stringify(contextToSave, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${title.replace(/[^a-zA-Z0-9]/g, '_')}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      // Update agent usage
      if (tab?.url) {
        const { agentUsage = {} } = await chrome.storage.local.get('agentUsage');
        const host = new URL(tab.url).hostname;
        const agentName = host.includes('chat.openai') ? 'ChatGPT' : 
                        host.includes('claude.ai') ? 'Claude' : 
                        host.includes('gemini') ? 'Gemini' : 'Unknown Agent';
        
        if (!agentUsage[agentName]) {
          agentUsage[agentName] = { tokensUsed: 0, count: 0 };
        }
        let totalTokens = 0;
        if (messages.length > 0) {
          totalTokens = countTokens(messages.map(m => m.content).join('\n'));
        }
        if (mainTextarea.value.trim()) {
          totalTokens += countTokens(mainTextarea.value.trim());
        }
        for (const file of addedFiles) {
          const fileText = await extractTextFromFile(file);
          totalTokens += countTokens(fileText);
        }
        agentUsage[agentName].tokensUsed += totalTokens;
        agentUsage[agentName].count += 1;
        await chrome.storage.local.set({ agentUsage });
        await renderAgentUsage();
      }
      
      alert('Context saved successfully!');
    } catch (e) {
        console.error('Error saving context:', e);
        alert('Error saving context: ' + (e instanceof Error ? e.message : 'Unknown error'));
      }
  });

  // Load context button - load from JSON file
  loadContextBtn.addEventListener('click', () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      
      const reader = new FileReader();
      reader.onload = async () => {
        try {
          const context = JSON.parse(reader.result as string) as ContextFile;
          // Load context into addedContexts
          addedContexts.push({
            id: context.id,
            name: file.name,
            context
          });
          renderAddedContexts();
          
          // Also load files from the context
          if (context.files.length > 0) {
            for (const f of context.files) {
              addedFiles.push(f);
            }
            renderAddedFiles();
          }
          
          // If there are messages, show them in textarea
          if (context.messages.length > 0) {
            mainTextarea.value = context.messages.map(m => `${m.role.toUpperCase()}: ${m.content}`).join("\n\n");
          }
          
          await updateTotalTokens();
          alert('Context loaded successfully!');
        } catch (err) {
          console.error('Error parsing context file:', err);
          alert('Failed to parse context file: ' + (err as Error).message);
        }
      };
      reader.readAsText(file);
    };
    input.click();
  });

  // Copy buttons with "Copied" feedback
  copyProBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(proOutput.textContent || '');
      showCopiedFeedback(copyProBtn);
    } catch (e) {
      console.error('Copy failed:', e);
    }
  });
  copyMachineBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(machineOutput.textContent || '');
      showCopiedFeedback(copyMachineBtn);
    } catch (e) {
      console.error('Copy failed:', e);
    }
  });


  // Clear
  clearBtn.addEventListener('click', () => {
    mainTextarea.value = '';
    addedFiles = [];
    addedContexts = [];
    renderAddedFiles();
    renderAddedContexts();
    document.getElementById('tokenCount')!.textContent = '0';
    outputGroup.classList.add('hidden');
    lastGenerated = null;
  });
});

console.log("Promptious content script loaded successfully");

type ExtractedMessage = { role: string; content: string };

function getElementText(el: Element): string {
  const text = el instanceof HTMLElement ? el.innerText : el.textContent;
  return (text || "").replace(/\s+/g, " ").trim();
}

function isVisible(el: Element): boolean {
  if (!(el instanceof HTMLElement)) return true;
  const style = window.getComputedStyle(el);
  const rect = el.getBoundingClientRect();
  return (
    style.display !== "none" &&
    style.visibility !== "hidden" &&
    style.opacity !== "0" &&
    rect.width > 0 &&
    rect.height > 0
  );
}

function pushMessage(
  messages: ExtractedMessage[],
  role: string,
  content: string | null | undefined,
) {
  const cleanContent = (content || "").replace(/\s+/g, " ").trim();
  if (!cleanContent || cleanContent.length < 2) return;
  if (role !== "user" && role !== "assistant" && role !== "system") return;
  messages.push({ role, content: cleanContent });
}

function getRoleFromElement(el: Element, index: number): string {
  const roleAttr =
    el.getAttribute("data-message-author-role") ||
    el.getAttribute("data-author") ||
    el.getAttribute("data-role") ||
    el.getAttribute("aria-label") ||
    "";
  const haystack =
    `${roleAttr} ${el.className || ""} ${el.id || ""}`.toLowerCase();

  if (
    haystack.includes("user") ||
    haystack.includes("human") ||
    haystack.includes("you")
  ) {
    return "user";
  }

  if (
    haystack.includes("assistant") ||
    haystack.includes("model") ||
    haystack.includes("bot") ||
    haystack.includes("claude") ||
    haystack.includes("gemini") ||
    haystack.includes("grok")
  ) {
    return "assistant";
  }

  return index % 2 === 0 ? "user" : "assistant";
}

function extractRoleMessages(): ExtractedMessage[] {
  const messages: ExtractedMessage[] = [];
  const selectors = [
    "[data-message-author-role]",
    '[data-testid*="conversation-turn"] [data-message-author-role]',
    '[data-testid*="user-message"]',
    '[data-testid*="assistant-message"]',
    '[data-testid*="bot-message"]',
    '[data-testid*="chat-message"]',
    '[class*="user-message"]',
    '[class*="assistant-message"]',
    '[class*="message-user"]',
    '[class*="message-assistant"]',
  ];

  const elements = Array.from(document.querySelectorAll(selectors.join(",")));
  elements.forEach((el, index) => {
    if (!isVisible(el)) return;
    pushMessage(messages, getRoleFromElement(el, index), getElementText(el));
  });

  return messages;
}

function extractTurnMessages(): ExtractedMessage[] {
  const messages: ExtractedMessage[] = [];
  const turns = Array.from(
    document.querySelectorAll(
      '[data-testid*="conversation-turn"], [data-testid^="turn-"], article',
    ),
  );

  turns.forEach((turn, index) => {
    if (!isVisible(turn)) return;

    const explicitRoleMessage = turn.querySelector(
      "[data-message-author-role]",
    );
    if (explicitRoleMessage) {
      pushMessage(
        messages,
        explicitRoleMessage.getAttribute("data-message-author-role") ||
          getRoleFromElement(explicitRoleMessage, index),
        getElementText(explicitRoleMessage),
      );
      return;
    }

    pushMessage(
      messages,
      getRoleFromElement(turn, index),
      getElementText(turn),
    );
  });

  return messages;
}

function extractGenericMessages(): ExtractedMessage[] {
  const messages: ExtractedMessage[] = [];
  const candidates = Array.from(
    document.body.querySelectorAll(
      'main article, main section, [role="article"], [class*="message"], [class*="chat"]',
    ),
  );

  candidates.forEach((el, index) => {
    if (!isVisible(el)) return;
    const text = getElementText(el);
    if (text.length < 20) return;
    pushMessage(messages, getRoleFromElement(el, index), text);
  });

  return messages;
}

function dedupeMessages(messages: ExtractedMessage[]): ExtractedMessage[] {
  const uniqueMessages: ExtractedMessage[] = [];
  const seenContent = new Set<string>();

  messages.forEach((msg) => {
    const key = `${msg.role}:${msg.content.slice(0, 300)}`;
    if (seenContent.has(key)) return;
    seenContent.add(key);
    uniqueMessages.push(msg);
  });

  return uniqueMessages;
}

function extractConversationFromDOM(): ExtractedMessage[] {
  console.log("Promptious extracting conversation from:", window.location.href);

  const extractionPasses = [
    extractRoleMessages,
    extractTurnMessages,
    extractGenericMessages,
  ];

  for (const extract of extractionPasses) {
    const messages = dedupeMessages(extract());
    const hasUser = messages.some((message) => message.role === "user");
    const hasAssistant = messages.some(
      (message) => message.role === "assistant",
    );

    if (messages.length > 0 && (hasUser || hasAssistant)) {
      console.log(
        "Promptious extraction complete:",
        messages.length,
        "messages",
      );
      return messages;
    }
  }

  console.log("Promptious extraction found no messages");
  return [];
}

function getLastMessageByRole(
  messages: ExtractedMessage[],
  role: string,
): string | null {
  for (let i = messages.length - 1; i >= 0; i--) {
    if (messages[i].role === role && messages[i].content.trim()) {
      return messages[i].content.trim();
    }
  }
  return null;
}

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  console.log("Promptious received message:", msg);

  if (msg.action === "extractConversation") {
    const messages = extractConversationFromDOM();
    sendResponse({
      messages,
      lastUserMessage: getLastMessageByRole(messages, "user"),
      response: getLastMessageByRole(messages, "assistant"),
    });
    return true;
  }

  if (msg.action === "extractResponses") {
    const messages = extractConversationFromDOM();
    sendResponse({ text: getLastMessageByRole(messages, "assistant") || "" });
    return true;
  }

  return false;
});

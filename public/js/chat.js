/**
 * Sentinel Chat Module
 * RAG chat interface with source citations and suggested questions.
 */

const Chat = (() => {

  /**
   * Initialize chat UI
   */
  function init() {
    const input = document.getElementById('chat-input');
    const send = document.getElementById('chat-send');

    if (send) {
      send.addEventListener('click', () => sendMessage());
    }

    if (input) {
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
          e.preventDefault();
          sendMessage();
        }
      });
    }

    loadSuggestions();
  }

  /**
   * Send a chat message
   */
  async function sendMessage() {
    const input = document.getElementById('chat-input');
    if (!input) return;
    const query = input.value.trim();
    if (!query) return;

    input.value = '';

    // Add user message
    addMessage('user', query);

    // Show typing indicator
    const typingId = showTyping();

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query })
      });

      const data = await response.json();

      // Remove typing indicator
      removeTyping(typingId);

      // Add assistant response
      addMessage('assistant', data.answer, data.citations);

      // Flash Pattern Intelligence agent
      if (typeof Agents !== 'undefined') {
        Agents.flashAgent('Pattern Intelligence');
      }

      // Update suggestions
      loadSuggestions();
    } catch (error) {
      removeTyping(typingId);
      addMessage('assistant', 'I encountered an error processing your query. Please try again.');
    }
  }

  /**
   * Add a message to the chat
   */
  function addMessage(role, content, citations = []) {
    const container = document.getElementById('chat-messages');
    if (!container) return;

    const msg = document.createElement('div');
    msg.className = `chat-message ${role}`;

    const avatar = document.createElement('div');
    avatar.className = 'chat-avatar';
    avatar.textContent = role === 'assistant' ? '🛡️' : '👤';

    const bubble = document.createElement('div');
    bubble.className = 'chat-bubble';

    // Parse markdown-like formatting
    let html = content
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/\n/g, '<br>');

    bubble.innerHTML = html;

    // Add citations
    if (citations && citations.length > 0) {
      const citDiv = document.createElement('div');
      citDiv.style.marginTop = '8px';
      citDiv.style.display = 'flex';
      citDiv.style.flexWrap = 'wrap';
      citDiv.style.gap = '4px';

      citations.forEach(cit => {
        const citEl = document.createElement('span');
        citEl.className = 'chat-citation';
        citEl.textContent = `📄 ${cit.source}`;
        citEl.title = cit.title;
        citEl.addEventListener('click', () => {
          showCitationDetail(cit);
        });
        citDiv.appendChild(citEl);
      });

      bubble.appendChild(citDiv);
    }

    msg.appendChild(avatar);
    msg.appendChild(bubble);
    container.appendChild(msg);

    // Scroll to bottom
    container.scrollTop = container.scrollHeight;
  }

  /**
   * Show citation detail (expand snippet)
   */
  function showCitationDetail(citation) {
    addMessage('assistant',
      `**📄 ${citation.title}**\n*Source: ${citation.source}*\n\n${citation.snippet}...`
    );
  }

  /**
   * Show typing indicator
   */
  function showTyping() {
    const container = document.getElementById('chat-messages');
    if (!container) return null;

    const id = 'typing-' + Date.now();
    const msg = document.createElement('div');
    msg.className = 'chat-message assistant';
    msg.id = id;

    msg.innerHTML = `
      <div class="chat-avatar">🛡️</div>
      <div class="chat-bubble">
        <div class="thinking-dots" style="display:flex;gap:4px;padding:4px 0;">
          <span></span><span></span><span></span>
        </div>
      </div>
    `;

    container.appendChild(msg);
    container.scrollTop = container.scrollHeight;
    return id;
  }

  /**
   * Remove typing indicator
   */
  function removeTyping(id) {
    if (!id) return;
    const el = document.getElementById(id);
    if (el) el.remove();
  }

  /**
   * Load suggested questions
   */
  async function loadSuggestions() {
    try {
      const response = await fetch('/api/chat/suggestions');
      const suggestions = await response.json();

      const container = document.getElementById('chat-suggestions');
      if (!container) return;

      container.innerHTML = suggestions.map(s => `
        <button class="chat-suggestion" data-query="${s}">${s}</button>
      `).join('');

      // Add click handlers
      container.querySelectorAll('.chat-suggestion').forEach(btn => {
        btn.addEventListener('click', () => {
          const input = document.getElementById('chat-input');
          if (input) input.value = btn.dataset.query;
          sendMessage();
        });
      });
    } catch (e) {
      // Silent fail
    }
  }

  /**
   * Send a contextual question (from zone detail panel)
   */
  function askAboutZone(zoneName) {
    const input = document.getElementById('chat-input');
    if (input) input.value = `Why is ${zoneName} risky right now?`;

    // Switch to chat tab
    const chatTab = document.querySelector('[data-tab="chat"]');
    if (chatTab) chatTab.click();

    sendMessage();
  }

  return { init, sendMessage, addMessage, askAboutZone };
})();

/**
 * Sentinel Agents Panel Module
 * Multi-agent visualization with "thinking" animations and activity logs.
 */

const Agents = (() => {

  const AGENT_DEFS = [
    { key: 'Risk Engine', icon: '🔬', desc: 'Compound risk fusion — correlating sensors, permits, and temporal factors' },
    { key: 'Permit Analyzer', icon: '📋', desc: 'Cross-referencing active permits with hazard conditions' },
    { key: 'Pattern Intelligence', icon: '🧠', desc: 'Matching conditions against historical incident patterns' },
    { key: 'Response Orchestrator', icon: '🚨', desc: 'Managing escalation levels and emergency protocols' },
    { key: 'Compliance Auditor', icon: '✅', desc: 'Evaluating regulatory compliance in real-time' }
  ];

  /**
   * Initialize agent cards
   */
  function init() {
    const container = document.getElementById('agents-container');
    if (!container) return;

    container.innerHTML = AGENT_DEFS.map(agent => `
      <div class="agent-card" id="agent-${agent.key.replace(/\s+/g, '-').toLowerCase()}" data-status="idle">
        <div class="agent-card-header">
          <div class="agent-icon">${agent.icon}</div>
          <div class="agent-name">${agent.key}</div>
          <span class="agent-status-badge idle">IDLE</span>
        </div>
        <div class="agent-message">${agent.desc}</div>
        <div class="agent-thinking">
          <div class="thinking-dots"><span></span><span></span><span></span></div>
          <span>Processing...</span>
        </div>
      </div>
    `).join('');
  }

  /**
   * Update agent cards with latest activity
   * @param {Array} activities - Agent activity array from server
   */
  function update(activities) {
    if (!activities) return;

    activities.forEach(activity => {
      const agentId = `agent-${activity.agent.replace(/\s+/g, '-').toLowerCase()}`;
      const card = document.getElementById(agentId);
      if (!card) return;

      const status = activity.status || 'idle';
      card.setAttribute('data-status', status);

      // Update status badge
      const badge = card.querySelector('.agent-status-badge');
      if (badge) {
        badge.className = `agent-status-badge ${status}`;
        badge.textContent = status.toUpperCase();
      }

      // Update message
      const message = card.querySelector('.agent-message');
      if (message) {
        message.textContent = activity.message;
      }

      // Thinking animation text
      const thinking = card.querySelector('.agent-thinking span:last-child');
      if (thinking) {
        if (status === 'active') thinking.textContent = 'Analyzing...';
        else if (status === 'critical') thinking.textContent = 'ALERT — Taking action...';
        else thinking.textContent = 'Processing...';
      }
    });
  }

  /**
   * Flash an agent card (when it contributes to a decision)
   */
  function flashAgent(agentKey) {
    const agentId = `agent-${agentKey.replace(/\s+/g, '-').toLowerCase()}`;
    const card = document.getElementById(agentId);
    if (!card) return;

    card.style.borderColor = 'var(--accent-cyan)';
    card.style.boxShadow = '0 0 15px rgba(56, 189, 248, 0.2)';

    setTimeout(() => {
      card.style.borderColor = '';
      card.style.boxShadow = '';
    }, 1500);
  }

  return { init, update, flashAgent };
})();

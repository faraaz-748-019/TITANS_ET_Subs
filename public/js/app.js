/**
 * Sentinel Main Application Controller
 * WebSocket management, boot sequence, view routing, command bar,
 * and orchestration of all frontend modules.
 */

const App = (() => {
  let ws = null;
  let reconnectTimer = null;
  let currentView = 'dashboard';
  let latestRiskData = null;
  let latestSensorData = null;
  let scenarioActive = false;

  // ── Boot Sequence ──
  const BOOT_LINES = [
    { text: 'Connecting to sensor grid...', delay: 300 },
    { text: '42 sensors across 6 zones — ONLINE', delay: 500, check: true },
    { text: 'Loading plant schema...', delay: 400 },
    { text: 'Digital twin model loaded', delay: 500, check: true },
    { text: 'Initializing Risk Fusion Engine...', delay: 400 },
    { text: '15 compound rules configured', delay: 400, check: true },
    { text: 'Starting AI Agent Network...', delay: 500 },
    { text: 'Risk Engine — ONLINE', delay: 300, check: true },
    { text: 'Permit Analyzer — ONLINE', delay: 250, check: true },
    { text: 'Pattern Intelligence — ONLINE', delay: 250, check: true },
    { text: 'Response Orchestrator — ONLINE', delay: 250, check: true },
    { text: 'Compliance Auditor — ONLINE', delay: 250, check: true },
    { text: 'Indexing knowledge base (16 documents)...', delay: 400 },
    { text: 'RAG retrieval system ready', delay: 300, check: true },
    { text: 'Establishing WebSocket connection...', delay: 400 },
    { text: 'Real-time data stream connected', delay: 400, check: true },
    { text: 'SENTINEL OPERATIONAL — All systems nominal', delay: 500, check: true }
  ];

  /**
   * Run boot sequence animation
   */
  async function runBootSequence() {
    const linesContainer = document.getElementById('boot-lines');
    const progressBar = document.getElementById('boot-progress-bar');
    if (!linesContainer || !progressBar) return;

    for (let i = 0; i < BOOT_LINES.length; i++) {
      const line = BOOT_LINES[i];
      const el = document.createElement('div');
      el.className = 'boot-line';
      el.style.animationDelay = '0s';

      if (line.check) {
        el.innerHTML = `<span class="check">✓</span> ${line.text}`;
      } else {
        el.innerHTML = `<span class="loading">›</span> ${line.text}`;
      }

      linesContainer.appendChild(el);

      // Scroll to bottom
      linesContainer.scrollTop = linesContainer.scrollHeight;

      // Update progress
      const progress = ((i + 1) / BOOT_LINES.length) * 100;
      progressBar.style.width = progress + '%';

      await sleep(line.delay);
    }

    // Wait a moment, then hide boot overlay
    await sleep(600);
    const overlay = document.getElementById('boot-overlay');
    if (overlay) overlay.classList.add('hidden');

    const app = document.getElementById('app');
    if (app) app.classList.add('visible');
  }

  /**
   * Initialize the application
   */
  async function init() {
    // Start boot sequence
    await runBootSequence();

    // Initialize all modules
    PlantMap.init();
    Agents.init();
    Chat.init();
    Alerts.init();

    // Setup navigation
    setupNavigation();

    // Setup command bar
    setupCommandBar();

    // Setup scenario buttons
    setupScenarioControls();

    // Setup right panel tabs
    setupRightPanelTabs();

    // Start clock
    updateClock();
    setInterval(updateClock, 1000);

    // Connect WebSocket
    connectWebSocket();
  }

  /**
   * Connect to WebSocket server
   */
  function connectWebSocket() {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    ws = new WebSocket(`${protocol}//${window.location.host}`);

    ws.onopen = () => {
      console.log('[Sentinel] WebSocket connected');
    };

    ws.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data);
        handleMessage(message);
      } catch (e) {
        console.error('[Sentinel] Parse error:', e);
      }
    };

    ws.onclose = () => {
      console.log('[Sentinel] WebSocket disconnected, reconnecting...');
      clearTimeout(reconnectTimer);
      reconnectTimer = setTimeout(connectWebSocket, 2000);
    };

    ws.onerror = (err) => {
      console.error('[Sentinel] WebSocket error');
    };
  }

  /**
   * Handle incoming WebSocket messages
   */
  function handleMessage(message) {
    switch (message.type) {
      case 'initial':
        handleInitialData(message.data);
        break;
      case 'tick':
        handleTick(message.data);
        break;
      case 'scenario-start':
        handleScenarioStart(message.data);
        break;
      case 'scenario-reset':
        handleScenarioReset();
        break;
      case 'incident-resolved':
        // Refresh situation room if active
        break;
    }
  }

  /**
   * Handle initial data payload
   */
  function handleInitialData(data) {
    latestRiskData = data.riskAssessment;
    latestSensorData = data.sensorData;

    // Update all components
    updateDashboard(data.riskAssessment, data.sensorData);
    Agents.update(data.agentActivity || []);
    if (data.compliance) Compliance.update(data.compliance);
    Alerts.updateResponseStatus(data.responseStatus);
  }

  /**
   * Handle regular tick updates
   */
  function handleTick(data) {
    latestRiskData = data.riskAssessment;
    latestSensorData = data.sensorData;

    // Update dashboard
    updateDashboard(data.riskAssessment, data.sensorData);

    // Update agents
    Agents.update(data.agentActivity);

    // Process response actions (alerts, incidents)
    Alerts.processResponseActions(data.responseActions);

    // Update compliance periodically
    if (data.compliance) Compliance.update(data.compliance);

    // Update response status
    Alerts.updateResponseStatus(data.responseStatus);

    // Update shift changeover banner
    updateChangeoverBanner(data.sensorData.shift);
  }

  /**
   * Update dashboard with new data
   */
  function updateDashboard(riskAssessment, sensorData) {
    if (!riskAssessment) return;

    // Update plant map
    PlantMap.update(riskAssessment, sensorData);

    // Update header plant status
    const overall = riskAssessment.overall;
    if (overall) {
      const statusEl = document.getElementById('plant-status');
      const statusText = document.getElementById('plant-status-text');
      const riskValue = document.getElementById('header-risk-value');

      if (statusEl) statusEl.setAttribute('data-level', overall.level);
      if (statusText) statusText.textContent = overall.level;
      if (riskValue) {
        Charts.animateCounter(riskValue, overall.score, 400);
        riskValue.style.color = Charts.getRiskColor(overall.score);
      }
    }

    // Update impact counter
    const totalRules = riskAssessment.zones.reduce((sum, z) => sum + z.triggeredRules.length, 0);
    const rulesEl = document.getElementById('rules-triggered-value');
    if (rulesEl) Charts.animateCounter(rulesEl, totalRules, 300);

    // Update lead time
    const maxLeadTime = riskAssessment.zones.reduce((max, z) => {
      if (z.leadTime && z.leadTime.minutes > max) return z.leadTime.minutes;
      return max;
    }, 0);
    const leadEl = document.getElementById('lead-time-value');
    if (leadEl) {
      if (maxLeadTime > 0) {
        Charts.animateCounter(leadEl, maxLeadTime, 300);
      } else {
        leadEl.textContent = '--';
      }
    }
  }

  /**
   * Update shift changeover banner
   */
  function updateChangeoverBanner(shift) {
    const banner = document.getElementById('changeover-banner');
    if (banner && shift) {
      banner.classList.toggle('active', shift.changeover);
    }
  }

  /**
   * Setup navigation tabs
   */
  function setupNavigation() {
    document.querySelectorAll('.nav-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        const view = tab.dataset.view;
        switchView(view);

        // Update active tab
        document.querySelectorAll('.nav-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
      });
    });
  }

  /**
   * Switch between views
   */
  function switchView(view) {
    currentView = view;

    const dashboardView = document.getElementById('dashboard-view');
    const complianceView = document.getElementById('compliance-view');
    const situationView = document.getElementById('situation-room-view');
    const leftPanel = document.getElementById('left-panel');
    const rightPanel = document.getElementById('right-panel');

    // Hide all
    if (dashboardView) dashboardView.style.display = 'none';
    if (complianceView) complianceView.classList.remove('active');
    if (situationView) situationView.classList.remove('active');

    // Show selected
    switch (view) {
      case 'dashboard':
        if (dashboardView) dashboardView.style.display = 'flex';
        if (leftPanel) leftPanel.style.display = 'flex';
        if (rightPanel) rightPanel.style.display = 'flex';
        break;
      case 'compliance':
        if (complianceView) complianceView.classList.add('active');
        if (leftPanel) leftPanel.style.display = 'none';
        if (rightPanel) rightPanel.style.display = 'none';
        // Refresh compliance data
        if (latestSensorData) {
          fetch('/api/compliance').then(r => r.json()).then(data => Compliance.update(data));
        }
        break;
      case 'situation':
        if (situationView) situationView.classList.add('active');
        if (leftPanel) leftPanel.style.display = 'none';
        if (rightPanel) rightPanel.style.display = 'none';
        break;
    }
  }

  /**
   * Setup right panel tabs
   */
  function setupRightPanelTabs() {
    document.querySelectorAll('.right-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        const tabId = tab.dataset.tab;

        // Update active tab
        document.querySelectorAll('.right-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');

        // Show corresponding content
        document.querySelectorAll('.right-panel-content .tab-content').forEach(c => c.classList.remove('active'));
        const content = document.getElementById(`${tabId}-tab`);
        if (content) content.classList.add('active');
      });
    });
  }

  /**
   * Setup command bar
   */
  function setupCommandBar() {
    const input = document.getElementById('command-input');
    if (!input) return;

    input.addEventListener('keydown', async (e) => {
      if (e.key === 'Enter') {
        const command = input.value.trim();
        if (!command) return;

        try {
          const response = await fetch('/api/command', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ command })
          });

          const result = await response.json();
          handleCommandResult(result);
        } catch (err) {
          console.error('Command error:', err);
        }

        input.value = '';
      }
    });
  }

  /**
   * Handle command result
   */
  function handleCommandResult(result) {
    switch (result.type) {
      case 'filter':
        if (result.zones && result.zones.length > 0) {
          PlantMap.highlightZones(result.zones);
        }
        showCommandFeedback(result.message);
        break;
      case 'focus-zone':
        PlantMap.selectZone(result.zoneId);
        showCommandFeedback(result.message);
        break;
      case 'show-alerts':
        showCommandFeedback(result.message);
        break;
      case 'show-compliance':
        switchView('compliance');
        document.querySelectorAll('.nav-tab').forEach(t => t.classList.remove('active'));
        document.getElementById('nav-compliance')?.classList.add('active');
        break;
      case 'reset':
        document.querySelectorAll('.zone-shape').forEach(shape => {
          shape.style.opacity = '1';
          shape.style.filter = 'url(#zone-glow)';
        });
        showCommandFeedback(result.message);
        break;
      case 'chat':
        // Show response in chat
        Chat.addMessage('assistant', result.answer, result.citations);
        // Switch to chat tab
        const chatTab = document.querySelector('[data-tab="chat"]');
        if (chatTab) chatTab.click();
        break;
    }
  }

  /**
   * Show command feedback toast
   */
  function showCommandFeedback(message) {
    Alerts.showToast({
      level: 'ELEVATED',
      zoneName: 'Command',
      title: message,
      timestamp: Date.now(),
      score: '--'
    });
  }

  /**
   * Setup scenario injection buttons
   */
  function setupScenarioControls() {
    document.querySelectorAll('.scenario-btn[data-scenario]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const scenarioId = btn.dataset.scenario;
        if (scenarioActive) return;

        try {
          const response = await fetch('/api/scenario/inject', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ scenarioId })
          });

          await response.json();
        } catch (err) {
          console.error('Scenario inject error:', err);
        }
      });
    });

    // Reset button
    const resetBtn = document.getElementById('reset-btn');
    if (resetBtn) {
      resetBtn.addEventListener('click', async () => {
        try {
          await fetch('/api/scenario/reset', { method: 'POST' });
        } catch (err) {
          console.error('Reset error:', err);
        }
      });
    }
  }

  /**
   * Handle scenario start
   */
  function handleScenarioStart(data) {
    scenarioActive = true;

    // Update scenario buttons
    document.querySelectorAll('.scenario-btn[data-scenario]').forEach(btn => {
      if (btn.dataset.scenario === data.scenarioId) {
        btn.classList.add('active');
        btn.textContent = '⏺ ' + btn.textContent.slice(2);
      } else {
        btn.style.opacity = '0.5';
        btn.style.pointerEvents = 'none';
      }
    });

    // Show reset button
    const resetBtn = document.getElementById('reset-btn');
    if (resetBtn) resetBtn.style.display = 'inline-block';

    // Ensure we're on dashboard view
    switchView('dashboard');
    document.querySelectorAll('.nav-tab').forEach(t => t.classList.remove('active'));
    document.getElementById('nav-dashboard')?.classList.add('active');

    // Show scenario feedback
    showCommandFeedback(`Scenario injected: ${data.description}`);
  }

  /**
   * Handle scenario reset
   */
  function handleScenarioReset() {
    scenarioActive = false;

    // Reset scenario buttons
    document.querySelectorAll('.scenario-btn[data-scenario]').forEach(btn => {
      btn.classList.remove('active');
      btn.style.opacity = '1';
      btn.style.pointerEvents = 'auto';
    });

    // Reset button text
    const btns = document.querySelectorAll('.scenario-btn[data-scenario]');
    const labels = ['💥 Coke Oven Spike', '🚨 Confined Space', '⚠️ Pressure Cascade'];
    btns.forEach((btn, i) => { if (labels[i]) btn.textContent = labels[i]; });

    // Hide reset button
    const resetBtn = document.getElementById('reset-btn');
    if (resetBtn) resetBtn.style.display = 'none';

    // Dismiss any active overlays
    const criticalOverlay = document.getElementById('critical-alert-overlay');
    if (criticalOverlay) criticalOverlay.classList.remove('active');

    const trailOverlay = document.getElementById('reasoning-trail-overlay');
    if (trailOverlay) trailOverlay.classList.remove('active');

    showCommandFeedback('Scenario reset — Normal operations resumed');
  }

  /**
   * Called when a zone is selected on the map
   */
  function onZoneSelected(zoneId) {
    if (latestRiskData && latestSensorData) {
      const zoneRisk = latestRiskData.zones.find(z => z.zoneId === zoneId);
      const zoneSensors = latestSensorData.zones.find(z => z.id === zoneId);
      if (zoneRisk && zoneSensors) {
        PlantMap.showZoneDetail(zoneRisk, zoneSensors);

        // Switch to zone detail tab
        const zoneTab = document.querySelector('[data-tab="zone-detail"]');
        if (zoneTab) zoneTab.click();
      }
    }
  }

  /**
   * Update clock
   */
  function updateClock() {
    const clockEl = document.getElementById('header-clock');
    if (clockEl) {
      const now = new Date();
      clockEl.textContent = now.toLocaleTimeString('en-IN', {
        hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false
      });
    }
  }

  /**
   * Sleep utility
   */
  function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // Public API
  return {
    init,
    onZoneSelected,
    switchView
  };
})();

// ── Start Application ──
document.addEventListener('DOMContentLoaded', () => {
  App.init();
});

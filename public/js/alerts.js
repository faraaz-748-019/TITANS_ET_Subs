/**
 * Sentinel Alerts Module
 * Alert toasts, full-screen critical alert takeover, reasoning trail animation,
 * and situation room (incident timeline + auto-drafted report).
 */

const Alerts = (() => {

  let toasts = [];
  let activeIncident = null;

  /**
   * Initialize alert system
   */
  function init() {
    // Critical alert dismiss handler
    const dismiss = document.getElementById('critical-alert-dismiss');
    if (dismiss) {
      dismiss.addEventListener('click', () => {
        dismissCriticalAlert();
      });
    }

    // Reasoning trail overlay click to close
    const trailOverlay = document.getElementById('reasoning-trail-overlay');
    if (trailOverlay) {
      trailOverlay.addEventListener('click', (e) => {
        if (e.target === trailOverlay) {
          trailOverlay.classList.remove('active');
        }
      });
    }
  }

  /**
   * Process response actions from server
   * @param {Object} responseActions
   */
  function processResponseActions(responseActions) {
    if (!responseActions) return;

    // New alerts → toast notifications
    if (responseActions.newAlerts) {
      responseActions.newAlerts.forEach(alert => {
        showToast(alert);
      });
    }

    // Escalations
    if (responseActions.escalations) {
      responseActions.escalations.forEach(esc => {
        if (esc.toLevel >= 3) {
          // Flash agent cards
          if (typeof Agents !== 'undefined') {
            Agents.flashAgent('Response Orchestrator');
            Agents.flashAgent('Risk Engine');
          }
        }
      });
    }

    // New incidents → critical alert + situation room
    if (responseActions.incidents && responseActions.incidents.length > 0) {
      const incident = responseActions.incidents[0];
      activeIncident = incident;

      // Show reasoning trail first
      showReasoningTrail(incident);

      // Then show critical alert
      setTimeout(() => {
        showCriticalAlert(incident);
      }, 3500);
    }

    // Evacuation alert
    if (responseActions.evacuationAlert) {
      // The evacuation is handled by the critical alert
    }
  }

  /**
   * Show a toast notification
   */
  function showToast(alert) {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.setAttribute('data-level', alert.level);

    const timeStr = new Date(alert.timestamp).toLocaleTimeString('en-IN', {
      hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false
    });

    toast.innerHTML = `
      <div class="toast-header">
        <span class="toast-level ${alert.level}">${alert.level}</span>
        <span class="toast-title">${alert.zoneName}</span>
      </div>
      <div class="toast-body">${alert.title}</div>
      <div class="toast-time">${timeStr} · Score: ${alert.score}/100</div>
    `;

    toast.addEventListener('click', () => {
      // Focus on the zone
      if (typeof PlantMap !== 'undefined') {
        PlantMap.selectZone(alert.zoneId);
      }
      toast.remove();
    });

    container.appendChild(toast);
    toasts.push(toast);

    // Auto-remove after 10 seconds
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(100px)';
      setTimeout(() => toast.remove(), 400);
    }, 10000);

    // Keep max 5 toasts
    while (container.children.length > 5) {
      container.firstElementChild.remove();
    }
  }

  /**
   * Show the reasoning trail animation overlay
   */
  function showReasoningTrail(incident) {
    const overlay = document.getElementById('reasoning-trail-overlay');
    const container = document.getElementById('trail-container');
    if (!overlay || !container) return;

    // Build trail nodes from triggered rules
    const rules = incident.triggeredRules || [];
    const signals = new Set();
    rules.forEach(r => {
      if (r.signals) r.signals.forEach(s => signals.add(s));
    });

    const signalArray = Array.from(signals);
    let html = '';

    signalArray.forEach((signal, i) => {
      html += `
        <div class="trail-node active" style="animation-delay: ${i * 0.5}s">
          <div class="trail-node-icon">${getSignalIcon(signal)}</div>
          <div class="trail-node-label">${signal}</div>
        </div>
      `;

      if (i < signalArray.length - 1) {
        html += `<div class="trail-connector active" style="animation-delay: ${i * 0.5 + 0.3}s"></div>`;
      }
    });

    // Add final risk score node
    html += `
      <div class="trail-connector active" style="animation-delay: ${signalArray.length * 0.5}s"></div>
      <div class="trail-node danger" style="animation-delay: ${signalArray.length * 0.5 + 0.3}s">
        <div class="trail-score">${incident.score}</div>
        <div class="trail-score-label">Risk Score</div>
      </div>
    `;

    container.innerHTML = html;
    overlay.classList.add('active');

    // Auto-close after 3 seconds
    setTimeout(() => {
      overlay.classList.remove('active');
    }, 3500);
  }

  /**
   * Get icon for a signal type
   */
  function getSignalIcon(signal) {
    const icons = {
      'Gas Sensors (CH₄/CO)': '🌡️',
      'Gas Sensors': '🌡️',
      'Hot Work Permit': '🔥',
      'O₂ Sensor': '💨',
      'H₂S Sensor': '☠️',
      'Confined Space Permit': '🚧',
      'Shift Schedule': '🕐',
      'Temperature Sensor': '🌡️',
      'Vibration Sensor': '📳',
      'Pressure Sensor': '⏲️',
      'Permit System': '📋',
      'Maintenance Log': '🔧',
      'Multiple Sensors': '📊',
      'Shift Manning': '👷',
      'Hot Work Permit (Other Zone)': '🔥'
    };
    return icons[signal] || '📡';
  }

  /**
   * Show full-screen critical alert overlay
   */
  function showCriticalAlert(incident) {
    const overlay = document.getElementById('critical-alert-overlay');
    const title = document.getElementById('critical-alert-title');
    const zone = document.getElementById('critical-alert-zone');
    const message = document.getElementById('critical-alert-message');

    if (!overlay) return;

    if (title) title.textContent = 'CRITICAL ALERT';
    if (zone) zone.textContent = incident.zoneName;
    if (message) {
      const primaryRule = incident.triggeredRules && incident.triggeredRules[0];
      message.textContent = primaryRule ?
        primaryRule.explanation :
        `Compound risk score ${incident.score}/100 — Multiple signals converged indicating imminent danger. Emergency response sequence initiated.`;
    }

    overlay.classList.add('active');

    // Update header alerts count
    updateAlertCount();
  }

  /**
   * Dismiss critical alert and enter situation room
   */
  function dismissCriticalAlert() {
    const overlay = document.getElementById('critical-alert-overlay');
    if (overlay) overlay.classList.remove('active');

    // Switch to situation room view
    if (activeIncident) {
      showSituationRoom(activeIncident);
    }
  }

  /**
   * Show situation room with incident timeline and report
   */
  function showSituationRoom(incident) {
    // Activate situation room tab
    const navSituation = document.getElementById('nav-situation');
    if (navSituation) navSituation.click();

    const view = document.getElementById('situation-room-view');
    if (!view) return;

    let html = `
      <div class="situation-room-header">
        <h2 style="font-size:1.2rem;font-weight:700;">Situation Room</h2>
        <span class="situation-badge">🔴 ACTIVE INCIDENT</span>
        <span style="font-family:var(--font-mono);font-size:0.75rem;color:var(--text-muted);margin-left:auto;">${incident.id || 'INC-' + Date.now().toString().slice(-6)}</span>
      </div>

      <h3 style="font-size:0.85rem;font-weight:600;margin-bottom:var(--gap-md);color:var(--text-secondary);">Incident Timeline</h3>
      <div class="timeline">
    `;

    // Timeline events
    if (incident.timeline) {
      incident.timeline.forEach((event, i) => {
        const timeStr = new Date(event.time).toLocaleTimeString('en-IN', {
          hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false
        });

        html += `
          <div class="timeline-event" style="animation-delay: ${i * 0.2}s">
            <div class="timeline-time">${timeStr}</div>
            <div class="timeline-dot-container">
              <div class="timeline-dot ${event.severity || event.type}"></div>
              ${i < incident.timeline.length - 1 ? '<div class="timeline-line"></div>' : ''}
            </div>
            <div>
              <div class="timeline-content">${event.description}</div>
              <div class="timeline-source">${event.source}</div>
            </div>
          </div>
        `;
      });
    }

    html += `</div>`;

    // Auto-drafted incident report
    if (incident.report) {
      const r = incident.report;
      html += `
        <div class="incident-report-card">
          <div class="report-title">📄 ${r.title}</div>
          <div style="font-size:0.65rem;color:var(--text-muted);margin-bottom:var(--gap-md);font-family:var(--font-mono);">
            Ref: ${r.reference} · Generated: ${r.generatedAt} · ${r.generatedBy}
          </div>

          <div class="report-section">
            <div class="report-section-title">Summary</div>
            <div class="report-section-content">${r.sections.summary}</div>
          </div>

          <div class="report-section">
            <div class="report-section-title">Detection Method</div>
            <div class="report-section-content">${r.sections.detectionMethod}</div>
          </div>

          <div class="report-section">
            <div class="report-section-title">Sensor Readings at Detection</div>
            <div class="report-section-content">${r.sections.sensorReadings}</div>
          </div>

          <div class="report-section">
            <div class="report-section-title">Compound Rules Triggered</div>
            <div class="report-section-content">${r.sections.compoundRules}</div>
          </div>

          <div class="report-section">
            <div class="report-section-title">Lead Time Advantage</div>
            <div class="report-section-content">${r.sections.leadTimeAdvantage}</div>
          </div>

          <div class="report-section">
            <div class="report-section-title">Immediate Actions Required</div>
            <div class="report-section-content">${r.sections.immediateActions}</div>
          </div>

          <div class="report-section">
            <div class="report-section-title">Status</div>
            <div class="report-section-content" style="color:var(--elevated);">${r.sections.status}</div>
          </div>
        </div>
      `;
    }

    view.innerHTML = html;
    view.classList.add('active');
  }

  /**
   * Update alert count in header
   */
  function updateAlertCount() {
    const countEl = document.getElementById('alerts-count-num');
    const container = document.getElementById('header-alerts-count');
    const toastContainer = document.getElementById('toast-container');

    if (countEl && toastContainer) {
      const count = toastContainer.children.length;
      countEl.textContent = count;
      if (container) {
        container.classList.toggle('has-alerts', count > 0);
      }
    }
  }

  /**
   * Update response status display
   */
  function updateResponseStatus(responseStatus) {
    if (!responseStatus) return;

    // Update alert count
    const countEl = document.getElementById('alerts-count-num');
    const container = document.getElementById('header-alerts-count');
    if (countEl) {
      const count = responseStatus.recentAlerts ? responseStatus.recentAlerts.length : 0;
      countEl.textContent = count;
      if (container) container.classList.toggle('has-alerts', count > 0);
    }

    // If there's an active incident, update situation room
    if (responseStatus.activeIncidents && responseStatus.activeIncidents.length > 0) {
      activeIncident = responseStatus.activeIncidents[0];
    }
  }

  return {
    init,
    processResponseActions,
    showToast,
    showReasoningTrail,
    showSituationRoom,
    updateResponseStatus,
    dismissCriticalAlert
  };
})();

/**
 * Sentinel Compliance Module
 * Compliance dashboard with checklist grid and audit evidence export.
 */

const Compliance = (() => {

  /**
   * Update compliance dashboard
   * @param {Object} compliance - Compliance assessment from server
   */
  function update(compliance) {
    if (!compliance) return;

    const view = document.getElementById('compliance-view');
    if (!view) return;

    const s = compliance.summary;
    const statusColor = compliance.overallStatus === 'COMPLIANT' ? 'var(--safe)' :
                        compliance.overallStatus === 'CONDITIONAL' ? 'var(--elevated)' : 'var(--critical)';

    let html = `
      <div class="compliance-header">
        <div class="compliance-score-display">
          <div>
            <h2 style="font-size:1.2rem;font-weight:700;margin-bottom:4px;">Regulatory Compliance</h2>
            <div style="font-size:0.75rem;color:${statusColor};font-weight:600;">${compliance.overallStatus}</div>
          </div>
          <div style="text-align:center;">
            <div style="font-family:var(--font-mono);font-size:2.5rem;font-weight:800;color:${statusColor};">${s.score}%</div>
            <div style="font-size:0.65rem;color:var(--text-muted);text-transform:uppercase;letter-spacing:1px;">Score</div>
          </div>
        </div>
        <button class="export-btn" id="export-audit-btn">📄 Export Audit Summary</button>
      </div>

      <div class="compliance-stats">
        <div class="comp-stat pass">
          <div class="stat-num">${s.pass}</div>
          <div class="stat-txt">Pass</div>
        </div>
        <div class="comp-stat fail">
          <div class="stat-num">${s.fail}</div>
          <div class="stat-txt">Fail</div>
        </div>
        <div class="comp-stat warning">
          <div class="stat-num">${s.warning}</div>
          <div class="stat-txt">Warning</div>
        </div>
        <div class="comp-stat na">
          <div class="stat-num">${s.na}</div>
          <div class="stat-txt">N/A</div>
        </div>
      </div>

      <div class="compliance-grid">
    `;

    // Group by category
    const categories = {};
    compliance.items.forEach(item => {
      if (!categories[item.category]) categories[item.category] = [];
      categories[item.category].push(item);
    });

    Object.entries(categories).forEach(([category, items]) => {
      html += `<div style="font-size:0.7rem;font-weight:600;color:var(--text-muted);padding:12px 0 6px;text-transform:uppercase;letter-spacing:1.5px;border-bottom:1px solid var(--border-subtle);margin-bottom:8px;">${category}</div>`;

      items.forEach(item => {
        const statusClass = item.status.toLowerCase();
        const statusIcon = item.status === 'PASS' ? '✓' : item.status === 'FAIL' ? '✗' : item.status === 'WARNING' ? '⚠' : '○';

        html += `
          <div class="compliance-item">
            <div class="status-icon ${statusClass}">${statusIcon}</div>
            <div class="item-info">
              <div class="item-req">${item.requirement}</div>
              <div class="item-reg">${item.regulation} · ${item.id}</div>
            </div>
            <div class="item-detail">${item.detail}</div>
          </div>
        `;
      });
    });

    html += `</div>`;
    view.innerHTML = html;

    // Export button handler
    const exportBtn = document.getElementById('export-audit-btn');
    if (exportBtn) {
      exportBtn.addEventListener('click', () => exportAuditSummary());
    }
  }

  /**
   * Export audit evidence summary
   */
  async function exportAuditSummary() {
    try {
      const response = await fetch('/api/compliance/audit-summary');
      const data = await response.json();

      // Create downloadable file
      const blob = new Blob([data.text], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `sentinel_audit_summary_${new Date().toISOString().slice(0, 10)}.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      // Flash the compliance agent
      if (typeof Agents !== 'undefined') {
        Agents.flashAgent('Compliance Auditor');
      }
    } catch (error) {
      console.error('Export failed:', error);
    }
  }

  return { update, exportAuditSummary };
})();

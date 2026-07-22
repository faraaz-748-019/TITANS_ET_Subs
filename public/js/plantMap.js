/**
 * Sentinel Plant Map Module
 * Animated SVG plant schematic with live risk heatmap coloring.
 */

const PlantMap = (() => {
  let selectedZone = null;
  let zoneData = {};

  /**
   * Initialize map interactions
   */
  function init() {
    // Zone click handlers
    document.querySelectorAll('.zone-group').forEach(group => {
      group.addEventListener('click', () => {
        const zoneId = group.dataset.zone;
        selectZone(zoneId);
      });

      group.addEventListener('mouseenter', () => {
        const shape = group.querySelector('.zone-shape');
        if (shape) shape.style.strokeWidth = '2.5';
      });

      group.addEventListener('mouseleave', () => {
        const shape = group.querySelector('.zone-shape');
        if (shape) shape.style.strokeWidth = '1.5';
      });
    });
  }

  /**
   * Update map with new risk data
   * @param {Object} riskAssessment - Risk assessment from server
   * @param {Object} sensorData - Sensor data from server
   */
  function update(riskAssessment, sensorData) {
    if (!riskAssessment || !riskAssessment.zones) return;

    riskAssessment.zones.forEach(zone => {
      zoneData[zone.zoneId] = zone;

      const zoneNum = zone.zoneId.replace('zone-', '');
      const shape = document.getElementById(`zone-shape-${zoneNum}`);
      const riskLabel = document.getElementById(`zone-risk-${zoneNum}`);

      if (shape) {
        // Smooth fill color transition
        const fill = Charts.getRiskFill(zone.score);
        shape.style.transition = 'fill 0.8s ease, stroke 0.5s ease';
        shape.setAttribute('fill', fill);

        // Stroke color based on risk
        const strokeColor = Charts.getRiskColor(zone.score);
        shape.setAttribute('stroke', strokeColor);

        // Pulsing animation for high risk
        if (zone.score >= 65) {
          shape.style.animation = `zoneGlow ${zone.score >= 85 ? '0.8s' : '1.5s'} ease-in-out infinite`;
        } else {
          shape.style.animation = 'none';
        }
      }

      if (riskLabel) {
        riskLabel.textContent = zone.score;
        riskLabel.setAttribute('fill', Charts.getRiskColor(zone.score));
        riskLabel.style.fontSize = zone.score >= 65 ? '16px' : '12px';
        riskLabel.style.fontWeight = zone.score >= 65 ? '900' : '700';
      }
    });

    // Update dynamic layer (permits, workers)
    updateDynamicLayer(sensorData);

    // Update selected zone detail if one is selected
    if (selectedZone) {
      const zoneRisk = riskAssessment.zones.find(z => z.zoneId === selectedZone);
      const zoneSensors = sensorData.zones.find(z => z.id === selectedZone);
      if (zoneRisk && zoneSensors) {
        showZoneDetail(zoneRisk, zoneSensors);
      }
    }
  }

  /**
   * Update dynamic layer with permits and worker markers
   */
  function updateDynamicLayer(sensorData) {
    const layer = document.getElementById('svg-dynamic-layer');
    if (!layer) return;
    layer.innerHTML = '';

    if (!sensorData || !sensorData.zones) return;

    const zoneCenters = {
      'zone-1': { x: 190, y: 150 },
      'zone-2': { x: 510, y: 150 },
      'zone-3': { x: 160, y: 360 },
      'zone-4': { x: 190, y: 530 },
      'zone-5': { x: 785, y: 300 },
      'zone-6': { x: 510, y: 510 }
    };

    sensorData.zones.forEach(zone => {
      const center = zoneCenters[zone.id];
      if (!center) return;

      // Permit markers
      zone.activePermits.forEach((permit, i) => {
        const offsetX = (i - zone.activePermits.length / 2) * 22;
        const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        text.setAttribute('class', 'permit-marker');
        text.setAttribute('x', center.x + offsetX);
        text.setAttribute('y', center.y - 40);
        text.textContent = permit.icon;
        text.style.animationDelay = `${i * 0.3}s`;
        layer.appendChild(text);
      });

      // Worker dots
      const workerCount = Math.min(zone.workerCount, 6);
      for (let i = 0; i < workerCount; i++) {
        const angle = (i / workerCount) * Math.PI * 2;
        const r = 25 + Math.random() * 15;
        const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        circle.setAttribute('class', 'worker-dot');
        circle.setAttribute('cx', center.x + Math.cos(angle) * r);
        circle.setAttribute('cy', center.y + Math.sin(angle) * r + 10);
        circle.setAttribute('r', '3');
        circle.style.animationDelay = `${i * 0.5}s`;
        layer.appendChild(circle);
      }
    });
  }

  /**
   * Select a zone and show its detail panel
   */
  function selectZone(zoneId) {
    selectedZone = zoneId;

    // Highlight selected zone
    document.querySelectorAll('.zone-shape').forEach(shape => {
      shape.style.strokeWidth = '1.5';
    });
    const zoneNum = zoneId.replace('zone-', '');
    const shape = document.getElementById(`zone-shape-${zoneNum}`);
    if (shape) shape.style.strokeWidth = '3';

    // Trigger detail panel update
    if (typeof App !== 'undefined' && App.onZoneSelected) {
      App.onZoneSelected(zoneId);
    }
  }

  /**
   * Show zone detail in the right panel
   * @param {Object} zoneRisk - Risk assessment for this zone
   * @param {Object} zoneSensors - Sensor data for this zone
   */
  function showZoneDetail(zoneRisk, zoneSensors) {
    const placeholder = document.getElementById('zone-detail-placeholder');
    const content = document.getElementById('zone-detail-content');
    if (placeholder) placeholder.style.display = 'none';
    if (!content) return;
    content.style.display = 'block';

    const color = Charts.getRiskColor(zoneRisk.score);
    const sensorKeys = ['h2s', 'co', 'ch4', 'o2', 'temperature', 'vibration', 'pressure'];
    const sensorLabels = {
      h2s: 'H₂S', co: 'CO', ch4: 'CH₄', o2: 'O₂',
      temperature: 'Temp', vibration: 'Vibration', pressure: 'Pressure'
    };
    const trendIcons = { rising: '↑', falling: '↓', stable: '→' };

    let html = `
      <div class="zone-detail-header">
        <div>
          <div class="zone-detail-name">${zoneRisk.zoneName}</div>
          <div style="font-size:0.7rem;color:var(--text-muted);margin-top:2px;">${zoneRisk.level} Risk</div>
        </div>
        <div class="zone-detail-score" style="color:${color}">${zoneRisk.score}</div>
      </div>

      <div class="sensor-grid">
    `;

    sensorKeys.forEach(key => {
      const sensor = zoneSensors.sensors[key];
      if (!sensor) return;
      const sColor = sensor.status === 'danger' ? 'var(--critical)' :
                     sensor.status === 'alarm' ? 'var(--elevated)' : 'var(--text-primary)';
      const trendClass = sensor.trend || 'stable';
      const sparkId = `spark-${zoneRisk.zoneId}-${key}`;

      html += `
        <div class="sensor-item" data-status="${sensor.status}">
          <div class="sensor-name">${sensorLabels[key]}</div>
          <div class="sensor-value" style="color:${sColor}">${sensor.value}<span class="sensor-unit">${sensor.unit}</span></div>
          <div class="sensor-trend ${trendClass}">${trendIcons[trendClass] || '→'} ${trendClass}</div>
          <canvas class="sensor-sparkline" id="${sparkId}" width="120" height="24"></canvas>
        </div>
      `;
    });

    html += `</div>`;

    // Active permits
    if (zoneSensors.activePermits && zoneSensors.activePermits.length > 0) {
      html += `<div class="reasoning-title">Active Permits</div>`;
      zoneSensors.activePermits.forEach(p => {
        html += `
          <div class="reasoning-node" data-severity="ELEVATED" style="animation-delay: 0s; opacity:1; transform:none;">
            <span class="node-icon">${p.icon}</span>
            <div>
              <strong>${p.typeName}</strong> (${p.id})<br>
              <span style="color:var(--text-muted);font-size:0.65rem;">Worker: ${p.worker} · Issuer: ${p.issuer}</span>
              ${p.description ? `<br><span style="color:var(--text-muted);font-size:0.65rem;">${p.description}</span>` : ''}
            </div>
          </div>
        `;
      });
    }

    // Reasoning trail
    if (zoneRisk.triggeredRules && zoneRisk.triggeredRules.length > 0) {
      html += `<div class="reasoning-section">
        <div class="reasoning-title">Risk Reasoning Trail</div>
        <div class="reasoning-trail">`;

      zoneRisk.triggeredRules.forEach((rule, i) => {
        html += `
          <div class="reasoning-node" data-severity="${rule.severity}" style="animation-delay: ${i * 0.15}s">
            <span class="node-icon">${rule.severity === 'CRITICAL' ? '🔴' : rule.severity === 'HIGH' ? '🟠' : '🟡'}</span>
            <div>
              <strong>${rule.name}</strong> (+${rule.score})<br>
              <span style="font-size:0.65rem;">${rule.explanation}</span>
            </div>
          </div>
        `;
        if (i < zoneRisk.triggeredRules.length - 1) {
          html += `<div class="reasoning-connector"></div>`;
        }
      });

      html += `</div></div>`;
    }

    // Lead time advantage
    if (zoneRisk.leadTime) {
      html += `
        <div style="margin-top:var(--gap-md);padding:10px;background:rgba(56,189,248,0.05);border:1px solid rgba(56,189,248,0.15);border-radius:var(--radius-sm);">
          <div style="font-size:0.65rem;color:var(--accent-cyan);font-weight:600;margin-bottom:4px;">⏱ EARLY DETECTION ADVANTAGE</div>
          <div style="font-size:0.7rem;color:var(--text-secondary);line-height:1.5;">${zoneRisk.leadTime.description}</div>
          <div style="font-family:var(--font-mono);font-size:1.1rem;font-weight:700;color:var(--accent-cyan);margin-top:6px;">+${zoneRisk.leadTime.minutes} min</div>
        </div>
      `;
    }

    content.innerHTML = html;

    // Draw sparklines after DOM update
    requestAnimationFrame(() => {
      sensorKeys.forEach(key => {
        const sensor = zoneSensors.sensors[key];
        if (!sensor || !sensor.history) return;
        const sparkCanvas = document.getElementById(`spark-${zoneRisk.zoneId}-${key}`);
        if (sparkCanvas) {
          sparkCanvas.width = sparkCanvas.offsetWidth * 2;
          sparkCanvas.height = sparkCanvas.offsetHeight * 2;
          sparkCanvas.style.width = sparkCanvas.offsetWidth + 'px';
          sparkCanvas.style.height = sparkCanvas.offsetHeight + 'px';
          const sColor = sensor.status === 'danger' ? '#ef4444' :
                        sensor.status === 'alarm' ? '#f59e0b' : '#10b981';
          Charts.drawSparkline(sparkCanvas, sensor.history, sColor, sensor.alarmHigh);
        }
      });
    });
  }

  /**
   * Focus/highlight specific zones (for command bar filtering)
   */
  function highlightZones(zoneIds) {
    document.querySelectorAll('.zone-shape').forEach(shape => {
      const zoneId = shape.closest('.zone-group')?.dataset.zone;
      if (zoneIds.includes(zoneId)) {
        shape.style.stroke = '#22d3ee';
        shape.style.strokeWidth = '3';
        shape.style.filter = 'drop-shadow(0 0 10px rgba(34, 211, 238, 0.4))';
      } else {
        shape.style.opacity = '0.3';
      }
    });

    // Auto-reset after 5 seconds
    setTimeout(() => {
      document.querySelectorAll('.zone-shape').forEach(shape => {
        shape.style.opacity = '1';
        shape.style.filter = 'url(#zone-glow)';
        shape.style.strokeWidth = '1.5';
      });
    }, 5000);
  }

  /**
   * Get currently selected zone
   */
  function getSelectedZone() {
    return selectedZone;
  }

  return {
    init,
    update,
    selectZone,
    showZoneDetail,
    highlightZones,
    getSelectedZone
  };
})();

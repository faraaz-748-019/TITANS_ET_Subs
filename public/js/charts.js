/**
 * Sentinel Charts Module
 * Lightweight canvas-based gauges, sparklines, and animated counters.
 */

const Charts = (() => {

  /**
   * Draw a circular gauge (risk score)
   * @param {HTMLCanvasElement} canvas
   * @param {number} value - 0-100
   * @param {string} color
   */
  function drawGauge(canvas, value, color) {
    const ctx = canvas.getContext('2d');
    const size = canvas.width;
    const center = size / 2;
    const radius = center - 8;
    const lineWidth = 6;

    ctx.clearRect(0, 0, size, size);

    // Background arc
    ctx.beginPath();
    ctx.arc(center, center, radius, -Math.PI * 0.75, Math.PI * 0.75);
    ctx.strokeStyle = 'rgba(255,255,255,0.05)';
    ctx.lineWidth = lineWidth;
    ctx.lineCap = 'round';
    ctx.stroke();

    // Value arc
    const totalAngle = Math.PI * 1.5;
    const valueAngle = (value / 100) * totalAngle;
    ctx.beginPath();
    ctx.arc(center, center, radius, -Math.PI * 0.75, -Math.PI * 0.75 + valueAngle);
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.lineCap = 'round';
    ctx.stroke();

    // Center text
    ctx.fillStyle = color;
    ctx.font = `bold ${Math.round(size * 0.3)}px "JetBrains Mono", monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(Math.round(value), center, center - 4);

    ctx.fillStyle = 'rgba(148, 163, 184, 0.6)';
    ctx.font = `${Math.round(size * 0.1)}px "Inter", sans-serif`;
    ctx.fillText('RISK', center, center + size * 0.15);
  }

  /**
   * Draw a sparkline chart
   * @param {HTMLCanvasElement} canvas
   * @param {Array<number>} data
   * @param {string} color
   * @param {number} [alarmThreshold]
   */
  function drawSparkline(canvas, data, color, alarmThreshold = null) {
    if (!data || data.length < 2) return;

    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    const padding = 2;

    ctx.clearRect(0, 0, w, h);

    const min = Math.min(...data) * 0.95;
    const max = Math.max(...data) * 1.05 || 1;
    const range = max - min || 1;

    // Alarm threshold line
    if (alarmThreshold !== null && alarmThreshold >= min && alarmThreshold <= max) {
      const y = h - padding - ((alarmThreshold - min) / range) * (h - padding * 2);
      ctx.strokeStyle = 'rgba(239, 68, 68, 0.3)';
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Line
    const stepX = (w - padding * 2) / (data.length - 1);
    ctx.beginPath();
    data.forEach((val, i) => {
      const x = padding + i * stepX;
      const y = h - padding - ((val - min) / range) * (h - padding * 2);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Fill gradient
    const lastX = padding + (data.length - 1) * stepX;
    const lastY = h - padding - ((data[data.length - 1] - min) / range) * (h - padding * 2);
    ctx.lineTo(lastX, h);
    ctx.lineTo(padding, h);
    ctx.closePath();

    const gradient = ctx.createLinearGradient(0, 0, 0, h);
    gradient.addColorStop(0, color.replace(')', ', 0.15)').replace('rgb', 'rgba'));
    gradient.addColorStop(1, 'transparent');
    ctx.fillStyle = gradient;
    ctx.fill();

    // End dot
    ctx.beginPath();
    ctx.arc(lastX, lastY, 2.5, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  }

  /**
   * Animate a number counter
   * @param {HTMLElement} element
   * @param {number} target
   * @param {number} [duration=600]
   * @param {string} [suffix='']
   */
  function animateCounter(element, target, duration = 600, suffix = '') {
    const start = parseFloat(element.textContent) || 0;
    const diff = target - start;
    if (Math.abs(diff) < 0.5) {
      element.textContent = Math.round(target) + suffix;
      return;
    }
    const startTime = performance.now();

    function tick(now) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
      const current = start + diff * eased;
      element.textContent = Math.round(current) + suffix;
      if (progress < 1) requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
  }

  /**
   * Get risk color based on score or level
   */
  function getRiskColor(scoreOrLevel) {
    if (typeof scoreOrLevel === 'string') {
      const map = {
        'SAFE': '#10b981',
        'GUARDED': '#06b6d4',
        'ELEVATED': '#f59e0b',
        'HIGH': '#f97316',
        'CRITICAL': '#ef4444',
        'EMERGENCY': '#dc2626'
      };
      return map[scoreOrLevel] || '#10b981';
    }
    const score = scoreOrLevel;
    if (score >= 85) return '#ef4444';
    if (score >= 65) return '#f97316';
    if (score >= 40) return '#f59e0b';
    if (score >= 20) return '#06b6d4';
    return '#10b981';
  }

  /**
   * Get risk fill color for SVG zones (with transparency)
   */
  function getRiskFill(score) {
    if (score >= 85) return 'rgba(239, 68, 68, 0.2)';
    if (score >= 65) return 'rgba(249, 115, 22, 0.15)';
    if (score >= 40) return 'rgba(245, 158, 11, 0.12)';
    if (score >= 20) return 'rgba(6, 182, 212, 0.08)';
    return 'rgba(16, 185, 129, 0.06)';
  }

  /**
   * Get risk level from score
   */
  function getRiskLevel(score) {
    if (score >= 85) return 'CRITICAL';
    if (score >= 65) return 'HIGH';
    if (score >= 40) return 'ELEVATED';
    if (score >= 20) return 'GUARDED';
    return 'SAFE';
  }

  return {
    drawGauge,
    drawSparkline,
    animateCounter,
    getRiskColor,
    getRiskFill,
    getRiskLevel
  };
})();

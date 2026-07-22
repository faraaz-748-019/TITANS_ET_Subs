/**
 * Sentinel Response Orchestrator
 * Manages emergency response sequences: alert escalation, incident timelines,
 * auto-drafted reports, and evacuation coordination.
 */

const { v4: uuidv4 } = require('uuid');

// ── State ──
let activeIncidents = [];
let alertHistory = [];
let escalationState = {};

const ESCALATION_LEVELS = [
  { level: 0, name: 'NORMAL', color: '#10b981', description: 'All systems operating within normal parameters' },
  { level: 1, name: 'GUARDED', color: '#06b6d4', description: 'Minor deviations detected — monitoring enhanced' },
  { level: 2, name: 'ELEVATED', color: '#f59e0b', description: 'Compound risk factors identified — increased vigilance' },
  { level: 3, name: 'HIGH', color: '#f97316', description: 'Significant risk — prepare response teams' },
  { level: 4, name: 'CRITICAL', color: '#ef4444', description: 'Imminent danger — initiate emergency protocols' },
  { level: 5, name: 'EMERGENCY', color: '#dc2626', description: 'Active emergency — full response activated' }
];

/**
 * Process risk assessment and trigger appropriate responses
 * @param {Object} riskAssessment - Output from riskEngine.assessPlantRisk()
 * @returns {Object} Response actions (alerts, incidents, evacuation)
 */
function processRiskAssessment(riskAssessment) {
  const actions = {
    newAlerts: [],
    escalations: [],
    incidents: [],
    evacuationAlert: null,
    agentActivity: []
  };

  riskAssessment.zones.forEach(zone => {
    const prevState = escalationState[zone.zoneId] || { level: 0, lastAlertTime: 0 };
    const currentLevel = scoreToLevel(zone.score);

    // Check for escalation
    if (currentLevel > prevState.level) {
      const escalation = {
        zoneId: zone.zoneId,
        zoneName: zone.zoneName,
        fromLevel: prevState.level,
        toLevel: currentLevel,
        levelName: ESCALATION_LEVELS[currentLevel].name,
        color: ESCALATION_LEVELS[currentLevel].color,
        description: ESCALATION_LEVELS[currentLevel].description,
        score: zone.score,
        timestamp: Date.now()
      };
      actions.escalations.push(escalation);

      // Generate alert if significant escalation
      if (currentLevel >= 2 && Date.now() - prevState.lastAlertTime > 10000) {
        const alert = generateAlert(zone, currentLevel);
        actions.newAlerts.push(alert);
        alertHistory.push(alert);
        prevState.lastAlertTime = Date.now();

        actions.agentActivity.push({
          agent: 'Response Orchestrator',
          action: `Alert generated for ${zone.zoneName}: ${alert.title}`,
          type: 'alert'
        });
      }
    }

    // Check for critical threshold — trigger incident
    if (zone.score >= 85 && !activeIncidents.find(i => i.zoneId === zone.zoneId && !i.resolved)) {
      const incident = createIncident(zone, riskAssessment);
      activeIncidents.push(incident);
      actions.incidents.push(incident);

      // Trigger evacuation
      actions.evacuationAlert = {
        type: 'EVACUATION',
        zoneId: zone.zoneId,
        zoneName: zone.zoneName,
        severity: 'CRITICAL',
        message: `EVACUATE ${zone.zoneName.toUpperCase()} IMMEDIATELY — Compound risk score ${zone.score}/100`,
        assemblyPoint: getAssemblyPoint(zone.zoneId),
        affectedWorkers: getAffectedWorkerCount(zone),
        timestamp: Date.now()
      };

      actions.agentActivity.push({
        agent: 'Response Orchestrator',
        action: `INCIDENT CREATED — Evacuation triggered for ${zone.zoneName}`,
        type: 'critical'
      });
    }

    // De-escalation
    if (currentLevel < prevState.level && prevState.level >= 3) {
      actions.agentActivity.push({
        agent: 'Response Orchestrator',
        action: `De-escalation: ${zone.zoneName} from ${ESCALATION_LEVELS[prevState.level].name} to ${ESCALATION_LEVELS[currentLevel].name}`,
        type: 'info'
      });
    }

    escalationState[zone.zoneId] = { level: currentLevel, lastAlertTime: prevState.lastAlertTime };
  });

  // Agent activity logging
  if (actions.newAlerts.length === 0 && actions.incidents.length === 0) {
    const maxScore = Math.max(...riskAssessment.zones.map(z => z.score));
    if (maxScore > 20) {
      actions.agentActivity.push({
        agent: 'Response Orchestrator',
        action: `Monitoring — highest zone risk: ${maxScore}/100`,
        type: 'monitoring'
      });
    }
  }

  return actions;
}

/**
 * Generate an alert object
 */
function generateAlert(zone, level) {
  const levelInfo = ESCALATION_LEVELS[level];
  const primaryRule = zone.triggeredRules[0];

  return {
    id: 'ALT-' + uuidv4().slice(0, 6).toUpperCase(),
    zoneId: zone.zoneId,
    zoneName: zone.zoneName,
    level: levelInfo.name,
    color: levelInfo.color,
    score: zone.score,
    title: primaryRule ? primaryRule.name : `Risk ${levelInfo.name} in ${zone.zoneName}`,
    message: primaryRule ? primaryRule.explanation : levelInfo.description,
    signals: zone.signals,
    triggeredRules: zone.triggeredRules.map(r => ({ id: r.id, name: r.name, severity: r.severity })),
    leadTime: zone.leadTime,
    timestamp: Date.now(),
    acknowledged: false
  };
}

/**
 * Create a full incident record with timeline and auto-drafted report
 */
function createIncident(zone, riskAssessment) {
  const timeline = buildIncidentTimeline(zone, riskAssessment);
  const report = draftIncidentReport(zone, riskAssessment, timeline);

  return {
    id: 'INC-' + Date.now().toString().slice(-6),
    zoneId: zone.zoneId,
    zoneName: zone.zoneName,
    severity: 'CRITICAL',
    score: zone.score,
    status: 'ACTIVE',
    startTime: Date.now(),
    timeline,
    report,
    triggeredRules: zone.triggeredRules,
    reasoning: zone.reasoning,
    anomalies: zone.anomalies,
    signals: zone.signals,
    resolved: false
  };
}

/**
 * Build incident timeline from available data
 */
function buildIncidentTimeline(zone, riskAssessment) {
  const now = Date.now();
  const events = [];

  // Reconstruct timeline based on available signals
  const shift = riskAssessment.zones[0] ? null : null;

  // Active permits as timeline entries
  zone.triggeredRules.forEach((rule, index) => {
    events.push({
      time: now - (zone.triggeredRules.length - index) * 15000 - 60000,
      type: 'SIGNAL',
      source: rule.signals ? rule.signals[0] : 'Risk Engine',
      description: `Rule triggered: ${rule.name}`,
      severity: rule.severity
    });
  });

  // Sensor anomalies
  if (zone.anomalies) {
    zone.anomalies.forEach(anomaly => {
      events.push({
        time: now - 45000,
        type: 'SENSOR',
        source: `${anomaly.sensor.toUpperCase()} Sensor`,
        description: `${anomaly.type}: ${anomaly.sensor.toUpperCase()} at ${anomaly.value} ${anomaly.unit}`,
        severity: anomaly.type === 'DANGER' ? 'CRITICAL' : 'HIGH'
      });
    });
  }

  // Compound detection
  events.push({
    time: now - 30000,
    type: 'DETECTION',
    source: 'Risk Fusion Engine',
    description: `Compound risk score reached ${zone.score}/100 — threshold exceeded`,
    severity: 'CRITICAL'
  });

  // Alert generation
  events.push({
    time: now - 15000,
    type: 'ALERT',
    source: 'Response Orchestrator',
    description: 'Automated alert generated and dispatched',
    severity: 'HIGH'
  });

  // Evacuation
  events.push({
    time: now,
    type: 'RESPONSE',
    source: 'Emergency Protocol',
    description: `Evacuation initiated for ${zone.zoneName}`,
    severity: 'CRITICAL'
  });

  // Sort by time
  events.sort((a, b) => a.time - b.time);

  return events;
}

/**
 * Auto-draft preliminary incident report
 */
function draftIncidentReport(zone, riskAssessment, timeline) {
  const now = new Date();
  const dateStr = now.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  const timeStr = now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });

  const sensorSummary = zone.anomalies ?
    zone.anomalies.map(a => `${a.sensor.toUpperCase()}: ${a.value} ${a.unit} (${a.type})`).join('; ') :
    'Multiple sensors in alarm state';

  const ruleSummary = zone.triggeredRules
    .map(r => `- ${r.name} (${r.severity}): ${r.explanation}`)
    .join('\n');

  const immediateActions = [
    `1. EVACUATE all personnel from ${zone.zoneName} to ${getAssemblyPoint(zone.zoneId)}`,
    '2. Activate Emergency Response Team (ERT)',
    '3. Isolate energy sources (electrical, mechanical, pneumatic)',
    '4. Deploy gas monitoring team to verify atmospheric conditions',
    '5. Establish 100m exclusion perimeter',
    '6. Notify Plant Manager and Safety Head',
    '7. Stand by medical response team',
    '8. Document all personnel accounted for at assembly point'
  ];

  return {
    title: `Preliminary Incident Report — ${zone.zoneName}`,
    reference: `PIR-${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}-${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(2, '0')}`,
    generatedAt: `${dateStr} ${timeStr}`,
    generatedBy: 'Sentinel AI — Auto-Generated (Preliminary)',
    sections: {
      summary: `At ${timeStr} on ${dateStr}, the Sentinel compound risk detection system identified a CRITICAL risk condition (score: ${zone.score}/100) in ${zone.zoneName}. The risk was detected through correlation of ${zone.signals.length} independent signal sources, triggering ${zone.triggeredRules.length} compound risk rules. An automated emergency response sequence has been initiated.`,
      location: zone.zoneName,
      riskScore: zone.score,
      detectionMethod: 'Compound risk fusion — multiple correlated signal sources',
      signalsFired: zone.signals,
      sensorReadings: sensorSummary,
      compoundRules: ruleSummary,
      leadTimeAdvantage: zone.leadTime ?
        `Compound detection provided an estimated ${zone.leadTime.minutes} minutes of additional warning compared to traditional single-sensor alarm systems. ${zone.leadTime.description}` :
        'Lead time advantage being calculated.',
      immediateActions: immediateActions.join('\n'),
      timelineEventCount: timeline.length,
      status: 'PRELIMINARY — Pending on-site verification and Safety Officer review'
    }
  };
}

/**
 * Map zone to assembly point
 */
function getAssemblyPoint(zoneId) {
  const points = {
    'zone-1': 'Assembly Point A — Main Gate',
    'zone-2': 'Assembly Point B — North Parking',
    'zone-3': 'Assembly Point A — Main Gate',
    'zone-4': 'Assembly Point C — South Gate',
    'zone-5': 'Assembly Point B — North Parking',
    'zone-6': 'Assembly Point C — South Gate'
  };
  return points[zoneId] || 'Assembly Point A — Main Gate';
}

/**
 * Get estimated affected worker count
 */
function getAffectedWorkerCount(zone) {
  // Count workers from permits + base zone count
  const permitWorkers = zone.triggeredRules ? zone.triggeredRules.length * 2 : 0;
  return Math.max(3, permitWorkers + 5);
}

/**
 * Convert risk score to escalation level
 */
function scoreToLevel(score) {
  if (score >= 85) return 4;
  if (score >= 65) return 3;
  if (score >= 40) return 2;
  if (score >= 20) return 1;
  return 0;
}

/**
 * Get current response status
 */
function getStatus() {
  return {
    activeIncidents: activeIncidents.filter(i => !i.resolved),
    recentAlerts: alertHistory.slice(-20),
    escalationState: { ...escalationState },
    escalationLevels: ESCALATION_LEVELS
  };
}

/**
 * Acknowledge an alert
 */
function acknowledgeAlert(alertId) {
  const alert = alertHistory.find(a => a.id === alertId);
  if (alert) {
    alert.acknowledged = true;
    alert.acknowledgedAt = Date.now();
    return true;
  }
  return false;
}

/**
 * Resolve an incident
 */
function resolveIncident(incidentId) {
  const incident = activeIncidents.find(i => i.id === incidentId);
  if (incident) {
    incident.resolved = true;
    incident.resolvedAt = Date.now();
    incident.status = 'RESOLVED';
    return true;
  }
  return false;
}

/**
 * Reset orchestrator state
 */
function reset() {
  activeIncidents = [];
  alertHistory = [];
  escalationState = {};
}

module.exports = {
  processRiskAssessment,
  getStatus,
  acknowledgeAlert,
  resolveIncident,
  reset,
  ESCALATION_LEVELS
};

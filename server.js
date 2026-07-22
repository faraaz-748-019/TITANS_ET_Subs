/**
 * Sentinel Server
 * Express + WebSocket entry point.
 * Serves the frontend, manages real-time data streaming,
 * and exposes REST endpoints for RAG queries and scenario control.
 */

const express = require('express');
const http = require('http');
const { WebSocketServer } = require('ws');
const path = require('path');

const dataSimulator = require('./modules/dataSimulator');
const riskEngine = require('./modules/riskEngine');
const ragAgent = require('./modules/ragAgent');
const responseOrchestrator = require('./modules/responseOrchestrator');
const complianceAuditor = require('./modules/complianceAuditor');

const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ server });

const PORT = process.env.PORT || 3000;
const TICK_INTERVAL = 2000; // 2 seconds

// ── Middleware ──
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ── State ──
let latestState = null;
let latestRisk = null;
let latestCompliance = null;
let tickInterval = null;

// ── Initialize ──
dataSimulator.initialize();
console.log('\n╔══════════════════════════════════════════════════════════╗');
console.log('║              SENTINEL — Safety Intelligence              ║');
console.log('║        AI-Powered Compound Risk Detection Platform       ║');
console.log('╚══════════════════════════════════════════════════════════╝\n');
console.log('  Initializing modules...');
console.log('  ✓ Data Simulator — 6 zones, 42 sensors online');
console.log('  ✓ Risk Fusion Engine — 15 compound rules loaded');
console.log('  ✓ RAG Knowledge Agent — 16 documents indexed');
console.log('  ✓ Response Orchestrator — Emergency protocols ready');
console.log('  ✓ Compliance Auditor — 15 regulatory items loaded');
console.log('');

// ── WebSocket Management ──
const clients = new Set();

wss.on('connection', (ws) => {
  clients.add(ws);
  console.log(`  [WS] Client connected (${clients.size} total)`);

  // Send initial state immediately
  if (latestState && latestRisk) {
    ws.send(JSON.stringify({
      type: 'initial',
      data: {
        sensorData: latestState,
        riskAssessment: latestRisk,
        compliance: latestCompliance,
        responseStatus: responseOrchestrator.getStatus(),
        scenarios: dataSimulator.getScenarios(),
        zoneDefinitions: dataSimulator.getZoneDefinitions(),
        ruleDescriptions: riskEngine.getRuleDescriptions()
      }
    }));
  }

  ws.on('close', () => {
    clients.delete(ws);
    console.log(`  [WS] Client disconnected (${clients.size} total)`);
  });

  ws.on('error', (err) => {
    console.error('  [WS] Error:', err.message);
    clients.delete(ws);
  });
});

function broadcast(message) {
  const data = JSON.stringify(message);
  clients.forEach(ws => {
    if (ws.readyState === 1) { // OPEN
      try { ws.send(data); } catch (e) { /* ignore */ }
    }
  });
}

// ── Simulation Tick ──
function simulationTick() {
  // 1. Update simulated data
  latestState = dataSimulator.tick();

  // 2. Assess risk
  latestRisk = riskEngine.assessPlantRisk(latestState);

  // 3. Process response actions
  const responseActions = responseOrchestrator.processRiskAssessment(latestRisk);

  // 4. Periodic compliance check (every 10 ticks)
  if (latestState.tick % 10 === 0) {
    latestCompliance = complianceAuditor.evaluateCompliance(latestState);
  }

  // 5. Build agent activity feed
  const agentActivity = buildAgentActivity(latestRisk, responseActions, latestCompliance);

  // 6. Broadcast to all clients
  broadcast({
    type: 'tick',
    data: {
      sensorData: latestState,
      riskAssessment: latestRisk,
      responseActions,
      compliance: latestCompliance,
      agentActivity,
      responseStatus: responseOrchestrator.getStatus()
    }
  });
}

/**
 * Build multi-agent activity feed for the frontend
 */
function buildAgentActivity(risk, response, compliance) {
  const activities = [];

  // Risk Engine activity
  const maxRisk = Math.max(...risk.zones.map(z => z.score));
  const activeRules = risk.zones.reduce((sum, z) => sum + z.triggeredRules.length, 0);
  activities.push({
    agent: 'Risk Engine',
    icon: '🔬',
    status: activeRules > 0 ? 'active' : 'monitoring',
    message: activeRules > 0 ?
      `${activeRules} compound rule(s) triggered — max risk ${maxRisk}/100` :
      `All zones nominal — scanning ${risk.zones.length} zones`,
    timestamp: Date.now()
  });

  // Permit Analyzer
  const permits = latestState.permits;
  activities.push({
    agent: 'Permit Analyzer',
    icon: '📋',
    status: permits.length > 0 ? 'active' : 'idle',
    message: permits.length > 0 ?
      `Tracking ${permits.length} active permit(s) — cross-referencing with sensor data` :
      'No active permits — standing by',
    timestamp: Date.now()
  });

  // Pattern Intelligence
  activities.push({
    agent: 'Pattern Intelligence',
    icon: '🧠',
    status: maxRisk > 40 ? 'active' : 'monitoring',
    message: maxRisk > 40 ?
      'Correlating current conditions with historical incident patterns' :
      'Knowledge base indexed — awaiting queries',
    timestamp: Date.now()
  });

  // Response Orchestrator
  const respStatus = response.incidents.length > 0 ? 'critical' :
                     response.newAlerts.length > 0 ? 'active' : 'standby';
  activities.push({
    agent: 'Response Orchestrator',
    icon: '🚨',
    status: respStatus,
    message: response.incidents.length > 0 ?
      `INCIDENT ACTIVE — Emergency protocols engaged` :
      response.newAlerts.length > 0 ?
        `${response.newAlerts.length} new alert(s) dispatched` :
        'Emergency protocols on standby',
    timestamp: Date.now()
  });

  // Compliance Auditor
  if (compliance) {
    activities.push({
      agent: 'Compliance Auditor',
      icon: '✅',
      status: compliance.overallStatus === 'COMPLIANT' ? 'monitoring' :
             compliance.overallStatus === 'CONDITIONAL' ? 'active' : 'alert',
      message: `${compliance.overallStatus} — Score: ${compliance.summary.score}% (${compliance.summary.fail} gaps, ${compliance.summary.warning} warnings)`,
      timestamp: Date.now()
    });
  }

  return activities;
}

// ── REST API Routes ──

// RAG Chat endpoint
app.post('/api/chat', (req, res) => {
  const { query } = req.body;
  if (!query) return res.status(400).json({ error: 'Query required' });

  // Build context from current state
  const context = {
    zones: latestRisk ? latestRisk.zones : [],
    overall: latestRisk ? latestRisk.overall : null,
    alertsCount: latestRisk ? latestRisk.alertsCount : 0,
    sensorData: latestState ? latestState.zones : [],
    permits: latestState ? latestState.permits : [],
    shift: latestState ? latestState.shift : null
  };

  const response = ragAgent.processQuery(query, context);
  res.json(response);
});

// Get suggested questions
app.get('/api/chat/suggestions', (req, res) => {
  const context = latestRisk ? {
    zones: latestRisk.zones,
    overall: latestRisk.overall
  } : null;
  res.json(ragAgent.getSuggestedQuestions(context));
});

// Inject scenario
app.post('/api/scenario/inject', (req, res) => {
  const { scenarioId } = req.body;
  if (!scenarioId) return res.status(400).json({ error: 'scenarioId required' });

  const result = dataSimulator.injectScenario(scenarioId);
  console.log(`  [SCENARIO] Injected: ${scenarioId}`);

  // Broadcast scenario start to all clients
  broadcast({
    type: 'scenario-start',
    data: result
  });

  res.json(result);
});

// Reset scenario
app.post('/api/scenario/reset', (req, res) => {
  dataSimulator.resetScenario();
  responseOrchestrator.reset();
  console.log('  [SCENARIO] Reset to normal operations');

  broadcast({
    type: 'scenario-reset',
    data: { timestamp: Date.now() }
  });

  res.json({ success: true });
});

// Get compliance assessment
app.get('/api/compliance', (req, res) => {
  const compliance = complianceAuditor.evaluateCompliance(latestState || dataSimulator.getFullState());
  res.json(compliance);
});

// Generate audit summary
app.get('/api/compliance/audit-summary', (req, res) => {
  const compliance = complianceAuditor.evaluateCompliance(latestState || dataSimulator.getFullState());
  const summary = complianceAuditor.generateAuditSummary(compliance);
  res.json(summary);
});

// Get response orchestrator status
app.get('/api/response/status', (req, res) => {
  res.json(responseOrchestrator.getStatus());
});

// Acknowledge alert
app.post('/api/response/acknowledge', (req, res) => {
  const { alertId } = req.body;
  const result = responseOrchestrator.acknowledgeAlert(alertId);
  res.json({ success: result });
});

// Resolve incident
app.post('/api/response/resolve', (req, res) => {
  const { incidentId } = req.body;
  const result = responseOrchestrator.resolveIncident(incidentId);
  if (result) {
    broadcast({ type: 'incident-resolved', data: { incidentId, timestamp: Date.now() } });
  }
  res.json({ success: result });
});

// Get available scenarios
app.get('/api/scenarios', (req, res) => {
  res.json(dataSimulator.getScenarios());
});

// Get zone definitions
app.get('/api/zones', (req, res) => {
  res.json(dataSimulator.getZoneDefinitions());
});

// Get rule descriptions
app.get('/api/rules', (req, res) => {
  res.json(riskEngine.getRuleDescriptions());
});

// Natural language command processing
app.post('/api/command', (req, res) => {
  const { command } = req.body;
  if (!command) return res.status(400).json({ error: 'Command required' });

  const result = processNaturalCommand(command);
  res.json(result);
});

/**
 * Process natural language commands
 */
function processNaturalCommand(command) {
  const cmd = command.toLowerCase().trim();

  // "show me all zones with active hot work"
  if (cmd.includes('hot work')) {
    const zones = latestState.zones.filter(z =>
      latestState.permits.some(p => p.type === 'HOT_WORK' && p.zoneId === z.id)
    );
    return {
      type: 'filter',
      filterType: 'permit',
      permitType: 'HOT_WORK',
      zones: zones.map(z => z.id),
      message: zones.length > 0 ?
        `Found ${zones.length} zone(s) with active Hot Work permits: ${zones.map(z => z.name).join(', ')}` :
        'No zones with active Hot Work permits'
    };
  }

  if (cmd.includes('confined space')) {
    const zones = latestState.zones.filter(z =>
      latestState.permits.some(p => p.type === 'CONFINED_SPACE' && p.zoneId === z.id)
    );
    return {
      type: 'filter',
      filterType: 'permit',
      permitType: 'CONFINED_SPACE',
      zones: zones.map(z => z.id),
      message: zones.length > 0 ?
        `Found ${zones.length} zone(s) with active Confined Space entries: ${zones.map(z => z.name).join(', ')}` :
        'No zones with active Confined Space entries'
    };
  }

  // "show high risk zones"
  if (cmd.includes('high risk') || cmd.includes('critical') || cmd.includes('danger')) {
    const zones = latestRisk.zones.filter(z => z.score >= 65);
    return {
      type: 'filter',
      filterType: 'risk',
      riskLevel: 'HIGH',
      zones: zones.map(z => z.zoneId),
      message: zones.length > 0 ?
        `Found ${zones.length} zone(s) at HIGH or CRITICAL risk: ${zones.map(z => `${z.zoneName} (${z.score})`).join(', ')}` :
        'No zones currently at HIGH or CRITICAL risk level'
    };
  }

  // "show all alerts"
  if (cmd.includes('alert') || cmd.includes('alarm')) {
    const status = responseOrchestrator.getStatus();
    return {
      type: 'show-alerts',
      alerts: status.recentAlerts.slice(-5),
      message: `${status.recentAlerts.length} alert(s) in history. ${status.activeIncidents.length} active incident(s).`
    };
  }

  // "show zone X" or zone names
  const zoneMatch = cmd.match(/zone\s*(\d)/);
  if (zoneMatch) {
    return {
      type: 'focus-zone',
      zoneId: `zone-${zoneMatch[1]}`,
      message: `Focusing on Zone ${zoneMatch[1]}`
    };
  }

  if (cmd.includes('compliance') || cmd.includes('audit')) {
    return { type: 'show-compliance', message: 'Showing compliance dashboard' };
  }

  if (cmd.includes('reset') || cmd.includes('normal')) {
    return { type: 'reset', message: 'Resetting to normal view' };
  }

  // Default: treat as RAG query
  const context = {
    zones: latestRisk ? latestRisk.zones : [],
    overall: latestRisk ? latestRisk.overall : null,
    sensorData: latestState ? latestState.zones : []
  };
  const ragResponse = ragAgent.processQuery(command, context);
  return { type: 'chat', ...ragResponse };
}

// ── Start Server ──
server.listen(PORT, () => {
  console.log(`  🌐 Server running at http://localhost:${PORT}`);
  console.log(`  📡 WebSocket ready on ws://localhost:${PORT}`);
  console.log(`  ⏱  Streaming data every ${TICK_INTERVAL / 1000}s\n`);
  console.log('  Ready for connections. Open the URL in your browser.\n');

  // Start simulation loop
  // Run first tick immediately
  simulationTick();
  latestCompliance = complianceAuditor.evaluateCompliance(latestState);

  tickInterval = setInterval(simulationTick, TICK_INTERVAL);
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\n  Shutting down Sentinel...');
  clearInterval(tickInterval);
  wss.close();
  server.close();
  process.exit(0);
});

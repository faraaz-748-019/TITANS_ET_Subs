/**
 * Sentinel Data Simulator
 * Generates realistic streaming sensor data, permit-to-work logs,
 * shift schedules, and maintenance activities for 6 industrial plant zones.
 */

const { v4: uuidv4 } = require('uuid');

// ── Zone Definitions ──
const ZONES = [
  {
    id: 'zone-1',
    name: 'Coke Oven Battery',
    shortName: 'COB',
    type: 'coke-oven',
    description: 'Coke Oven Battery #3 — carbonization and gas collection',
    workerCount: 12,
    sensors: {
      h2s:         { baseline: 5, variance: 2, alarmLow: null, alarmHigh: 10, dangerHigh: 20, unit: 'ppm' },
      co:          { baseline: 20, variance: 8, alarmLow: null, alarmHigh: 35, dangerHigh: 100, unit: 'ppm' },
      ch4:         { baseline: 0.3, variance: 0.15, alarmLow: null, alarmHigh: 1.0, dangerHigh: 2.5, unit: '% LEL' },
      o2:          { baseline: 20.8, variance: 0.3, alarmLow: 19.5, alarmHigh: null, dangerLow: 18.0, unit: '%' },
      temperature: { baseline: 880, variance: 40, alarmLow: null, alarmHigh: 1000, dangerHigh: 1100, unit: '°C' },
      vibration:   { baseline: 3.5, variance: 1.0, alarmLow: null, alarmHigh: 8, dangerHigh: 12, unit: 'mm/s' },
      pressure:    { baseline: 12, variance: 2, alarmLow: null, alarmHigh: 20, dangerHigh: 25, unit: 'kPa' }
    }
  },
  {
    id: 'zone-2',
    name: 'Blast Furnace Area',
    shortName: 'BFA',
    type: 'blast-furnace',
    description: 'Blast Furnace #1 — iron smelting and cast house',
    workerCount: 15,
    sensors: {
      h2s:         { baseline: 2, variance: 1, alarmLow: null, alarmHigh: 10, dangerHigh: 20, unit: 'ppm' },
      co:          { baseline: 25, variance: 10, alarmLow: null, alarmHigh: 50, dangerHigh: 150, unit: 'ppm' },
      ch4:         { baseline: 0.1, variance: 0.05, alarmLow: null, alarmHigh: 1.0, dangerHigh: 2.5, unit: '% LEL' },
      o2:          { baseline: 20.7, variance: 0.3, alarmLow: 19.5, alarmHigh: null, dangerLow: 18.0, unit: '%' },
      temperature: { baseline: 1100, variance: 60, alarmLow: null, alarmHigh: 1300, dangerHigh: 1450, unit: '°C' },
      vibration:   { baseline: 5.0, variance: 1.5, alarmLow: null, alarmHigh: 10, dangerHigh: 15, unit: 'mm/s' },
      pressure:    { baseline: 175, variance: 15, alarmLow: null, alarmHigh: 220, dangerHigh: 260, unit: 'kPa' }
    }
  },
  {
    id: 'zone-3',
    name: 'Gas Recovery Unit',
    shortName: 'GRU',
    type: 'gas-recovery',
    description: 'Coke Oven Gas and BFG recovery and processing',
    workerCount: 8,
    sensors: {
      h2s:         { baseline: 10, variance: 3, alarmLow: null, alarmHigh: 15, dangerHigh: 25, unit: 'ppm' },
      co:          { baseline: 35, variance: 10, alarmLow: null, alarmHigh: 60, dangerHigh: 120, unit: 'ppm' },
      ch4:         { baseline: 1.0, variance: 0.3, alarmLow: null, alarmHigh: 2.0, dangerHigh: 3.5, unit: '% LEL' },
      o2:          { baseline: 20.5, variance: 0.4, alarmLow: 19.5, alarmHigh: null, dangerLow: 18.0, unit: '%' },
      temperature: { baseline: 60, variance: 12, alarmLow: null, alarmHigh: 95, dangerHigh: 120, unit: '°C' },
      vibration:   { baseline: 2.0, variance: 0.6, alarmLow: null, alarmHigh: 6, dangerHigh: 10, unit: 'mm/s' },
      pressure:    { baseline: 65, variance: 8, alarmLow: null, alarmHigh: 95, dangerHigh: 115, unit: 'kPa' }
    }
  },
  {
    id: 'zone-4',
    name: 'Chemical Storage Yard',
    shortName: 'CSY',
    type: 'chemical-storage',
    description: 'Bulk chemical and hazardous material storage',
    workerCount: 5,
    sensors: {
      h2s:         { baseline: 1, variance: 0.5, alarmLow: null, alarmHigh: 10, dangerHigh: 20, unit: 'ppm' },
      co:          { baseline: 2, variance: 1, alarmLow: null, alarmHigh: 25, dangerHigh: 50, unit: 'ppm' },
      ch4:         { baseline: 0.05, variance: 0.02, alarmLow: null, alarmHigh: 1.0, dangerHigh: 2.5, unit: '% LEL' },
      o2:          { baseline: 20.9, variance: 0.1, alarmLow: 19.5, alarmHigh: null, dangerLow: 18.0, unit: '%' },
      temperature: { baseline: 35, variance: 5, alarmLow: null, alarmHigh: 50, dangerHigh: 65, unit: '°C' },
      vibration:   { baseline: 0.5, variance: 0.2, alarmLow: null, alarmHigh: 3, dangerHigh: 5, unit: 'mm/s' },
      pressure:    { baseline: 101, variance: 1, alarmLow: null, alarmHigh: 110, dangerHigh: 120, unit: 'kPa' }
    }
  },
  {
    id: 'zone-5',
    name: 'Boiler House',
    shortName: 'BLR',
    type: 'boiler',
    description: 'High-pressure steam boilers and feedwater system',
    workerCount: 6,
    sensors: {
      h2s:         { baseline: 0.5, variance: 0.3, alarmLow: null, alarmHigh: 10, dangerHigh: 20, unit: 'ppm' },
      co:          { baseline: 10, variance: 4, alarmLow: null, alarmHigh: 35, dangerHigh: 100, unit: 'ppm' },
      ch4:         { baseline: 0.15, variance: 0.05, alarmLow: null, alarmHigh: 1.0, dangerHigh: 2.5, unit: '% LEL' },
      o2:          { baseline: 20.7, variance: 0.2, alarmLow: 19.5, alarmHigh: null, dangerLow: 18.0, unit: '%' },
      temperature: { baseline: 280, variance: 30, alarmLow: null, alarmHigh: 380, dangerHigh: 450, unit: '°C' },
      vibration:   { baseline: 6.0, variance: 1.5, alarmLow: null, alarmHigh: 10, dangerHigh: 14, unit: 'mm/s' },
      pressure:    { baseline: 1050, variance: 60, alarmLow: null, alarmHigh: 1250, dangerHigh: 1400, unit: 'kPa' }
    }
  },
  {
    id: 'zone-6',
    name: 'Loading Bay & Logistics',
    shortName: 'LBL',
    type: 'loading-bay',
    description: 'Product dispatch, vehicle loading, and material handling',
    workerCount: 10,
    sensors: {
      h2s:         { baseline: 0.5, variance: 0.3, alarmLow: null, alarmHigh: 10, dangerHigh: 20, unit: 'ppm' },
      co:          { baseline: 3, variance: 1.5, alarmLow: null, alarmHigh: 25, dangerHigh: 50, unit: 'ppm' },
      ch4:         { baseline: 0.03, variance: 0.01, alarmLow: null, alarmHigh: 1.0, dangerHigh: 2.5, unit: '% LEL' },
      o2:          { baseline: 20.9, variance: 0.1, alarmLow: 19.5, alarmHigh: null, dangerLow: 18.0, unit: '%' },
      temperature: { baseline: 32, variance: 4, alarmLow: null, alarmHigh: 50, dangerHigh: 60, unit: '°C' },
      vibration:   { baseline: 1.0, variance: 0.5, alarmLow: null, alarmHigh: 5, dangerHigh: 8, unit: 'mm/s' },
      pressure:    { baseline: 101, variance: 0.5, alarmLow: null, alarmHigh: 108, dangerHigh: 115, unit: 'kPa' }
    }
  }
];

// ── Permit Types ──
const PERMIT_TYPES = [
  { type: 'HOT_WORK', name: 'Hot Work Permit', color: '#ef4444', icon: '🔥', riskWeight: 3.0 },
  { type: 'CONFINED_SPACE', name: 'Confined Space Entry', color: '#f59e0b', icon: '🚧', riskWeight: 2.5 },
  { type: 'ELECTRICAL', name: 'Electrical Isolation', color: '#3b82f6', icon: '⚡', riskWeight: 1.5 },
  { type: 'HEIGHT_WORK', name: 'Height Work Permit', color: '#8b5cf6', icon: '🏗️', riskWeight: 1.8 },
  { type: 'EXCAVATION', name: 'Excavation Permit', color: '#6366f1', icon: '🔨', riskWeight: 1.2 }
];

const WORKER_NAMES = [
  'R. Sharma', 'A. Patel', 'S. Kumar', 'M. Singh', 'K. Reddy', 'D. Gupta',
  'P. Verma', 'V. Nair', 'B. Rao', 'T. Joshi', 'N. Das', 'H. Khan',
  'J. Mehta', 'G. Pillai', 'L. Iyer', 'C. Banerjee', 'F. Sheikh', 'U. Prasad'
];

const SHIFTS = [
  { id: 'morning', name: 'Morning Shift', start: 6, end: 14, supervisor: 'Sr. Engr. D. Chakraborty', manning: 1.0 },
  { id: 'afternoon', name: 'Afternoon Shift', start: 14, end: 22, supervisor: 'Sr. Engr. P. Krishnan', manning: 1.0 },
  { id: 'night', name: 'Night Shift', start: 22, end: 6, supervisor: 'Sr. Engr. M. Tiwari', manning: 0.7 }
];

// ── State ──
let state = {
  zones: {},
  permits: [],
  shift: null,
  shiftChangeover: false,
  maintenanceActivities: [],
  sensorHistory: {},
  scenarioActive: null,
  scenarioTick: 0,
  tick: 0,
  startTime: Date.now()
};

/**
 * Initialize state for all zones
 */
function initialize() {
  state.tick = 0;
  state.scenarioActive = null;
  state.scenarioTick = 0;
  state.permits = [];
  state.maintenanceActivities = [];

  ZONES.forEach(zone => {
    state.zones[zone.id] = {};
    state.sensorHistory[zone.id] = {};
    Object.keys(zone.sensors).forEach(sensor => {
      const s = zone.sensors[sensor];
      state.zones[zone.id][sensor] = s.baseline;
      state.sensorHistory[zone.id][sensor] = [];
    });
  });

  // Generate initial permits
  generateRandomPermits(2);
  generateRandomMaintenance(1);
  updateShift();
}

/**
 * Ornstein-Uhlenbeck random walk — mean-reverting
 */
function ouStep(current, baseline, variance, theta = 0.15) {
  const dt = 1;
  const drift = theta * (baseline - current) * dt;
  const diffusion = variance * Math.sqrt(dt) * (Math.random() * 2 - 1) * 0.5;
  return current + drift + diffusion;
}

/**
 * Update sensor readings for all zones
 */
function updateSensors() {
  ZONES.forEach(zone => {
    Object.keys(zone.sensors).forEach(sensorKey => {
      const sensorDef = zone.sensors[sensorKey];
      let current = state.zones[zone.id][sensorKey];

      // Apply Ornstein-Uhlenbeck mean-reverting walk
      let newVal = ouStep(current, sensorDef.baseline, sensorDef.variance);

      // Apply scenario modifications
      if (state.scenarioActive) {
        const mod = getScenarioModification(state.scenarioActive, zone.id, sensorKey, state.scenarioTick);
        if (mod !== null) {
          newVal = current + mod;
        }
      }

      // Clamp to reasonable physical ranges
      if (sensorKey === 'o2') {
        newVal = Math.max(15, Math.min(23, newVal));
      } else {
        newVal = Math.max(0, newVal);
      }

      // Round to appropriate precision
      if (sensorKey === 'ch4') {
        newVal = Math.round(newVal * 100) / 100;
      } else if (sensorKey === 'o2') {
        newVal = Math.round(newVal * 10) / 10;
      } else if (sensorKey === 'temperature' || sensorKey === 'pressure') {
        newVal = Math.round(newVal);
      } else {
        newVal = Math.round(newVal * 10) / 10;
      }

      state.zones[zone.id][sensorKey] = newVal;

      // Maintain history (last 30 readings)
      const history = state.sensorHistory[zone.id][sensorKey];
      history.push({ value: newVal, timestamp: Date.now() });
      if (history.length > 30) history.shift();
    });
  });
}

/**
 * Get scenario-specific sensor modifications
 */
function getScenarioModification(scenarioId, zoneId, sensor, tick) {
  const scenarios = {
    'coke-oven-gas-spike': {
      'zone-1': {
        ch4: (t) => t < 20 ? 0.08 * t : 0.12 * t,
        co:  (t) => t < 20 ? 2.5 * t : 4.0 * t,
        h2s: (t) => t < 15 ? 0.5 * t : 1.2 * t,
        o2:  (t) => -0.08 * t,
        temperature: (t) => 3 * t,
        pressure: (t) => 0.4 * t
      }
    },
    'confined-space-shift-change': {
      'zone-3': {
        o2:  (t) => t < 10 ? -0.05 * t : -0.15 * t,
        h2s: (t) => 0.3 * t,
        co:  (t) => 1.0 * t,
        ch4: (t) => 0.04 * t
      }
    },
    'pressure-cascade': {
      'zone-5': {
        pressure:    (t) => 8 * t,
        temperature: (t) => 4 * t,
        vibration:   (t) => t < 10 ? 0.2 * t : 0.5 * t,
        co:          (t) => 0.8 * t
      },
      'zone-2': {
        pressure:    (t) => t > 10 ? 3 * (t - 10) : 0,
        vibration:   (t) => t > 10 ? 0.15 * (t - 10) : 0
      }
    }
  };

  const scenario = scenarios[scenarioId];
  if (!scenario || !scenario[zoneId] || !scenario[zoneId][sensor]) return null;
  return scenario[zoneId][sensor](tick);
}

/**
 * Generate random permits
 */
function generateRandomPermits(count) {
  for (let i = 0; i < count; i++) {
    const permitType = PERMIT_TYPES[Math.floor(Math.random() * PERMIT_TYPES.length)];
    const zone = ZONES[Math.floor(Math.random() * ZONES.length)];
    const worker = WORKER_NAMES[Math.floor(Math.random() * WORKER_NAMES.length)];
    const issuer = WORKER_NAMES[Math.floor(Math.random() * WORKER_NAMES.length)];
    const durationMs = (30 + Math.floor(Math.random() * 180)) * 60000; // 30-210 minutes

    state.permits.push({
      id: uuidv4().slice(0, 8).toUpperCase(),
      type: permitType.type,
      typeName: permitType.name,
      color: permitType.color,
      icon: permitType.icon,
      riskWeight: permitType.riskWeight,
      zoneId: zone.id,
      zoneName: zone.name,
      worker,
      issuer,
      startTime: Date.now() - Math.floor(Math.random() * 30) * 60000,
      endTime: Date.now() + durationMs,
      status: 'ACTIVE'
    });
  }
}

/**
 * Generate scenario-specific permits
 */
function generateScenarioPermits(scenarioId) {
  const now = Date.now();
  if (scenarioId === 'coke-oven-gas-spike') {
    state.permits.push({
      id: 'HW-' + uuidv4().slice(0, 4).toUpperCase(),
      type: 'HOT_WORK',
      typeName: 'Hot Work Permit',
      color: '#ef4444',
      icon: '🔥',
      riskWeight: 3.0,
      zoneId: 'zone-1',
      zoneName: 'Coke Oven Battery',
      worker: 'A. Patel',
      issuer: 'R. Sharma',
      description: 'Repair welding on buckstay support bracket, Oven #37',
      startTime: now - 15 * 60000,
      endTime: now + 120 * 60000,
      status: 'ACTIVE'
    });
  } else if (scenarioId === 'confined-space-shift-change') {
    state.permits.push({
      id: 'CS-' + uuidv4().slice(0, 4).toUpperCase(),
      type: 'CONFINED_SPACE',
      typeName: 'Confined Space Entry',
      color: '#f59e0b',
      icon: '🚧',
      riskWeight: 2.5,
      zoneId: 'zone-3',
      zoneName: 'Gas Recovery Unit',
      worker: 'S. Kumar',
      issuer: 'D. Gupta',
      description: 'Internal inspection of Scrubber S-201',
      startTime: now - 20 * 60000,
      endTime: now + 90 * 60000,
      status: 'ACTIVE'
    });
    state.shiftChangeover = true;
  } else if (scenarioId === 'pressure-cascade') {
    state.maintenanceActivities.push({
      id: 'MA-' + uuidv4().slice(0, 4).toUpperCase(),
      type: 'SCHEDULED',
      description: 'Economizer tube inspection — Boiler #2',
      zoneId: 'zone-5',
      zoneName: 'Boiler House',
      startTime: now - 60 * 60000,
      status: 'IN_PROGRESS'
    });
  }
}

/**
 * Generate random maintenance activities
 */
function generateRandomMaintenance(count) {
  const types = ['Valve inspection', 'Bearing lubrication', 'Filter replacement', 'Calibration check', 'Leak survey'];
  for (let i = 0; i < count; i++) {
    const zone = ZONES[Math.floor(Math.random() * ZONES.length)];
    state.maintenanceActivities.push({
      id: 'MA-' + uuidv4().slice(0, 4).toUpperCase(),
      type: Math.random() > 0.7 ? 'UNSCHEDULED' : 'SCHEDULED',
      description: types[Math.floor(Math.random() * types.length)] + ' — ' + zone.name,
      zoneId: zone.id,
      zoneName: zone.name,
      startTime: Date.now() - Math.floor(Math.random() * 60) * 60000,
      status: 'IN_PROGRESS'
    });
  }
}

/**
 * Update shift information
 */
function updateShift() {
  const now = new Date();
  const hour = now.getHours();

  let currentShift = SHIFTS[2]; // default night
  for (const shift of SHIFTS) {
    if (shift.id === 'night') {
      if (hour >= 22 || hour < 6) { currentShift = shift; break; }
    } else {
      if (hour >= shift.start && hour < shift.end) { currentShift = shift; break; }
    }
  }

  // Check if in changeover window (±15 min of shift boundary)
  const minute = now.getMinutes();
  const totalMinutes = hour * 60 + minute;
  const changeoverWindows = [
    { start: 5 * 60 + 45, end: 6 * 60 + 15 },   // 05:45 - 06:15
    { start: 13 * 60 + 45, end: 14 * 60 + 15 },  // 13:45 - 14:15
    { start: 21 * 60 + 45, end: 22 * 60 + 15 }   // 21:45 - 22:15
  ];

  // For demo purposes, simulate changeover every 4 minutes of wall time
  const demoMinute = Math.floor((Date.now() - state.startTime) / 1000) % 240;
  const isChangeover = state.shiftChangeover || demoMinute >= 220;

  state.shift = {
    ...currentShift,
    changeover: isChangeover,
    changeoverText: isChangeover ? 'SHIFT CHANGEOVER IN PROGRESS — Reduced supervision' : null,
    totalWorkers: ZONES.reduce((sum, z) => sum + z.workerCount, 0),
    onDutyMultiplier: isChangeover ? 0.6 : currentShift.manning
  };
}

/**
 * Expire old permits and maybe generate new ones
 */
function updatePermits() {
  const now = Date.now();
  state.permits = state.permits.filter(p => {
    if (p.endTime < now) {
      p.status = 'EXPIRED';
      return false;
    }
    return true;
  });

  // Randomly generate new permits (~10% chance per tick)
  if (Math.random() < 0.10 && state.permits.length < 6) {
    generateRandomPermits(1);
  }
}

/**
 * Inject a named scenario
 */
function injectScenario(scenarioId) {
  // Reset any active scenario
  state.scenarioActive = scenarioId;
  state.scenarioTick = 0;
  generateScenarioPermits(scenarioId);

  return {
    scenarioId,
    description: getScenarioDescription(scenarioId),
    startTime: Date.now()
  };
}

/**
 * Reset scenario
 */
function resetScenario() {
  state.scenarioActive = null;
  state.scenarioTick = 0;
  state.shiftChangeover = false;

  // Reset sensors to baseline
  ZONES.forEach(zone => {
    Object.keys(zone.sensors).forEach(sensor => {
      state.zones[zone.id][sensor] = zone.sensors[sensor].baseline;
    });
  });

  // Clear scenario-specific permits
  state.permits = state.permits.filter(p => !p.id.startsWith('HW-') && !p.id.startsWith('CS-'));
}

function getScenarioDescription(scenarioId) {
  const descriptions = {
    'coke-oven-gas-spike': 'Coke Oven Gas Spike — COG leakage during active hot work permit. CH₄ and CO rising rapidly in Zone 1 while welding operations are underway on Oven #37 buckstay.',
    'confined-space-shift-change': 'Confined Space + Shift Change — O₂ depletion in Gas Recovery Unit vessel during shift changeover with reduced rescue team coverage.',
    'pressure-cascade': 'Pressure Cascade — Economizer blockage in Boiler House causing correlated pressure, temperature, and vibration rise across equipment.'
  };
  return descriptions[scenarioId] || 'Unknown scenario';
}

/**
 * Single simulation tick — call every 2 seconds
 */
function tick() {
  state.tick++;
  if (state.scenarioActive) state.scenarioTick++;

  updateSensors();
  updatePermits();
  updateShift();

  // Randomly toggle shift changeover for demo variety
  if (!state.scenarioActive && state.tick % 120 === 0) {
    state.shiftChangeover = !state.shiftChangeover;
  }

  return getFullState();
}

/**
 * Get current full state snapshot
 */
function getFullState() {
  const zoneData = ZONES.map(zone => {
    const sensors = {};
    Object.keys(zone.sensors).forEach(sensorKey => {
      const def = zone.sensors[sensorKey];
      const value = state.zones[zone.id][sensorKey];
      const history = state.sensorHistory[zone.id][sensorKey].map(h => h.value);

      // Determine sensor status
      let status = 'normal';
      if (def.dangerHigh && value >= def.dangerHigh) status = 'danger';
      else if (def.dangerLow && value <= def.dangerLow) status = 'danger';
      else if (def.alarmHigh && value >= def.alarmHigh) status = 'alarm';
      else if (def.alarmLow && value <= def.alarmLow) status = 'alarm';

      sensors[sensorKey] = {
        value,
        unit: def.unit,
        baseline: def.baseline,
        alarmHigh: def.alarmHigh,
        alarmLow: def.alarmLow,
        dangerHigh: def.dangerHigh,
        dangerLow: def.dangerLow,
        status,
        history,
        trend: computeTrend(history)
      };
    });

    const activePermits = state.permits.filter(p => p.zoneId === zone.id);
    const activeMaintenance = state.maintenanceActivities.filter(m => m.zoneId === zone.id);

    return {
      id: zone.id,
      name: zone.name,
      shortName: zone.shortName,
      type: zone.type,
      description: zone.description,
      workerCount: Math.round(zone.workerCount * (state.shift ? state.shift.onDutyMultiplier : 1)),
      sensors,
      activePermits,
      activeMaintenance
    };
  });

  return {
    timestamp: Date.now(),
    tick: state.tick,
    zones: zoneData,
    shift: state.shift,
    permits: state.permits,
    maintenanceActivities: state.maintenanceActivities,
    scenario: state.scenarioActive ? {
      id: state.scenarioActive,
      description: getScenarioDescription(state.scenarioActive),
      tick: state.scenarioTick
    } : null
  };
}

/**
 * Compute trend direction from history
 */
function computeTrend(history) {
  if (history.length < 5) return 'stable';
  const recent = history.slice(-5);
  const older = history.slice(-10, -5);
  if (older.length === 0) return 'stable';

  const recentAvg = recent.reduce((a, b) => a + b, 0) / recent.length;
  const olderAvg = older.reduce((a, b) => a + b, 0) / older.length;
  const diff = (recentAvg - olderAvg) / (Math.abs(olderAvg) || 1);

  if (diff > 0.05) return 'rising';
  if (diff < -0.05) return 'falling';
  return 'stable';
}

/**
 * Get zone definitions (for frontend map rendering)
 */
function getZoneDefinitions() {
  return ZONES.map(z => ({
    id: z.id,
    name: z.name,
    shortName: z.shortName,
    type: z.type,
    description: z.description,
    baseWorkerCount: z.workerCount
  }));
}

/**
 * Get available scenarios
 */
function getScenarios() {
  return [
    {
      id: 'coke-oven-gas-spike',
      name: 'Coke Oven Gas Spike',
      icon: '💥',
      description: 'COG leak + active hot work in Zone 1',
      affectedZones: ['zone-1']
    },
    {
      id: 'confined-space-shift-change',
      name: 'Confined Space + Shift Change',
      icon: '🚨',
      description: 'O₂ depletion during shift changeover in Zone 3',
      affectedZones: ['zone-3']
    },
    {
      id: 'pressure-cascade',
      name: 'Pressure Cascade',
      icon: '⚠️',
      description: 'Pressure-temperature-vibration cascade in Zone 5',
      affectedZones: ['zone-5', 'zone-2']
    }
  ];
}

module.exports = {
  initialize,
  tick,
  getFullState,
  getZoneDefinitions,
  getScenarios,
  injectScenario,
  resetScenario,
  ZONES,
  PERMIT_TYPES
};

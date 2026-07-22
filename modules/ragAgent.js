/**
 * Sentinel RAG Agent
 * Retrieval-Augmented Generation agent using TF-IDF search
 * with context-aware response generation and source citations.
 */

const knowledgeBase = require('./knowledgeBase');

/**
 * Process a natural language query with RAG
 * @param {string} query - User's question
 * @param {Object} context - Optional current plant context (zone data, risk scores)
 * @returns {Object} Response with answer, citations, and confidence
 */
function processQuery(query, context = null) {
  const queryLower = query.toLowerCase();

  // Check if query is about current zone status
  const zoneQuery = parseZoneQuery(queryLower);
  const topicMatch = identifyTopic(queryLower);

  // Search knowledge base
  const searchResults = knowledgeBase.search(query, 5);

  // Build response based on query type
  let response;

  if (zoneQuery && context) {
    response = buildZoneResponse(zoneQuery, context, searchResults);
  } else if (topicMatch === 'pattern-history') {
    response = buildPatternResponse(query, context, searchResults);
  } else if (topicMatch === 'regulation') {
    response = buildRegulationResponse(query, searchResults);
  } else if (topicMatch === 'procedure') {
    response = buildProcedureResponse(query, searchResults);
  } else {
    response = buildGeneralResponse(query, context, searchResults);
  }

  return response;
}

/**
 * Parse zone-related queries
 */
function parseZoneQuery(query) {
  const zonePatterns = [
    { pattern: /zone\s*(\d)/i, extractor: (m) => `zone-${m[1]}` },
    { pattern: /coke\s*oven/i, extractor: () => 'zone-1' },
    { pattern: /blast\s*furnace/i, extractor: () => 'zone-2' },
    { pattern: /gas\s*recovery/i, extractor: () => 'zone-3' },
    { pattern: /chemical\s*storage/i, extractor: () => 'zone-4' },
    { pattern: /boiler/i, extractor: () => 'zone-5' },
    { pattern: /loading\s*bay/i, extractor: () => 'zone-6' }
  ];

  for (const { pattern, extractor } of zonePatterns) {
    const match = query.match(pattern);
    if (match) return extractor(match);
  }

  // Check for "why is ... risky" pattern
  if (query.includes('risky') || query.includes('risk') || query.includes('dangerous') || query.includes('alert')) {
    return null; // Will be handled in context if zone data available
  }

  return null;
}

/**
 * Identify the topic of the query
 */
function identifyTopic(query) {
  const patterns = {
    'pattern-history': /\b(happened before|pattern|history|previous|past|similar|incident|near.?miss)\b/i,
    'regulation': /\b(regulation|oisd|dgms|factory act|compliance|standard|guideline|requirement|legal)\b/i,
    'procedure': /\b(procedure|protocol|steps|how to|should|must|checklist|process)\b/i,
    'zone-status': /\b(why|what|status|current|right now|happening)\b/i
  };

  for (const [topic, pattern] of Object.entries(patterns)) {
    if (pattern.test(query)) return topic;
  }
  return 'general';
}

/**
 * Build response about a specific zone's current status
 */
function buildZoneResponse(zoneId, context, searchResults) {
  const zone = context.zones ? context.zones.find(z => z.zoneId === zoneId) : null;
  const zoneData = context.sensorData ? context.sensorData.find(z => z.id === zoneId) : null;

  if (!zone && !zoneData) {
    return {
      answer: `I don't have current data for ${zoneId}. Please ensure the sensor feed is active.`,
      citations: [],
      confidence: 0.3,
      agentType: 'pattern-intelligence'
    };
  }

  const parts = [];
  const citations = [];

  if (zone) {
    // Use risk assessment data
    parts.push(`**${zone.zoneName}** — Current Risk Level: **${zone.level}** (Score: ${zone.score}/100)`);

    if (zone.triggeredRules.length > 0) {
      parts.push('\n**Active Risk Factors:**');
      zone.triggeredRules.forEach((rule, i) => {
        parts.push(`${i + 1}. **${rule.name}** (${rule.severity}): ${rule.explanation}`);
      });
    }

    if (zone.anomalies && zone.anomalies.length > 0) {
      parts.push('\n**Sensor Anomalies:**');
      zone.anomalies.forEach(a => {
        parts.push(`- ${a.sensor.toUpperCase()}: ${a.value} ${a.unit} [${a.type}]`);
      });
    }

    if (zone.leadTime) {
      parts.push(`\n**Early Detection Advantage:** ${zone.leadTime.description}`);
    }
  }

  // Add relevant knowledge base context
  if (searchResults.length > 0) {
    parts.push('\n**Relevant Safety Reference:**');
    searchResults.slice(0, 2).forEach(result => {
      const snippet = result.document.content.substring(0, 200) + '...';
      parts.push(`> *${result.document.title}*: ${snippet}`);
      citations.push({
        id: result.document.id,
        title: result.document.title,
        source: result.document.source,
        relevance: Math.round(result.score * 100),
        snippet: snippet
      });
    });
  }

  return {
    answer: parts.join('\n'),
    citations,
    confidence: zone ? 0.92 : 0.6,
    agentType: 'pattern-intelligence'
  };
}

/**
 * Build response about historical patterns
 */
function buildPatternResponse(query, context, searchResults) {
  const parts = [];
  const citations = [];

  // Filter for incident and near-miss reports
  const incidents = searchResults.filter(r =>
    r.document.category === 'incident' || r.document.category === 'near-miss'
  );
  const regulations = searchResults.filter(r =>
    r.document.category === 'regulation' || r.document.category === 'best-practice'
  );

  if (incidents.length > 0) {
    parts.push('**Relevant Historical Incidents/Near-Misses:**\n');
    incidents.forEach((result, i) => {
      const content = result.document.content;
      const snippet = content.substring(0, 350) + '...';
      parts.push(`**${i + 1}. ${result.document.title}**`);
      parts.push(`*Source: ${result.document.source}*`);
      parts.push(`${snippet}\n`);
      citations.push({
        id: result.document.id,
        title: result.document.title,
        source: result.document.source,
        relevance: Math.round(result.score * 100),
        snippet: content.substring(0, 200)
      });
    });
  }

  if (context && context.zones) {
    const riskyZones = context.zones.filter(z => z.score >= 40);
    if (riskyZones.length > 0) {
      parts.push('\n**Current Conditions Matching Historical Patterns:**');
      riskyZones.forEach(zone => {
        zone.triggeredRules.forEach(rule => {
          parts.push(`- ${zone.zoneName}: "${rule.name}" — similar pattern observed in historical incidents above.`);
        });
      });
    }
  }

  if (regulations.length > 0) {
    parts.push('\n**Applicable Safety Standards:**');
    regulations.slice(0, 2).forEach(result => {
      parts.push(`- *${result.document.title}* (${result.document.source})`);
      citations.push({
        id: result.document.id,
        title: result.document.title,
        source: result.document.source,
        relevance: Math.round(result.score * 100),
        snippet: result.document.content.substring(0, 150)
      });
    });
  }

  if (parts.length === 0) {
    parts.push('No directly matching historical patterns found in the knowledge base for this specific query. However, I recommend reviewing the full incident database for related scenarios.');
  }

  return {
    answer: parts.join('\n'),
    citations,
    confidence: incidents.length > 0 ? 0.85 : 0.5,
    agentType: 'pattern-intelligence'
  };
}

/**
 * Build response about regulations
 */
function buildRegulationResponse(query, searchResults) {
  const parts = [];
  const citations = [];

  const regs = searchResults.filter(r =>
    r.document.category === 'regulation' || r.document.category === 'best-practice'
  );

  if (regs.length > 0) {
    parts.push('**Applicable Regulations and Guidelines:**\n');
    regs.forEach((result, i) => {
      const content = result.document.content;
      parts.push(`**${i + 1}. ${result.document.title}**`);
      parts.push(`*Source: ${result.document.source}*\n`);

      // Extract the most relevant section
      const sections = content.split(/\n\n/);
      const relevantSections = sections.slice(0, 3).join('\n\n');
      parts.push(relevantSections + '\n');

      citations.push({
        id: result.document.id,
        title: result.document.title,
        source: result.document.source,
        relevance: Math.round(result.score * 100),
        snippet: content.substring(0, 200)
      });
    });
  } else {
    parts.push('No specific regulatory references found for this query. Please consult the full OISD/DGMS/Factory Act documentation for comprehensive guidance.');
  }

  return {
    answer: parts.join('\n'),
    citations,
    confidence: regs.length > 0 ? 0.88 : 0.4,
    agentType: 'pattern-intelligence'
  };
}

/**
 * Build response about procedures
 */
function buildProcedureResponse(query, searchResults) {
  const parts = [];
  const citations = [];

  if (searchResults.length > 0) {
    parts.push('**Relevant Procedures and Guidelines:**\n');
    searchResults.slice(0, 3).forEach((result, i) => {
      parts.push(`**${i + 1}. ${result.document.title}**`);
      parts.push(`*Source: ${result.document.source}*\n`);

      // Extract procedure-like content (numbered items, requirements)
      const content = result.document.content;
      const procedureMatch = content.match(/(?:^|\n)(?:\d+\.|(?:[A-Z][A-Z\s]+:)).*(?:\n(?!\n).*){0,5}/gm);
      if (procedureMatch) {
        parts.push(procedureMatch.slice(0, 3).join('\n') + '\n');
      } else {
        parts.push(content.substring(0, 300) + '...\n');
      }

      citations.push({
        id: result.document.id,
        title: result.document.title,
        source: result.document.source,
        relevance: Math.round(result.score * 100),
        snippet: content.substring(0, 150)
      });
    });
  } else {
    parts.push('No specific procedures found for this query in the knowledge base.');
  }

  return {
    answer: parts.join('\n'),
    citations,
    confidence: searchResults.length > 0 ? 0.82 : 0.35,
    agentType: 'pattern-intelligence'
  };
}

/**
 * Build general response
 */
function buildGeneralResponse(query, context, searchResults) {
  const parts = [];
  const citations = [];

  // Check if asking about current plant status
  if (context && (query.includes('status') || query.includes('current') || query.includes('now') || query.includes('overview'))) {
    if (context.overall) {
      parts.push(`**Plant Status Overview:**`);
      parts.push(`- Overall Risk Level: **${context.overall.level}** (Score: ${context.overall.score}/100)`);
      parts.push(`- Average Risk Score: ${context.overall.averageScore}/100`);
      if (context.overall.highestRiskZone) {
        const zone = context.zones.find(z => z.zoneId === context.overall.highestRiskZone);
        if (zone) parts.push(`- Highest Risk Zone: **${zone.zoneName}** (${zone.score}/100)`);
      }
      parts.push(`- Active Alerts: ${context.alertsCount}`);
    }
  }

  // Add knowledge base results
  if (searchResults.length > 0) {
    if (parts.length > 0) parts.push('\n**Related Knowledge Base References:**\n');
    searchResults.slice(0, 3).forEach((result, i) => {
      const snippet = result.document.content.substring(0, 250) + '...';
      parts.push(`**${i + 1}. ${result.document.title}** *(${result.document.source})*`);
      parts.push(`${snippet}\n`);
      citations.push({
        id: result.document.id,
        title: result.document.title,
        source: result.document.source,
        relevance: Math.round(result.score * 100),
        snippet: result.document.content.substring(0, 150)
      });
    });
  }

  if (parts.length === 0) {
    parts.push('I couldn\'t find specific information for your query. Try asking about:\n- A specific zone\'s risk status (e.g., "Why is Zone 1 risky?")\n- Historical incident patterns (e.g., "Has this happened before?")\n- Safety regulations (e.g., "What does OISD say about hot work?")\n- Procedures (e.g., "What\'s the confined space entry protocol?")');
  }

  return {
    answer: parts.join('\n'),
    citations,
    confidence: searchResults.length > 0 ? 0.75 : 0.3,
    agentType: 'pattern-intelligence'
  };
}

/**
 * Get suggested questions based on current plant context
 */
function getSuggestedQuestions(context) {
  const suggestions = [
    'What is the current overall plant risk status?',
    'What does OISD say about hot work near gas sources?',
    'What are the confined space entry requirements?'
  ];

  if (context && context.zones) {
    const riskyZone = context.zones.find(z => z.score >= 40);
    if (riskyZone) {
      suggestions.unshift(`Why is ${riskyZone.zoneName} risky right now?`);
      suggestions.unshift(`Has this pattern in ${riskyZone.zoneName} happened before?`);
    }
  }

  return suggestions.slice(0, 5);
}

module.exports = {
  processQuery,
  getSuggestedQuestions
};

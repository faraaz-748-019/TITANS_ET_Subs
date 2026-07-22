/**
 * Sentinel Knowledge Base
 * Curated corpus of OISD standards, DGMS guidelines, Factory Act clauses,
 * and synthetic incident/near-miss reports for RAG retrieval.
 */

const documents = [
  // ── OISD Standards ──
  {
    id: 'oisd-116-01',
    title: 'OISD Standard 116: Fire Protection Facilities for Petroleum Refineries and Oil/Gas Processing Plants',
    source: 'OISD-STD-116 (Rev 3)',
    category: 'regulation',
    tags: ['fire', 'protection', 'hot-work', 'permit', 'refinery', 'petroleum'],
    content: `OISD Standard 116 mandates comprehensive fire protection facilities in petroleum refineries and oil/gas installations. Key requirements include:

SECTION 4 - FIRE WATER SYSTEM: All process units handling flammable materials shall be provided with a fire water system. The fire water network shall be designed as a ring main system ensuring water availability from at least two directions to any point. Minimum residual pressure at the farthest hydrant shall be 7 kg/cm2 during fire fighting operations.

SECTION 6 - HOT WORK CONTROLS: No hot work (welding, cutting, grinding, or any ignition-source activity) shall be performed in or near areas containing flammable materials without a valid Hot Work Permit. Before issuing a permit, the area must be tested for flammable vapors using a calibrated combustible gas detector. Gas testing must be repeated at intervals not exceeding 2 hours during the work. The permit becomes invalid if gas readings exceed 10% of the Lower Explosive Limit (LEL). A dedicated fire watcher must be present throughout the hot work and for 30 minutes after completion.

SECTION 8 - GAS DETECTION: Fixed gas detection systems shall be provided in all areas where flammable or toxic gases may accumulate. Detectors shall be positioned considering gas density, prevailing wind direction, and potential leak sources. Alarm set points shall be at 20% LEL for flammable gases and at the TLV (Threshold Limit Value) for toxic gases. All alarms shall be connected to the central control room.

SECTION 12 - EMERGENCY RESPONSE: Every installation shall maintain an on-site emergency plan updated annually. The plan shall include zone-wise evacuation routes, assembly points, communication protocols, and mutual aid arrangements with neighboring facilities.`
  },
  {
    id: 'oisd-144-01',
    title: 'OISD Standard 144: Safety Aspects in Functional Areas During Commissioning and Operation',
    source: 'OISD-STD-144',
    category: 'regulation',
    tags: ['commissioning', 'operation', 'safety', 'permit-to-work', 'isolation'],
    content: `OISD Standard 144 covers safety requirements during commissioning and operation of petroleum installations.

PERMIT TO WORK SYSTEM: A formal Permit to Work (PTW) system shall be implemented for all non-routine activities. Permits required include: Hot Work Permit, Confined Space Entry Permit, Electrical Isolation Permit, Height Work Permit, and Excavation Permit. No two incompatible permits shall be active simultaneously in the same zone without a cross-referencing risk assessment. The permit issuing authority must physically verify site conditions before signing.

SHIFT HANDOVER: A structured shift handover procedure is mandatory. The outgoing shift supervisor must brief the incoming supervisor on: all active permits, ongoing maintenance work, abnormal plant conditions, equipment under isolation, and any safety concerns. Minimum 15-minute overlap between shifts is required. During shift changeover, no new high-risk permits shall be issued unless explicitly approved by the senior-most on-site authority.

SIMULTANEOUS OPERATIONS (SIMOPS): When multiple activities occur in the same or adjacent zones, a SIMOPS review must be conducted. The review shall identify potential interactions between activities and define additional control measures. The review authority shall be independent of the teams performing the work.`
  },
  {
    id: 'oisd-154-01',
    title: 'OISD Standard 154: Safety Aspects in Design of Steel Plants',
    source: 'OISD-STD-154',
    category: 'regulation',
    tags: ['steel', 'coke-oven', 'blast-furnace', 'gas', 'safety', 'design'],
    content: `OISD Standard 154 addresses safety requirements specific to integrated steel plants.

COKE OVEN BATTERIES: Coke oven gas (COG) contains H2 (55-60%), CH4 (23-27%), CO (5-8%), and other combustible components. The LEL of COG mixture is approximately 5% by volume. Continuous gas monitoring is mandatory at all battery tops, oven doors, and ascension pipe areas. Any gas leak detection shall immediately halt all hot work in the affected zone and adjacent zones. Personnel working on battery tops shall carry personal H2S monitors since COG contains 2-5 g/Nm3 of H2S.

BLAST FURNACE AREA: CO is the primary hazard in blast furnace operations. CO concentration shall be continuously monitored at cast house floor level, stock house, and all enclosed areas. CO alarm levels: First alarm at 35 ppm, evacuation alarm at 100 ppm. During tapping operations, additional spot monitoring is required. The blast furnace gas (BFG) network shall be equipped with water seals and bleeder stacks.

GAS RECOVERY AND BY-PRODUCT PLANTS: Gas recovery units handling COG, BFG, and converter gas shall be classified as Zone 1 hazardous areas. All electrical equipment shall be flameproof or intrinsically safe. Entry into vessels, columns, and confined spaces in gas recovery areas requires a Confined Space Entry Permit with continuous O2 monitoring (minimum 19.5%) and toxic gas monitoring.`
  },
  // ── DGMS Guidelines ──
  {
    id: 'dgms-conf-01',
    title: 'DGMS Technical Circular: Safety in Confined Space Operations',
    source: 'DGMS Circular No. 07/2019',
    category: 'regulation',
    tags: ['confined-space', 'entry', 'oxygen', 'ventilation', 'rescue'],
    content: `The Directorate General of Mines Safety issues guidelines for confined space entry in industrial operations.

DEFINITION: A confined space is any area not designed for continuous occupancy with limited entry/exit, potential for hazardous atmosphere, or risk of engulfment. Examples include storage tanks, vessels, silos, pits, trenches deeper than 1.2m, and enclosed process equipment.

PRE-ENTRY REQUIREMENTS: Before any person enters a confined space: (1) The space must be isolated from all energy sources including electrical, mechanical, hydraulic, and pneumatic. (2) Atmosphere testing must confirm O2 between 19.5% and 23%, combustible gases below 10% LEL, and toxic gases below their respective TLVs. (3) Continuous forced ventilation must be established. (4) A trained rescue team with self-contained breathing apparatus must be stationed at the entry point. (5) Continuous atmospheric monitoring must be maintained throughout the entry.

CRITICAL RULE: If oxygen drops below 19.5% or combustible gas exceeds 10% LEL during the entry, all personnel must evacuate immediately. The entry permit is automatically revoked and cannot be re-issued until conditions are re-verified and the cause of atmospheric change is identified and rectified.

SHIFT CHANGE PROTOCOL: Confined space entries shall NOT continue across shift changes unless the incoming shift supervisor explicitly re-validates all safety conditions and signs the permit continuation. The standby rescue team must be fully briefed during handover.`
  },
  {
    id: 'dgms-gas-01',
    title: 'DGMS Guidelines on Gas Monitoring and Detection Systems',
    source: 'DGMS Tech Circular 12/2020',
    category: 'regulation',
    tags: ['gas', 'monitoring', 'detection', 'H2S', 'CO', 'CH4', 'alarm'],
    content: `DGMS prescribes mandatory gas monitoring requirements for hazardous industrial installations.

FIXED MONITORING: All areas where flammable or toxic gases may be released shall have fixed continuous gas monitors. Sensor placement shall consider: gas density relative to air, potential leak sources, ventilation patterns, and personnel access routes. Minimum sensor density: one detector per 200 sq.m in open areas, one per 100 sq.m in enclosed/semi-enclosed areas.

ALARM LEVELS: Two-stage alarm system required: (1) WARNING alarm at 20% LEL for flammable gases or at TLV for toxic gases. (2) DANGER alarm at 40% LEL for flammable gases or at 3x TLV for toxic gases. H2S specific: WARNING at 10 ppm, DANGER at 20 ppm. CO specific: WARNING at 35 ppm, DANGER at 100 ppm.

CORRELATION REQUIREMENT: Gas monitoring data shall be correlated with process parameters (temperature, pressure, flow rates) and maintenance/permit data. A sudden rise in gas readings concurrent with active maintenance or permit work shall trigger an automatic review of the activity and potential stop-work authority. This correlation shall be automated where technically feasible.

CALIBRATION: All gas detectors must be calibrated at intervals not exceeding 90 days using certified calibration gases. Bump testing shall be done at the start of each shift for portable detectors.`
  },
  // ── Factory Act ──
  {
    id: 'factory-act-7a',
    title: 'Factories Act 1948 — Section 7A: General Duties of the Occupier',
    source: 'Factories Act 1948, Section 7A',
    category: 'regulation',
    tags: ['occupier', 'duty', 'health', 'safety', 'welfare', 'general'],
    content: `Section 7A of the Factories Act, 1948 establishes the general duties of every occupier of a factory:

(1) Every occupier shall ensure, so far as is reasonably practicable, the health, safety and welfare of all workers while they are at work in the factory.

(2) Without prejudice to the generality of (1), the matters to which the duty extends include: (a) the provision and maintenance of plant and systems of work that are safe and without risks to health; (b) the arrangements for ensuring safety and absence of risks to health in connection with the use, handling, storage and transport of articles and substances; (c) the provision of such information, instruction, training and supervision as are necessary to ensure the health and safety of all workers at work; (d) the maintenance of all workplaces in a condition that is safe and without risks to health and the provision and maintenance of means of access to and egress from such places that are safe; (e) the provision, maintenance or monitoring of such working environment that is safe and without risks to health.

(3) Every occupier shall prepare a written statement of general policy with respect to the health and safety of workers and the organization for carrying out that policy.`
  },
  {
    id: 'factory-act-36',
    title: 'Factories Act 1948 — Section 36: Precautions Against Dangerous Fumes',
    source: 'Factories Act 1948, Section 36',
    category: 'regulation',
    tags: ['fumes', 'gas', 'confined-space', 'toxic', 'ventilation'],
    content: `Section 36 of the Factories Act 1948 governs precautions regarding dangerous fumes and gases:

(1) No person shall be required or allowed to enter any chamber, tank, vat, pit, pipe, flue or other confined space in a factory in which any gas, fume, vapour or dust is likely to be present to such an extent as to involve risk to persons being overcome thereby, unless it is provided with a manhole of adequate size or other effective means of egress.

(2) No person shall enter or be allowed to enter any such confined space until all practicable measures have been taken to remove any gas, fume, vapour or dust which may be present and to prevent any ingress thereof, and unless: (a) a certificate in writing has been given by a competent person based on a test carried out that the space is reasonably free from dangerous gas, fume, vapour or dust; (b) suitable breathing apparatus and a belt securely attached to a rope and suitable reviving apparatus have been provided.

(3) No portable electric light of voltage exceeding 24 volts shall be used inside any such confined space.

(4) Where any person has entered any such confined space, a responsible person shall keep watch outside and shall be provided with suitable breathing apparatus and have been trained in its use.`
  },
  {
    id: 'factory-act-38',
    title: 'Factories Act 1948 — Section 38: Precautions in Case of Fire',
    source: 'Factories Act 1948, Section 38',
    category: 'regulation',
    tags: ['fire', 'escape', 'evacuation', 'alarm', 'exit'],
    content: `Section 38 of the Factories Act 1948 mandates fire safety precautions:

(1) In every factory, all practicable measures shall be taken to prevent outbreak of fire and its spread, both internally and externally, and to provide and maintain: (a) safe means of escape for all persons in the event of a fire; (b) the necessary equipment and facilities for extinguishing fire.

(2) Effective measures shall be taken to ensure that in every factory all workers are familiar with the means of escape in case of fire and have been adequately trained in the routine to be followed in such an event.

(3) The State Government may make rules requiring the measures to be adopted in specific cases including: provision of fire extinguishing equipment, fire alarm systems, escape routes, fire drills frequency (minimum quarterly), and display of fire orders and evacuation plans at conspicuous locations.`
  },
  // ── Incident Reports (Synthetic, based on real patterns) ──
  {
    id: 'incident-001',
    title: 'Incident Report: Coke Oven Battery Gas Leak During Hot Work — Fatality',
    source: 'Synthetic Safety Report (based on Vizag Steel Plant patterns)',
    category: 'incident',
    tags: ['coke-oven', 'gas-leak', 'hot-work', 'fatality', 'CO', 'H2S', 'compound-risk'],
    content: `INCIDENT REFERENCE: INC-2024-0847
DATE: 14-Mar-2024
LOCATION: Coke Oven Battery #3, Zone 1
SEVERITY: Fatal — 2 workers killed, 3 hospitalized

SEQUENCE OF EVENTS: At 14:30 hrs, a hot work permit was issued for repair welding on a buckstay support bracket at Oven #37. Gas sensors on the battery top showed CO at 28 ppm (within normal range) and H2S at 6 ppm at permit issuance time.

At 15:15 hrs, during pushing of Oven #38 (adjacent), a crack in the oven wall caused COG leakage. Battery top sensors detected a gradual rise: CO reached 42 ppm by 15:20 and 78 ppm by 15:30. H2S rose to 12 ppm by 15:25 and 19 ppm by 15:35. The gas readings were displayed in the central control room but no automated cross-reference was made with the active hot work permit.

At 15:38 hrs, the welding arc ignited a pocket of accumulated COG. The resulting flash fire engulfed the work area. Two welders sustained fatal burns. The fire watcher and two nearby workers suffered serious burns and gas inhalation.

ROOT CAUSE ANALYSIS: (1) No automated system existed to correlate rising gas readings with active hot work permits. (2) The control room operator was monitoring multiple screens and did not notice the gradual gas rise — individual readings were below the DANGER threshold but the trend was clearly upward. (3) The hot work permit specified gas re-testing every 2 hours, but the next test was not due until 16:30. (4) Pushing of adjacent oven was not communicated to the hot work permit issuer.

KEY FINDING: A compound risk detection system that correlated gas sensor trends with active permits would have flagged this combination at approximately 15:20 — 18 minutes before the ignition, when CO first exceeded normal baseline while hot work was active. Single-sensor alarm would have triggered only at 15:35 when H2S hit 19 ppm (near danger threshold), providing only 3 minutes warning.`
  },
  {
    id: 'incident-002',
    title: 'Incident Report: Confined Space Asphyxiation During Shift Changeover',
    source: 'Synthetic Safety Report',
    category: 'incident',
    tags: ['confined-space', 'asphyxiation', 'oxygen', 'shift-change', 'supervision'],
    content: `INCIDENT REFERENCE: INC-2023-1203
DATE: 07-Aug-2023
LOCATION: Gas Recovery Unit, Vessel V-301, Zone 3
SEVERITY: Fatal — 1 worker killed

SEQUENCE OF EVENTS: At 13:40 hrs, a confined space entry permit was issued for internal inspection of vessel V-301. Entry was made by two inspectors with continuous O2 monitoring (initial reading: 20.8%). A standby rescue team was posted at the manhole.

At 13:55 hrs, the afternoon shift changeover began. The standby rescue team was recalled for the shift handover briefing scheduled at 14:00. A replacement team was supposed to arrive but the incoming shift supervisor was delayed.

At 14:05 hrs, residual nitrogen from an incomplete purge began displacing oxygen in the lower section of the vessel. O2 dropped to 19.2% then rapidly to 17.8%. The portable O2 alarm on Inspector #1 triggered, but the standby rescue team position was unmanned.

Inspector #2 attempted to assist Inspector #1 who had collapsed. Both were eventually rescued at 14:15 when the incoming rescue team arrived, but Inspector #1 could not be revived.

ROOT CAUSE ANALYSIS: (1) Confined space entry continued across shift changeover without formal re-validation. (2) No system flagged the gap in rescue team coverage during changeover. (3) The shift handover procedure did not require physical verification of active confined space entries. (4) The nitrogen purge isolation was not positive — residual N2 leaked through a passing valve.

KEY FINDING: A compound risk system would have flagged the combination of active confined space entry + shift changeover + rescue team reassignment at 13:55, providing at least 10 minutes to ensure continuity of safety coverage before the oxygen depletion occurred.`
  },
  {
    id: 'incident-003',
    title: 'Incident Report: Boiler Explosion from Undetected Pressure-Temperature Cascade',
    source: 'Synthetic Safety Report',
    category: 'incident',
    tags: ['boiler', 'explosion', 'pressure', 'temperature', 'vibration', 'cascade'],
    content: `INCIDENT REFERENCE: INC-2024-0392
DATE: 22-Jan-2024
LOCATION: Boiler House, Boiler #2, Zone 5
SEVERITY: Major Property Damage — 1 serious injury

SEQUENCE OF EVENTS: At 02:30 hrs (night shift), the economizer tube in Boiler #2 developed a partial blockage due to scale buildup. This caused localized overheating — temperature sensors showed a 15°C rise over 30 minutes, within the normal variation band and below the alarm setpoint.

At 03:00 hrs, the feedwater flow reduction caused by the blockage led to a gradual pressure buildup. Pressure rose from 1050 kPa to 1180 kPa over 45 minutes. The pressure alarm was set at 1250 kPa.

At 03:15 hrs, vibration sensors on the boiler registered increased readings (from 5.2 to 7.8 mm/s) due to water hammer effects from the disrupted flow. Vibration alarm was set at 10 mm/s.

At 03:45 hrs, the pressure reached 1240 kPa (still below alarm) and temperature had risen 28°C above baseline. The combination of sustained high pressure with rising temperature and vibration — while each was individually below its alarm threshold — indicated an imminent tube failure.

At 03:52 hrs, the economizer tube ruptured, causing a steam explosion. The boiler operator sustained burns from steam release.

ROOT CAUSE ANALYSIS: (1) Each parameter individually was below its alarm threshold. (2) The night shift had minimum manning — only one operator monitoring 3 boilers. (3) No system correlated the simultaneous rise in temperature, pressure, and vibration as a compound failure indicator.

KEY FINDING: A compound detection system monitoring the rate-of-change correlation between temperature, pressure, and vibration would have identified the cascade pattern at approximately 03:15 — 37 minutes before the rupture. Individual sensor alarms would not have triggered until 03:50 (pressure) at the earliest.`
  },
  {
    id: 'incident-004',
    title: 'Incident Report: Chemical Storage Fire from Incompatible Material Storage',
    source: 'Synthetic Safety Report',
    category: 'incident',
    tags: ['chemical', 'storage', 'fire', 'incompatible', 'temperature'],
    content: `INCIDENT REFERENCE: INC-2023-0654
DATE: 15-May-2023
LOCATION: Chemical Storage Yard, Bay C, Zone 4
SEVERITY: Major Fire — 2 minor injuries, significant material loss

SEQUENCE OF EVENTS: During routine stock replenishment, drums of sodium hypochlorite solution were placed in Bay C, which already contained drums of hydrochloric acid. This violated the incompatible materials segregation requirement.

Ambient temperature in the open storage yard reached 44°C (summer peak). Temperature sensors recorded a gradual rise from 38°C to 44°C over 3 hours, which was attributed to seasonal weather and did not trigger any alarm.

At 14:30 hrs, a leaking sodium hypochlorite drum came in contact with a corroded hydrochloric acid drum, initiating a vigorous exothermic reaction producing chlorine gas. The heat from the reaction ignited nearby packaging material.

ROOT CAUSE ANALYSIS: (1) Material placement was done by a new worker during shift changeover with inadequate supervision. (2) The inventory management system did not cross-check material compatibility. (3) Rising ambient temperature was not flagged as a compounding factor for reactive chemical storage.

KEY FINDING: A compound risk system tracking material placement records + ambient temperature trends + shift manning levels would have flagged the combination of a new-worker material handling operation + high ambient temperature + shift changeover reduced supervision before the incident.`
  },
  {
    id: 'incident-005',
    title: 'Incident Report: Blast Furnace CO Leak During Shift Change',
    source: 'Synthetic Safety Report',
    category: 'incident',
    tags: ['blast-furnace', 'CO', 'leak', 'shift-change', 'cast-house', 'gas'],
    content: `INCIDENT REFERENCE: INC-2024-1067
DATE: 03-Sep-2024
LOCATION: Blast Furnace Cast House, Zone 2
SEVERITY: Serious — 4 workers hospitalized (CO poisoning)

SEQUENCE OF EVENTS: At 05:45 hrs, during the morning shift changeover, a seal on the blast furnace gas uptake duct developed a crack. BFG began leaking into the cast house at a low rate.

CO sensors registered a rise from baseline 22 ppm to 38 ppm by 05:55. This crossed the first alarm level (35 ppm) but the alarm was acknowledged by the outgoing night shift operator who attributed it to normal tapping-related fluctuation. He intended to mention it in the shift handover.

At 06:00 hrs, the shift handover was conducted in the control room (away from the cast house floor). The outgoing operator mentioned "slight CO rise" but did not convey urgency. Meanwhile, CO on the cast house floor continued rising to 65 ppm by 06:10.

At 06:15 hrs, four workers from the incoming morning shift entered the cast house for routine tapping preparation without checking the gas monitoring display. Two workers collapsed at 06:20 when CO reached 95 ppm.

ROOT CAUSE ANALYSIS: (1) The acknowledged alarm was not automatically escalated when the gas continued to rise. (2) Shift handover did not include a mandatory check of active alarms and gas readings. (3) Workers entered the hazardous area without verifying current atmospheric conditions.

KEY FINDING: A compound risk system would have detected: rising CO + shift changeover + alarm acknowledgment without resolution + workers entering zone = CRITICAL COMPOUND RISK, triggering an automatic escalation at 06:00, 20 minutes before workers collapsed.`
  },
  // ── Near-Miss Reports ──
  {
    id: 'nearmiss-001',
    title: 'Near-Miss Report: H2S Detection During Routine Maintenance — Coke Oven Area',
    source: 'Synthetic Near-Miss Report',
    category: 'near-miss',
    tags: ['H2S', 'maintenance', 'coke-oven', 'detection', 'near-miss'],
    content: `NEAR-MISS REFERENCE: NM-2024-0156
DATE: 28-Feb-2024
LOCATION: Coke Oven By-Product Plant, Zone 1
SEVERITY: Potential Fatal — Averted

SUMMARY: During scheduled maintenance on a tar decanter pump, a technician's portable H2S monitor alarmed at 12 ppm. The area's fixed H2S detector showed only 7 ppm — the portable detector was closer to the pump seal which was the leak source. The technician immediately evacuated and reported. Investigation found a deteriorating pump mechanical seal releasing small quantities of H2S-rich gas.

LESSONS: (1) Fixed area monitors may not detect localized leaks near specific equipment. (2) Portable personal monitors are essential for maintenance workers. (3) If a compound risk system had been correlating maintenance activity on aging equipment with H2S baseline trends, it could have predicted increased leak risk and mandated enhanced monitoring before the work started.`
  },
  {
    id: 'nearmiss-002',
    title: 'Near-Miss Report: Oxygen Depletion in Gas Recovery Unit Vessel',
    source: 'Synthetic Near-Miss Report',
    category: 'near-miss',
    tags: ['oxygen', 'depletion', 'gas-recovery', 'nitrogen', 'near-miss', 'confined-space'],
    content: `NEAR-MISS REFERENCE: NM-2023-0891
DATE: 11-Nov-2023
LOCATION: Gas Recovery Unit, Scrubber Column S-201, Zone 3
SEVERITY: Potential Fatal — Averted

SUMMARY: A confined space entry permit was issued for inspection of Scrubber S-201 after nitrogen purging. Initial O2 readings were 20.5%. During entry, the inspector noticed condensation forming on vessel walls and a slight headache. He checked his O2 meter — reading showed 19.1% and dropping. He immediately exited. Investigation revealed that residual coke oven gas trapped in the scrubber packing was slowly releasing as the vessel warmed up during inspection, displacing oxygen.

LESSONS: (1) Initial atmospheric testing may not reveal hazards that develop over time. (2) Continuous monitoring is essential, not just pre-entry testing. (3) Temperature changes inside vessels can release trapped gases. (4) A compound risk system tracking vessel history (previous contents, purge records) with real-time O2 monitoring could have flagged this vessel as higher risk due to its COG service history.`
  },
  {
    id: 'nearmiss-003',
    title: 'Near-Miss Report: Vibration Anomaly Detected Before Bearing Failure — Boiler House',
    source: 'Synthetic Near-Miss Report',
    category: 'near-miss',
    tags: ['vibration', 'bearing', 'failure', 'boiler', 'predictive', 'near-miss'],
    content: `NEAR-MISS REFERENCE: NM-2024-0423
DATE: 19-Jun-2024
LOCATION: Boiler House, Feedwater Pump FWP-02, Zone 5
SEVERITY: Potential Major Equipment Damage — Averted

SUMMARY: Vibration monitoring on feedwater pump FWP-02 showed a gradual increase from 4.1 mm/s to 6.8 mm/s over a 48-hour period. The vibration alarm was set at 10 mm/s. A predictive maintenance analyst noticed the trend during routine data review and recommended immediate inspection. The pump bearing was found to be in early failure mode — replacement prevented a catastrophic seizure that would have caused loss of feedwater to Boiler #3 with potential pressure transient.

LESSONS: (1) Trend analysis is more valuable than absolute threshold alarms. (2) A compound risk system correlating vibration trends with pump runtime hours, maintenance history, and boiler operating parameters could have flagged this earlier. (3) The 48-hour detection window was only possible because an analyst manually reviewed trends — an automated system would have detected the anomaly rate-of-change within 6 hours.`
  },
  // ── Best Practice Guidelines ──
  {
    id: 'bp-compound-01',
    title: 'Best Practice: Compound Risk Assessment in Multi-Hazard Industrial Environments',
    source: 'Industrial Safety Best Practices Handbook',
    category: 'best-practice',
    tags: ['compound-risk', 'multi-hazard', 'correlation', 'assessment', 'best-practice'],
    content: `COMPOUND RISK ASSESSMENT recognizes that the most severe industrial accidents result not from single failures but from the simultaneous occurrence of multiple hazardous conditions that individually may appear manageable.

PRINCIPLE 1 — SIGNAL CORRELATION: Safety systems must correlate data from multiple independent sources: process sensors (gas, temperature, pressure, vibration), administrative controls (permits, shift schedules, manning levels), and operational context (maintenance activities, process transitions, weather conditions).

PRINCIPLE 2 — TEMPORAL CONTEXT: The timing of concurrent conditions matters critically. A hot work permit issued when gas readings are stable is very different from a hot work permit active when gas readings show an upward trend. Safety systems must consider rate-of-change, not just absolute values.

PRINCIPLE 3 — DEFENSE-IN-DEPTH MONITORING: When administrative controls (permits, procedures, supervision) are weakened (e.g., during shift changes, holiday manning, emergency situations), the threshold for technical alarms should be automatically lowered to compensate.

PRINCIPLE 4 — EXPLAINABILITY: All risk assessments must be explainable — personnel must understand WHY a risk level is elevated, which signals are contributing, and what specific actions will reduce it. Black-box risk scores are dangerous because they may be ignored or misinterpreted.

PRINCIPLE 5 — LEAD TIME: The value of a compound risk system is measured in lead time — how many minutes of additional warning does it provide compared to traditional single-parameter alarm systems? Even 5-10 minutes of additional lead time can be the difference between a near-miss and a fatality.`
  },
  {
    id: 'bp-shift-01',
    title: 'Best Practice: Safety During Shift Changeovers in Continuous Process Plants',
    source: 'Industrial Safety Best Practices Handbook',
    category: 'best-practice',
    tags: ['shift', 'changeover', 'handover', 'supervision', 'best-practice'],
    content: `Shift changeovers are recognized as high-risk periods in continuous process operations. Statistical analysis shows that approximately 20% of industrial incidents occur within 30 minutes of a shift change.

RISK FACTORS DURING CHANGEOVER: (1) Divided attention — outgoing crew mentally disengaging, incoming crew not yet fully situationally aware. (2) Communication gaps — critical information lost in verbal handover. (3) Supervision gaps — dual-reporting period where neither shift supervisor has full ownership. (4) Active permit continuity — permits issued by outgoing shift may not be fully understood by incoming shift. (5) Monitoring gaps — control room handover may leave alarm systems unattended for minutes.

RECOMMENDED CONTROLS: (1) Automated flagging of all active high-risk activities during changeover windows. (2) Mandatory electronic permit status review during handover. (3) Increased sensor monitoring sensitivity during changeover periods. (4) Prohibition on issuing new high-risk permits during changeover windows (15 minutes before to 15 minutes after). (5) Physical verification of all active work sites by incoming shift supervisor within 30 minutes of taking charge.`
  }
];

/**
 * Simple text tokenizer for search
 */
function tokenize(text) {
  return text.toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(t => t.length > 2);
}

/**
 * Compute term frequency for a document
 */
function computeTF(tokens) {
  const tf = {};
  tokens.forEach(t => { tf[t] = (tf[t] || 0) + 1; });
  const len = tokens.length || 1;
  Object.keys(tf).forEach(t => { tf[t] /= len; });
  return tf;
}

/**
 * Build the search index
 */
function buildIndex() {
  const docCount = documents.length;
  const allTokens = documents.map(doc => {
    const text = `${doc.title} ${doc.tags.join(' ')} ${doc.content}`;
    return tokenize(text);
  });

  // Compute IDF
  const df = {};
  allTokens.forEach(tokens => {
    const unique = new Set(tokens);
    unique.forEach(t => { df[t] = (df[t] || 0) + 1; });
  });
  const idf = {};
  Object.keys(df).forEach(t => {
    idf[t] = Math.log((docCount + 1) / (df[t] + 1)) + 1;
  });

  // Compute TF-IDF vectors per document
  const vectors = allTokens.map(tokens => {
    const tf = computeTF(tokens);
    const vec = {};
    Object.keys(tf).forEach(t => {
      vec[t] = tf[t] * (idf[t] || 1);
    });
    return vec;
  });

  return { idf, vectors };
}

/**
 * Cosine similarity between two sparse vectors
 */
function cosineSimilarity(vecA, vecB) {
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;

  Object.keys(vecA).forEach(t => {
    normA += vecA[t] * vecA[t];
    if (vecB[t]) dotProduct += vecA[t] * vecB[t];
  });
  Object.keys(vecB).forEach(t => {
    normB += vecB[t] * vecB[t];
  });

  normA = Math.sqrt(normA);
  normB = Math.sqrt(normB);

  if (normA === 0 || normB === 0) return 0;
  return dotProduct / (normA * normB);
}

// Build index on load
const index = buildIndex();

/**
 * Search the knowledge base
 * @param {string} query - The search query
 * @param {number} topK - Number of results to return
 * @returns {Array} - Top matching documents with scores
 */
function search(query, topK = 3) {
  const queryTokens = tokenize(query);
  const queryTF = computeTF(queryTokens);
  const queryVec = {};
  Object.keys(queryTF).forEach(t => {
    queryVec[t] = queryTF[t] * (index.idf[t] || 1);
  });

  const scores = documents.map((doc, i) => ({
    document: doc,
    score: cosineSimilarity(queryVec, index.vectors[i])
  }));

  scores.sort((a, b) => b.score - a.score);
  return scores.slice(0, topK).filter(s => s.score > 0.01);
}

/**
 * Get a document by ID
 */
function getDocument(id) {
  return documents.find(d => d.id === id);
}

/**
 * Get all documents in a category
 */
function getByCategory(category) {
  return documents.filter(d => d.category === category);
}

/**
 * Get all documents
 */
function getAllDocuments() {
  return documents;
}

module.exports = {
  search,
  getDocument,
  getByCategory,
  getAllDocuments,
  documents
};

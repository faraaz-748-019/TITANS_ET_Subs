# 🛡️ Sentinel — AI-Powered Industrial Safety Intelligence Platform

**Zero-Harm Operations Through Compound Risk Detection**

Sentinel is a real-time compound-risk detection system for heavy industrial plants (steel, oil & gas, chemical) that fuses IoT sensor data, permit-to-work logs, shift records, and zone data into one predictive risk layer — catching dangerous combinations that no single sensor or system would flag alone.

---

## 🚀 Quick Start

```bash
npm install
npm start
```

Then open **http://localhost:3000** in your browser.

---

## 🏗 Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        FRONTEND (Browser)                       │
│  ┌──────────┐ ┌────────────┐ ┌──────────┐ ┌─────────────────┐  │
│  │ SVG Plant│ │ AI Agents  │ │ RAG Chat │ │ Compliance View │  │
│  │ Heatmap  │ │   Panel    │ │ Assistant│ │   Dashboard     │  │
│  └──────────┘ └────────────┘ └──────────┘ └─────────────────┘  │
│       ↕ WebSocket (real-time bi-directional)                    │
├─────────────────────────────────────────────────────────────────┤
│                        BACKEND (Node.js)                        │
│  ┌──────────────┐  ┌──────────────┐  ┌────────────────────┐    │
│  │ Data         │  │ Risk Fusion  │  │ Response           │    │
│  │ Simulator    │→ │ Engine       │→ │ Orchestrator       │    │
│  │ (6 zones,    │  │ (15 compound │  │ (Alert escalation, │    │
│  │  42 sensors, │  │  rules +     │  │  incident reports, │    │
│  │  permits,    │  │  Z-score     │  │  evacuation)       │    │
│  │  shifts)     │  │  anomaly)    │  │                    │    │
│  └──────────────┘  └──────────────┘  └────────────────────┘    │
│  ┌──────────────┐  ┌──────────────┐                            │
│  │ RAG Agent    │  │ Compliance   │                            │
│  │ (TF-IDF +   │  │ Auditor      │                            │
│  │  16-doc      │  │ (15 OISD/    │                            │
│  │  knowledge   │  │  DGMS/Factory│                            │
│  │  base)       │  │  Act checks) │                            │
│  └──────────────┘  └──────────────┘                            │
└─────────────────────────────────────────────────────────────────┘
```

### Data Flow

1. **Data Simulator** generates realistic sensor readings (H₂S, CO, CH₄, O₂, temperature, vibration, pressure) for 6 industrial zones every 2 seconds using an Ornstein-Uhlenbeck mean-reverting random walk
2. **Risk Fusion Engine** evaluates 15 compound rules against the combined sensor + permit + shift data, computing a 0–100 composite risk score per zone with full explainability
3. **Response Orchestrator** monitors risk scores and triggers escalation sequences (alerts → incident creation → evacuation → auto-drafted reports) when thresholds are crossed
4. **RAG Agent** provides natural-language answers grounded in a curated knowledge base of OISD standards, DGMS guidelines, Factory Act sections, and synthetic incident/near-miss reports
5. **Compliance Auditor** continuously evaluates plant state against 15 regulatory checklist items
6. All data streams via **WebSocket** to the browser for live animated rendering

### Risk Fusion Logic

The engine catches dangerous *combinations* that individual sensor alarms miss:

| Rule | Signals Correlated | Why It Matters |
|------|-------------------|----------------|
| Hot Work + Rising Gas | CH₄/CO sensors + Hot Work Permit | Ignition risk near combustible atmosphere |
| Confined Space + Low O₂ | O₂ sensor + CSE Permit | Asphyxiation risk |
| Confined Space + Shift Change | CSE Permit + Shift Schedule | Supervision gap during changeover |
| Pressure-Temperature Cascade | Pressure + Temp + Vibration sensors | Pre-failure signature (boiler/equipment) |
| Multiple Sensor Anomalies | 3+ sensors in alarm | Major process upset |
| Gas Leak + Hot Work (Other Zone) | Gas sensors + Hot Work Permit (plant-wide) | Gas migration through ducts/drains |

Each alert includes a **reasoning trail** showing exactly which signals combined and how they contributed to the score.

### RAG Knowledge Base

16 curated documents including:
- **OISD Standards**: 116 (Fire Protection), 144 (PTW/Shift Handover), 154 (Steel Plants)
- **DGMS Circulars**: Confined Space Safety, Gas Monitoring Requirements
- **Factory Act 1948**: Sections 7A, 36, 38
- **Incident Reports**: 5 synthetic reports modeled on real Indian industrial accidents
- **Near-Miss Reports**: 3 near-miss case studies
- **Best Practices**: Compound risk assessment, shift changeover safety

Search uses TF-IDF vectorization with cosine similarity ranking.

---

## 📸 Features & Screenshots

### 1. Live Digital Twin Dashboard
![Dashboard](docs/images/01_dashboard.png)
*Real-time SVG plant heatmap with compound risk scores, active permits, and multi-agent monitoring.*

### 2. Explainable AI Reasoning Trail
![Reasoning Trail](docs/images/04_reasoning_trail.png)
*Visualizing exactly how multiple signals (gas sensors + hot work permits) combine to form a critical risk score.*

### 3. Critical Alert & Escalation
![Critical Alert](docs/images/05_critical_alert.png)
*Full-screen takeover when compound risk crosses emergency thresholds, ensuring immediate attention.*

### 4. Situation Room & Auto-Drafted Reports
![Situation Room](docs/images/06_situation_room.png)
*Incident timeline and preliminary report automatically generated for rapid response.*

### 5. RAG AI Assistant
![AI Assistant](docs/images/02_ai_assistant.png)
*Context-aware chat grounded in OISD/DGMS safety regulations with source citations.*

### 6. Real-Time Compliance Auditor
![Compliance](docs/images/03_compliance.png)
*Continuous evaluation of plant state against 15 regulatory checklist items.*

### 7. Confined Space Scenario Alert
![Confined Space Alert](docs/images/07_confined_space_alert.png)
*Detecting high-risk overlaps: Confined space entry during a shift changeover, directly referencing OISD-144 requirements.*

---

## 🎬 Demo Script

Follow this exact sequence for the most impressive live demo:

### 1. Boot Sequence (0:00–0:20)
- Open `http://localhost:3000`
- Watch the cinematic boot sequence: sensor grid connecting, agents coming online, knowledge base indexing
- The dashboard appears with all 6 zones in safe/guarded state

### 2. Normal Operations (0:20–0:45)
- Point out the **SVG plant map** with live pulsing zones
- Click **Zone 1 (Coke Oven Battery)** → show live sensor readings, sparkline charts, and permit details in the right panel
- Point out the **AI Agents panel** on the left — all 5 agents monitoring
- Note the **real-time risk score** in the header updating every 2 seconds

### 3. Inject Scenario — Coke Oven Gas Spike (0:45–1:30)
- Click the **💥 Coke Oven Spike** button in the bottom bar
- Watch in real-time as:
  - Zone 1 turns from green → amber → red on the heatmap
  - Risk score climbs from ~20 → 40 → 65 → 85+
  - Toast alerts slide in from the right
  - Agent cards light up: Risk Engine → Permit Analyzer → Response Orchestrator
  - **Reasoning trail animation** fires: Gas Sensor → + Hot Work Permit → + Trend → Risk Score 92
  - **Full-screen critical alert** takes over the screen
- Click **"ACKNOWLEDGE & ENTER SITUATION ROOM"**
- Show the auto-generated **incident timeline** and **preliminary incident report**

### 4. RAG Chat Follow-Up (1:30–2:00)
- Go back to Dashboard, click the **AI Assistant** tab
- Ask: **"Why is Zone 1 risky right now?"**
- Show the grounded response with **source citations** (OISD-116, OISD-154, incident reports)
- Ask: **"Has this pattern happened before?"**
- Show matching historical incidents with specific details

### 5. Compliance Dashboard (2:00–2:15)
- Click **Compliance** tab
- Show the regulatory checklist with pass/fail/warning status
- Click **"Export Audit Summary"** to download the report
- Point out the items that turned WARNING/FAIL due to the active scenario

### 6. Command Bar (2:15–2:25)
- Type in the command bar: **"show all zones with active hot work"**
- Watch zones highlight on the map

### 7. Reset & Closing (2:25–2:30)
- Click **✓ Reset** to restore normal operations
- Show everything returning to green — system resilience

---

## 📁 Project Structure

```
sentinel/
├── server.js                    # Express + WebSocket server
├── package.json                 # Dependencies (no version pinning)
├── modules/
│   ├── dataSimulator.js         # Sensor, permit, shift simulation
│   ├── riskEngine.js            # 15 compound risk rules + Z-score anomaly
│   ├── ragAgent.js              # TF-IDF RAG with context-aware responses
│   ├── responseOrchestrator.js  # Alert escalation + incident reports
│   ├── complianceAuditor.js     # 15 regulatory checklist items
│   └── knowledgeBase.js         # 16-document OISD/DGMS/incident corpus
├── public/
│   ├── index.html               # SPA shell with inline SVG plant map
│   ├── css/
│   │   └── main.css             # Full design system (dark industrial theme)
│   └── js/
│       ├── app.js               # Main controller + WebSocket
│       ├── plantMap.js          # Animated SVG heatmap
│       ├── charts.js            # Gauges, sparklines, counters
│       ├── agents.js            # Multi-agent visualization
│       ├── chat.js              # RAG chat interface
│       ├── alerts.js            # Alerts + situation room
│       └── compliance.js        # Compliance dashboard
└── README.md
```

---

## 🔑 Key Differentiators

1. **Compound Risk Detection** — Not just thresholds. Correlates 42 sensors × 5 permit types × 3 shifts × maintenance logs through 15 rules that catch dangerous *combinations*
2. **Explainable AI** — Every alert shows a reasoning trail: which signals, what they contributed, why the combination is dangerous
3. **Lead Time Advantage** — Quantifies how many minutes earlier compound detection catches risks vs. traditional single-sensor alarms (typically 8–18 minutes)
4. **Live Digital Twin** — Animated, pulsing SVG plant schematic that visually intensifies as danger rises
5. **Grounded RAG** — Natural language Q&A backed by real Indian safety regulations (OISD, DGMS, Factory Act) with source citations
6. **End-to-End Response** — Detection → Alert → Reasoning → Evacuation → Incident Report in seconds, fully automated
7. **Fully Offline** — No external APIs, no cloud dependency. Runs completely on localhost for live demo reliability

---

## ⚖️ Regulatory Framework Referenced

- **OISD-116**: Fire Protection Facilities for Petroleum Refineries
- **OISD-144**: Safety Aspects During Commissioning and Operation
- **OISD-154**: Safety Aspects in Design of Steel Plants
- **DGMS Circular 07/2019**: Safety in Confined Space Operations
- **DGMS Circular 12/2020**: Gas Monitoring and Detection Systems
- **Factories Act 1948**: Sections 7A (General Duties), 36 (Dangerous Fumes), 38 (Fire Precautions)

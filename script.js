// ==========================================
// SAFEGUARD AI - Core Application Logic
// ==========================================

// Global State
const state = {
  currentTab: 'home',
  systemThreatLevel: 'SAFE', // SAFE, WARNING, CRITICAL
  zeroHarmIndex: 98.4,
  activeAlerts: [
    { id: 1, type: 'warning', title: 'High Ambient Temp', msg: 'Boiler Room sensor exceeding 35°C threshold.', zone: 'Boiler Room', time: '10 mins ago' },
    { id: 2, type: 'critical', title: 'PPE Violation', msg: 'Worker missing helmet detected near Loading Dock.', zone: 'Loading Dock', time: '14 mins ago' }
  ],
  iotBaselines: {
    gas: 0.02,
    temp: 26.8,
    vibration: 1.2,
    noise: 72
  },
  iotHistory: {
    gas: Array(20).fill(0.02),
    temp: Array(20).fill(26.8),
    vibration: Array(20).fill(1.2),
    noise: Array(20).fill(72)
  },
  selectedZone: null,
  activeWorkers: [
    { id: 'W001', name: 'John Doe', role: 'Turbine Operator', zone: 'Boiler Room', hr: 78, temp: 37.0, fatigue: 22, status: 'NORMAL' },
    { id: 'W002', name: 'Sarah Connor', role: 'Hazmat Technician', zone: 'Chemical Vault', hr: 84, temp: 37.1, fatigue: 35, status: 'NORMAL' },
    { id: 'W003', name: 'Marcus Wright', role: 'Logistics Supervisor', zone: 'Loading Dock', hr: 92, temp: 37.3, fatigue: 45, status: 'ELEVATED' },
    { id: 'W004', name: 'Kyle Reese', role: 'Assembly Tech Lead', zone: 'Assembly Line A', hr: 74, temp: 36.8, fatigue: 18, status: 'NORMAL' },
    { id: 'W005', name: 'Ellen Ripley', role: 'Heavy Cargo Operator', zone: 'Loading Dock', hr: 80, temp: 36.9, fatigue: 20, status: 'NORMAL' }
  ],
  selectedWorkerId: null,
  incidents: [
    { id: 104, type: 'Near-Miss', location: 'Boiler Room', reporter: 'Marcus Wright', desc: 'Steam release valve briefly stuck during pressure relief. Cleaned seals.', time: 'Today, 15:42', status: 'Resolved' },
    { id: 103, type: 'Hazard', location: 'Chemical Vault', reporter: 'Sarah Connor', desc: 'Slow puddle drip of cleaning solvent near chemical rack. Area cordoned.', time: 'Today, 11:20', status: 'Resolved' },
    { id: 102, type: 'Unsafe-Act', location: 'Loading Dock', reporter: 'AI CCTV Patrol', desc: 'Forklift operator driving without safety belt fastened.', time: 'Yesterday', status: 'Resolved' },
    { id: 101, type: 'Accident', location: 'Assembly Line A', reporter: 'Kyle Reese', desc: 'Worker scraped finger on sheet metal edge. Administered first aid.', time: '2 days ago', status: 'Resolved' }
  ],
  cctvActiveScenario: 'normal', // normal, fire, no-ppe, chemical-spill
  cctvSelectedFeed: 'boiler', // boiler, assembly, chemical, loading
  cctvDrawOffset: 0,
  sosActive: false,
  sosInterval: null,
  sosSeconds: 0,
  speechRecognition: null,
  quizCurrentCourse: 1,
  quizCurrentQuestionIndex: 0,
  quizAnswers: [],
  quizQuestions: {
    1: [
      { q: "What is the primary action required if you spot someone without a hard hat (helmet) in a restricted area?", a: ["Ignore it if they are working quickly", "Politely remind them or report the PPE violation immediately", "Throw a helmet at them", "Leave the area"], correct: 1 },
      { q: "What class of high-visibility safety vest is mandatory for loading dock zones with active forklift traffic?", a: ["Class 1 (Basic)", "Class 2 or 3 (High-Reflectivity)", "Any clothing is fine", "Black jacket"], correct: 1 },
      { q: "When are safety goggles required inside the facility?", a: ["Only when chemicals are spraying", "At all times in designated active production and chemical areas", "Only on inspection days", "Never"], correct: 1 },
      { q: "What standard must steel-toe safety boots meet for compression resistance?", a: ["ASTM F2413", "Any standard leather boot", "FDA approved", "No certifications are required"], correct: 0 },
      { q: "Which piece of PPE protects workers against high-decibel hearing loss in the Boiler Room?", a: ["Safety glasses", "Anti-dust respirator", "Acoustic ear defenders/muffs", "Gloves"], correct: 2 }
    ],
    2: [
      { q: "In the event of a gas leak warning alarm, which direction should you evacuate?", a: ["Downwind from the gas source", "Upwind, moving perpendicular to wind towards designated muster stations", "Stay in the room and close the door", "Run towards the basement"], correct: 1 },
      { q: "What does a double-pulse siren tone with orange beacon flashing represent on the plant floor?", a: ["Lunch break", "Fire outbreak", "Gas leak or toxic chemical vapor breach", "Standard machine calibration"], correct: 2 },
      { q: "What is the first step in using a portable fire extinguisher (P.A.S.S. method)?", a: ["Squeeze the handle", "Aim at the top of the flames", "Pull the lock pin", "Sweep side to side"], correct: 2 },
      { q: "Where is Assembly Point Alpha located?", a: ["In the center of the Boiler Room", "Loading Dock Loading Bay 2", "North Field Parking Lot", "Main Corporate office lobby"], correct: 2 },
      { q: "Who is authorized to cancel a plant-wide emergency SOS evacuation alert?", a: ["Any factory floor worker", "Only the Safety Commander/Supervisor or emergency response personnel", "Maintenance technicians", "Chatbot AI assistant"], correct: 1 }
    ],
    3: [
      { q: "What does a GHS pictogram depicting a flame over a circle represent?", a: ["Flammable gas", "Oxidizing substance (potential to feed fire)", "Corrosive chemical", "Explosive hazard"], correct: 1 },
      { q: "Where can you find detailed toxicological, handling, and disposal guidelines for any chemical in the factory?", a: ["On a search engine", "Inside the Safety Data Sheet (SDS) binder or database", "The chemical container's barcode label only", "By asking a colleague"], correct: 1 },
      { q: "What color code indicates a Health Hazard according to the NFPA 704 Diamond?", a: ["Red (Flammability)", "Yellow (Instability)", "Blue (Health)", "White (Special precautions)"], correct: 2 },
      { q: "What is the maximum allowed exposure limit (PEL) for Carbon Monoxide over an 8-hour shift under OSHA?", a: ["500 ppm", "50 ppm", "5 ppm", "1000 ppm"], correct: 1 },
      { q: "What should you do first if a corrosive chemical splashes onto your skin?", a: ["Apply a dry bandage", "Flush with water at a safety shower for at least 15-20 minutes", "Rub it off with a towel", "Neutralize it with vinegar"], correct: 1 }
    ]
  }
};

// Preset prompts for AI Chatbot translation
const chatbotResponses = {
  en: {
    "gas leak": "<b>PROTOCOL: Gas Leak Emergency</b><br>1. Evacuate immediately moving UPWIND.<br>2. Avoid triggering electrical switches, sparks, or phones.<br>3. Toxic gas systems will automatically trigger isolation valves.<br>4. Assemble at Muster Point Alpha.",
    "osha": "<b>OSHA General Guidelines:</b><br>- Helmet (Hard Hat): ANSI Z89.1 approved in all production sectors.<br>- Eyewear: ANSI Z87.1 protection where flying particles exist.<br>- Footwear: ASTM F2413 protective steel toes.<br>- Vest: Class 2/3 reflective in cargo docks.",
    "vibration": "<b>Vibration Threshold:</b> machinery vibration should remain under <b>2.5 G</b>. Critical failure risks spike above 3.5 G. Our predictive engine schedules automatic maintenance if vibration crosses 2.0 G consistently.",
    "index": "<b>Zero-Harm Index Formulation:</b><br>Score is calculated dynamically: <br><code>Index = 100 - (0.4 * IncidentWeight + 0.3 * PPEViolations + 0.3 * SensorBreaches)</code><br>Current score is <b>98.4%</b>.",
    "boiler": "<b>Boiler Room Safety Checklist:</b><br>1. Inspect steam line pressure valves.<br>2. Verify ambient room temperature (must be < 40°C).<br>3. Check ear defender wear rate.<br>4. Ensure secondary exit pathway is free of obstructions.",
    "fallback": "I've processed your query. All sensors in that zone are within bounds, and zero-harm indexes are stable. Please let me know if you need specific step-by-step procedures for emergency handling, gas levels, or OSHA audits."
  },
  hi: {
    "gas leak": "<b>नियम: गैस रिसाव आपातकाल</b><br>1. हवा की दिशा के विपरीत तुरंत बाहर निकलें।<br>2. बिजली के स्विच, चिंगारी या फोन का उपयोग न करें।<br>3. मुख्य वाल्व स्वचालित रूप से बंद हो जाएंगे।<br>4. मस्टर पॉइंट अल्फा पर जमा हों।",
    "osha": "<b>OSHA सामान्य नियम:</b><br>- हेलमेट: सभी उत्पादन क्षेत्रों में ANSI Z89.1 अनिवार्य।<br>- चश्मा: उड़ने वाले कणों वाले क्षेत्रों में ANSI Z87.1 अनिवार्य।<br>- जूते: लोहे की टो वाले मजबूत सुरक्षा जूते।",
    "vibration": "<b>कंपन सीमा:</b> मशीनों का कंपन <b>2.5 G</b> से कम होना चाहिए। 3.5 G से अधिक होने पर मशीन खराब होने का खतरा बढ़ जाता है।",
    "index": "<b>जीरो-हार्म सुरक्षा सूचकांक:</b><br>वर्तमान स्कोर <b>98.4%</b> है जो उत्कृष्ट श्रेणी में आता है।",
    "boiler": "<b>बॉयलर रूम सुरक्षा चेकलिस्ट:</b><br>1. वाष्प दबाव वाल्व की जाँच करें।<br>2. कमरे का तापमान 40 डिग्री सेल्सियस से कम रखें।<br>3. कान के सुरक्षा उपकरणों का उपयोग करें।",
    "fallback": "मैंने आपकी जांच पूरी कर ली है। संयंत्र में सभी गतिविधियाँ सामान्य रूप से चल रही हैं। यदि आपको आपातकालीन प्रक्रियाओं या ओशा ऑडिट के संबंध में सहायता चाहिए, तो कृपया बताएं।"
  },
  es: {
    "gas leak": "<b>PROTOCOLO: Emergencia por Fuga de Gas</b><br>1. Evacue inmediatamente en dirección contraria al viento.<br>2. No encienda interruptores ni use teléfonos.<br>3. Las válvulas de aislamiento se cerrarán de forma automática.<br>4. Reúnase en el Punto de Encuentro Alfa.",
    "osha": "<b>Normas de OSHA:</b><br>- Casco: Aprobado por ANSI Z89.1 en zonas de producción.<br>- Gafas: ANSI Z87.1 si hay partículas en el aire.<br>- Calzado: Acero ASTM F2413.",
    "vibration": "<b>Límite de Vibración:</b> Debe mantenerse bajo <b>2.5 G</b>. Superar los 3.5 G representa riesgo inminente de fallo. Programamos mantenimiento preventivo si cruza 2.0 G.",
    "index": "<b>Índice Zero-Harm:</b><br>Calculado en base a incidentes e índices de PPE. Actualmente en <b>98.4%</b>.",
    "boiler": "<b>Lista de Inspección del Boiler:</b><br>1. Monitoree presión de líneas de vapor.<br>2. Verifique temperatura ambiente (< 40°C).<br>3. Exija uso de protectores auditivos.",
    "fallback": "He procesado su consulta. El sistema está seguro y operando bajo las normas vigentes. Avíseme si requiere procedimientos de emergencia adicionales."
  },
  de: {
    "gas leak": "<b>PROTOKOLL: Gasleck-Notfall</b><br>1. Sofort evakuieren, gegen den Wind bewegen.<br>2. Keine elektrischen Schalter oder Handys benutzen.<br>3. Absperrventile schließen automatisch.<br>4. Sammeln am Sammelplatz Alpha.",
    "osha": "<b>OSHA Richtlinien:</b><br>- Helm: ANSI Z89.1 zertifiziert in allen Sektoren.<br>- Brille: ANSI Z87.1 Schutzbrille erforderlich.<br>- Schuhe: ASTM F2413 Stahlkappenstiefel.",
    "vibration": "<b>Vibrationsgrenzwert:</b> Sollte unter <b>2,5 G</b> liegen. Ausfallrisiko steigt ab 3,5 G kritisch an. Automatische Wartung wird ab 2,0 G ausgelöst.",
    "index": "<b>Zero-Harm-Index:</b><br>Aktueller Wert liegt bei <b>98.4%</b> (Sicherer Betrieb).",
    "boiler": "<b>Kesselraum-Sicherheitsliste:</b><br>1. Dampfdruckventile prüfen.<br>2. Raumtemperatur kontrollieren (< 40°C).<br>3. Gehörschutz tragen.",
    "fallback": "Ihre Anfrage wurde verarbeitet. Alle Sensoren sind im grünen Bereich und der Betrieb läuft regelkonform. Lassen Sie mich wissen, wenn Sie weitere Hilfe benötigen."
  }
};

// Evacuation routes mapping
const evacPaths = {
  boiler: [
    {x: 100, y: 100}, {x: 200, y: 100}, {x: 200, y: 220}, {x: 380, y: 220}, {x: 380, y: 350} // exit
  ],
  assembly: [
    {x: 100, y: 320}, {x: 200, y: 320}, {x: 200, y: 220}, {x: 380, y: 220}, {x: 380, y: 350}
  ],
  chemical: [
    {x: 650, y: 100}, {x: 550, y: 100}, {x: 550, y: 220}, {x: 380, y: 220}, {x: 380, y: 350}
  ],
  loading: [
    {x: 650, y: 320}, {x: 550, y: 320}, {x: 550, y: 220}, {x: 380, y: 220}, {x: 380, y: 350}
  ]
};

// Web Audio API Sound Generator for Siren Beeps
let audioCtx = null;
function playSirenSound() {
  try {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    
    osc.type = 'sine';
    // Frequency sweeps from 800Hz to 1200Hz to sound like an industrial siren
    osc.frequency.setValueAtTime(800, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1200, audioCtx.currentTime + 0.4);
    
    gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.5);
    
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    
    osc.start();
    osc.stop(audioCtx.currentTime + 0.5);
  } catch (e) {
    console.warn("Audio Context blocked by browser safety rules.", e);
  }
}

// Initialization on DOM Load
document.addEventListener("DOMContentLoaded", () => {
  initRouter();
  initCctvSimulator();
  initDigitalTwin();
  initIotMatrix();
  initWearablesRegistry();
  initIncidentForm();
  initChatbot();
  initQuizPortal();
  initEmergencyHub();
  initVoiceDictation();
  
  // Start master tick loops
  setInterval(masterTelemetryTick, 1500);
  setInterval(canvasLoop, 100);
  
  // Initial draw of static charts
  drawAnalyticsCharts();
  
  // Fill initial data
  updateAlertsFeed();
  updateIncidentList();
  renderAiRecommendations();
  
  // Select default zone
  selectTwinZone('boiler');
});

// ==========================================
// 1. SPA ROUTER
// ==========================================
function initRouter() {
  const navItems = document.querySelectorAll(".nav-item");
  navItems.forEach(item => {
    item.addEventListener("click", () => {
      const target = item.getAttribute("data-target");
      switchTab(target);
    });
  });
}

function switchTab(target) {
  state.currentTab = target;
  
  // Update sidebar active state
  document.querySelectorAll(".nav-item").forEach(item => {
    item.classList.remove("active");
    if (item.getAttribute("data-target") === target) {
      item.classList.add("active");
    }
  });
  
  // Toggle Page Sections
  document.querySelectorAll(".page-section").forEach(sec => {
    sec.classList.remove("active");
  });
  
  const targetPage = document.getElementById(`page-${target}`);
  if (targetPage) {
    targetPage.classList.add("active");
  }
  
  // Update Title/Subtitle
  const pageTitle = document.getElementById("pageTitle");
  const pageSubtitle = document.getElementById("pageSubtitle");
  
  const titles = {
    home: { title: "Safety Overview", desc: "Real-time Zero-Harm operational intelligence" },
    cctv: { title: "CCTV AI Surveillance", desc: "Live optical analysis of PPE compliance and safety hazards" },
    twin: { title: "Digital Twin Schematic", desc: "Interactive spatial tracking of workers and environmental risk" },
    iot: { title: "IoT Sensor Matrix", desc: "Industrial sensor telemetry stream and alert thresholds" },
    wearables: { title: "Worker Wearable Health", desc: "Physiological vitals, heat stress and fatigue tracking" },
    incident: { title: "Safety Incident Center", desc: "Report hazards, unsafe acts, and log near-miss resolutions" },
    copilot: { title: "Safety Copilot AI", desc: "Intelligent chatbot assistant for OSHA compliance and emergency protocols" },
    analytics: { title: "Risk Analytics & Audits", desc: "Safety compliance scores, incident trends, and executive reporting" },
    training: { title: "Safety Training & Badges", desc: "Learn safety modules, pass interactive quizzes and earn certificates" },
    emergency: { title: "Emergency Response Command", desc: "Trigger SOS signals, view evacuation pathways and site medical directories" }
  };
  
  if (titles[target]) {
    pageTitle.textContent = titles[target].title;
    pageSubtitle.textContent = titles[target].desc;
  }
  
  // Re-draw canvas grids or charts when switching to ensure sizes map correctly
  if (target === 'analytics') {
    setTimeout(drawAnalyticsCharts, 50);
  }
}

// ==========================================
// 2. MASTER CLOCK & TELEMETRY TICK (Simulated Data Drift)
// ==========================================
function masterTelemetryTick() {
  // 1. Telemetry variation with minor noise
  const noise = (factor = 1) => (Math.random() - 0.5) * factor;
  
  state.iotBaselines.gas = Math.max(0.01, state.iotBaselines.gas + noise(0.005));
  state.iotBaselines.temp = Math.max(15, Math.min(50, state.iotBaselines.temp + noise(0.2)));
  state.iotBaselines.vibration = Math.max(0.1, Math.min(4, state.iotBaselines.vibration + noise(0.05)));
  state.iotBaselines.noise = Math.max(50, Math.min(100, state.iotBaselines.noise + noise(0.8)));
  
  // Update sparklines queues
  updateSparklineQueue('gas', state.iotBaselines.gas);
  updateSparklineQueue('temp', state.iotBaselines.temp);
  updateSparklineQueue('vibration', state.iotBaselines.vibration);
  updateSparklineQueue('noise', state.iotBaselines.noise);
  
  // Update mini panels
  document.getElementById("miniGasValue").textContent = state.iotBaselines.gas.toFixed(2) + " ppm";
  document.getElementById("miniTempVal").textContent = state.iotBaselines.temp.toFixed(1) + " °C";
  document.getElementById("miniVibVal").textContent = state.iotBaselines.vibration.toFixed(1) + " G";
  document.getElementById("miniNoiseVal").textContent = state.iotBaselines.noise.toFixed(0) + " dBA";
  
  // Update IoT Page main values if open
  if (state.currentTab === 'iot') {
    document.getElementById("gasMainVal").innerHTML = state.iotBaselines.gas.toFixed(2) + `<span class="unit">ppm</span>`;
    document.getElementById("tempMainVal").innerHTML = state.iotBaselines.temp.toFixed(1) + `<span class="unit">°C</span>`;
    document.getElementById("vibMainVal").innerHTML = state.iotBaselines.vibration.toFixed(1) + `<span class="unit">G</span>`;
    document.getElementById("noiseMainVal").innerHTML = state.iotBaselines.noise.toFixed(0) + `<span class="unit">dBA</span>`;
    
    // Sync sliders
    document.getElementById("sliderGas").value = state.iotBaselines.gas;
    document.getElementById("sliderGasVal").textContent = state.iotBaselines.gas.toFixed(2) + " ppm";
    document.getElementById("sliderTemp").value = state.iotBaselines.temp;
    document.getElementById("sliderTempVal").textContent = state.iotBaselines.temp.toFixed(1) + " °C";
    document.getElementById("sliderVib").value = state.iotBaselines.vibration;
    document.getElementById("sliderVibVal").textContent = state.iotBaselines.vibration.toFixed(1) + " G";
    document.getElementById("sliderNoise").value = state.iotBaselines.noise;
    document.getElementById("sliderNoiseVal").textContent = state.iotBaselines.noise.toFixed(0) + " dBA";
  }
  
  // 2. Wearables Drift
  state.activeWorkers.forEach(w => {
    // Add heart rate variation
    w.hr = Math.round(w.hr + noise(4));
    w.temp = parseFloat((w.temp + noise(0.05)).toFixed(1));
    w.fatigue = Math.max(0, Math.min(100, Math.round(w.fatigue + noise(2))));
    
    // Safety status calculation
    if (w.hr > 105 || w.temp > 38.0 || w.fatigue > 70) {
      w.status = 'CRITICAL';
    } else if (w.hr > 90 || w.temp > 37.5 || w.fatigue > 45) {
      w.status = 'ELEVATED';
    } else {
      w.status = 'NORMAL';
    }
  });
  
  // Refresh displays
  updateWearablesRegistry();
  if (state.selectedWorkerId) {
    inspectWorker(state.selectedWorkerId);
  }
  if (state.selectedZone) {
    updateInspectorDetails(state.selectedZone);
  }
  
  // Zero-Harm Index dynamic calculation
  let breaches = state.activeAlerts.filter(a => a.type === 'critical').length;
  let warnings = state.activeAlerts.filter(a => a.type === 'warning').length;
  let wearBadges = state.activeWorkers.filter(w => w.status === 'CRITICAL').length;
  
  let newIndex = 100 - (breaches * 0.8) - (warnings * 0.3) - (wearBadges * 0.4);
  state.zeroHarmIndex = parseFloat(newIndex.toFixed(1));
  
  document.getElementById("zeroHarmIndex").textContent = state.zeroHarmIndex.toFixed(1) + "%";
  document.getElementById("zeroHarmBar").style.width = state.zeroHarmIndex.toFixed(1) + "%";
  
  // Global threat state banner sync
  updateSystemBadgeAndBanner();
}

function updateSparklineQueue(key, val) {
  state.iotHistory[key].shift();
  state.iotHistory[key].push(val);
}

function updateSystemBadgeAndBanner() {
  const threatBadge = document.getElementById("systemThreatLevel");
  const alertBadge = document.getElementById("activeAlertCount");
  const banner = document.getElementById("systemBanner");
  const alertsCountBadge = document.getElementById("alertsCountBadge");
  
  const alertsCount = state.activeAlerts.length;
  alertBadge.textContent = `${alertsCount} Unresolved Alert${alertsCount !== 1 ? 's' : ''}`;
  alertsCountBadge.textContent = `${alertsCount} Active`;
  
  // Find highest alert type
  let isCritical = state.activeAlerts.some(a => a.type === 'critical');
  let isWarning = state.activeAlerts.some(a => a.type === 'warning');
  
  if (state.sosActive) {
    state.systemThreatLevel = 'CRITICAL';
    threatBadge.textContent = 'SOS CRITICAL';
    threatBadge.className = 'threat-badge bg-danger-glow';
    
    banner.className = 'banner-card glow-red';
    banner.innerHTML = `
      <div class="banner-icon"><i class="fa-solid fa-triangle-exclamation pulse"></i></div>
      <div class="banner-content">
        <h3>EMERGENCY SOS SIREN IN PROCESS</h3>
        <p>A plant-wide evacuation has been initiated. Emergency medical responders and fire teams have been dispatched.</p>
      </div>
      <div class="banner-badge font-orbitron">EVACUATING</div>
    `;
  } else if (isCritical) {
    state.systemThreatLevel = 'CRITICAL';
    threatBadge.textContent = 'CRITICAL';
    threatBadge.className = 'threat-badge bg-danger-glow';
    
    banner.className = 'banner-card glow-red';
    banner.innerHTML = `
      <div class="banner-icon"><i class="fa-solid fa-circle-xmark"></i></div>
      <div class="banner-content">
        <h3>Active Safety Breach Detected</h3>
        <p>Industrial safety copilot is detecting critical PPE or hazard breaches. Check CCTV or active alerts list immediately.</p>
      </div>
      <div class="banner-badge font-orbitron">DANGER</div>
    `;
  } else if (isWarning) {
    state.systemThreatLevel = 'WARNING';
    threatBadge.textContent = 'WARNING';
    threatBadge.className = 'threat-badge bg-warning-glow';
    
    banner.className = 'banner-card glow-red'; // Keep amber layout styled similarly
    banner.innerHTML = `
      <div class="banner-icon"><i class="fa-solid fa-circle-exclamation text-warning"></i></div>
      <div class="banner-content">
        <h3>Elevated Risk Environment Alerts</h3>
        <p>Warning status reported from zone sensors or worker wearables. Monitor values and direct caution protocols.</p>
      </div>
      <div class="banner-badge font-orbitron bg-warning-glow">WARNING</div>
    `;
  } else {
    state.systemThreatLevel = 'SAFE';
    threatBadge.textContent = 'SAFE';
    threatBadge.className = 'threat-badge bg-success-glow';
    
    banner.className = 'banner-card glow-green';
    banner.innerHTML = `
      <div class="banner-icon"><i class="fa-solid fa-circle-check text-success"></i></div>
      <div class="banner-content">
        <h3>All Operations Standard & Compliant</h3>
        <p>Artificial Intelligence safety copilot is analyzing 6 live camera feeds, 120 IoT sensors, and worker wearables. No immediate actions required.</p>
      </div>
      <div class="banner-badge font-orbitron">AI SECURE</div>
    `;
  }
}

// Alerts List rendering
function updateAlertsFeed() {
  const alertsFeed = document.getElementById("homeAlertsList");
  alertsFeed.innerHTML = "";
  
  if (state.activeAlerts.length === 0) {
    alertsFeed.innerHTML = `
      <div class="flex-center text-center p-20">
        <i class="fa-solid fa-shield text-success font-semibold" style="font-size: 2rem; opacity: 0.1; margin-bottom: 10px;"></i>
        <p class="text-xs text-muted">No safety threats detected. Plant is secure.</p>
      </div>
    `;
    return;
  }
  
  state.activeAlerts.forEach(alert => {
    const div = document.createElement("div");
    div.className = `alert-feed-item ${alert.type}`;
    div.innerHTML = `
      <div class="alert-feed-icon">
        <i class="fa-solid ${alert.type === 'critical' ? 'fa-circle-xmark' : 'fa-circle-exclamation'}"></i>
      </div>
      <div class="alert-feed-content">
        <h4>${alert.title}</h4>
        <p>${alert.msg}</p>
        <div class="alert-feed-meta">
          <span class="alert-feed-zone">${alert.zone}</span>
          <span class="alert-feed-time">${alert.time}</span>
        </div>
      </div>
      <button class="card-header-action" style="position: absolute; right: 10px; top: 10px; color: var(--text-muted);" onclick="dismissAlert(${alert.id})">×</button>
    `;
    alertsFeed.appendChild(div);
  });
}

function dismissAlert(id) {
  state.activeAlerts = state.activeAlerts.filter(a => a.id !== id);
  updateAlertsFeed();
  masterTelemetryTick();
  updateAlertsListInDashboard();
}

function addAlert(type, title, msg, zone) {
  const newAlert = {
    id: Date.now(),
    type,
    title,
    msg,
    zone,
    time: 'Just now'
  };
  state.activeAlerts.unshift(newAlert);
  updateAlertsFeed();
  masterTelemetryTick();
}

function renderAiRecommendations() {
  const container = document.getElementById("aiHomeRecommendations");
  container.innerHTML = "";
  
  let recs = [];
  if (state.activeAlerts.some(a => a.title.includes("PPE"))) {
    recs.push({ class: 'rec-critical', title: 'PPE Wear Compliance Audit', text: 'PPE violation detected on CCTV. Dispatch notification to Zone 4 Wearables to verify hard-hat placement.' });
  }
  if (state.iotBaselines.temp > 30) {
    recs.push({ class: 'rec-warning', title: 'Cooling Valve Exhaust Action', text: 'Boiler temperature core approaching threshold limit. Engage auxiliary fan cooling loop.' });
  }
  if (state.iotBaselines.vibration > 1.8) {
    recs.push({ class: 'rec-warning', title: 'Turbine Vibration Vibration Peak', text: 'Assembly Belt A vibration reaching 1.8 G. Recommend lubrication cycle within next 12 hours.' });
  }
  
  // Default recommendations
  recs.push({ class: 'rec-normal', title: 'Muster Drill Scheduled', text: 'Semi-annual emergency evacuation drill recommended in 48 hours for new assembly line team.' });
  recs.push({ class: 'rec-normal', title: 'OSHA training review', text: '2 workers in Chemical Vault require HAZCOM compliance badge renewal.' });
  
  recs.forEach(rec => {
    const div = document.createElement("div");
    div.className = `ai-rec-item ${rec.class || ''}`;
    div.innerHTML = `
      <strong>${rec.title}</strong>
      <p>${rec.text}</p>
    `;
    container.appendChild(div);
  });
}

// ==========================================
// 3. LIVE CCTV SIMULATION
// ==========================================
let cctvCanvas, cctvCtx;
let miniCctvCanvas, miniCctvCtx;

function initCctvSimulator() {
  cctvCanvas = document.getElementById("cctvCanvas");
  cctvCtx = cctvCanvas.getContext("2d");
  
  miniCctvCanvas = document.getElementById("miniCctvCanvas");
  miniCctvCtx = miniCctvCanvas.getContext("2d");
  
  document.getElementById("cameraFeedSelect").addEventListener("change", (e) => {
    state.cctvSelectedFeed = e.target.value;
    // Clear logs or simulate switch
    addCctvLog("NORMAL", `Switched live monitor to Cam Channel: ${e.target.value.toUpperCase()}`);
  });
  
  document.getElementById("clearCctvLogs").addEventListener("click", () => {
    document.getElementById("cctvLogsList").innerHTML = "";
    addCctvLog("NORMAL", "Optical analyzer log database cleared.");
  });
  
  // Seed initial log
  addCctvLog("NORMAL", "CCTV AI surveillance parser initialized.");
  addCctvLog("WARNING", "PPE Detector active. Helmet parsing enabled.");
}

function addCctvLog(type, msg) {
  const container = document.getElementById("cctvLogsList");
  if (!container) return;
  
  const div = document.createElement("div");
  div.className = `cctv-log-item ${type === 'DANGER' ? 'danger' : type === 'WARNING' ? 'warn' : ''}`;
  
  const now = new Date();
  const timeStr = `[${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}]`;
  
  div.innerHTML = `<span class="time">${timeStr}</span> <span class="msg">${msg}</span>`;
  container.insertBefore(div, container.firstChild);
}

function triggerSimulationScenario(scenario) {
  state.cctvActiveScenario = scenario;
  const alertFlash = document.getElementById("cctvAlertFlash");
  
  if (scenario === 'fire') {
    alertFlash.classList.remove("hidden");
    alertFlash.innerHTML = "<h2>⚠️ WARNING: FIRE/SMOKE DETECTED IN CAMERA STREAM ⚠️</h2>";
    addAlert('critical', 'Fire & Smoke Detection', 'Optical sensors detect flame emission in Boiler & Generator Room.', 'Boiler Room');
    addCctvLog("DANGER", "CRITICAL THREAT: Flame particles / smoke plumes detected by pixel analysis!");
  } else if (scenario === 'no-ppe') {
    alertFlash.classList.remove("hidden");
    alertFlash.innerHTML = "<h2>⚠️ WARNING: PPE COMPLIANCE BREACH (MISSING HELMET) ⚠️</h2>";
    addAlert('critical', 'PPE Violation Detected', 'Worker detected without High-Vis Vest and Helmet in Cargo Loading Dock.', 'Loading Dock');
    addCctvLog("DANGER", "VIOLATION: Worker W003 in loading dock zone fails PPE vest compliance matrix.");
  } else if (scenario === 'chemical-spill') {
    alertFlash.classList.remove("hidden");
    alertFlash.innerHTML = "<h2>⚠️ WARNING: CHEMICAL LIQUID SPILL DETECTED ⚠️</h2>";
    addAlert('critical', 'Toxic Liquid Spill', 'Secondary containment overflow sensor triggered in Chemical Vault.', 'Chemical Vault');
    addCctvLog("DANGER", "CRITICAL THREAT: Reflective liquid pool outline detected in Zone 3 camera coordinates.");
  } else {
    alertFlash.classList.add("hidden");
    addCctvLog("NORMAL", "CCTV feed return to standard reference baseline. Bounding boxes safe.");
  }
}

// Drawing CCTV frames loop
function drawCctvFeed(ctx, width, height, isMini = false) {
  state.cctvDrawOffset += 0.5;
  
  // Background
  ctx.fillStyle = "#0c101c";
  ctx.fillRect(0, 0, width, height);
  
  // Grid Lines
  ctx.strokeStyle = "rgba(255, 255, 255, 0.03)";
  ctx.lineWidth = 1;
  const gridSize = isMini ? 30 : 50;
  for (let x = 0; x < width; x += gridSize) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let y = 0; y < height; y += gridSize) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }
  
  // Draw Room structures based on selection
  ctx.strokeStyle = "#475569";
  ctx.lineWidth = 2;
  
  let currentFeed = state.cctvSelectedFeed;
  if (isMini) {
    currentFeed = 'loading'; // Mini home is Cargo Loading
  }
  
  if (currentFeed === 'boiler') {
    // Draw generator outline
    ctx.strokeRect(width * 0.2, height * 0.3, width * 0.2, height * 0.4);
    ctx.fillStyle = "rgba(255,255,255,0.05)";
    ctx.fillRect(width * 0.2, height * 0.3, width * 0.2, height * 0.4);
    
    ctx.fillStyle = "#475569";
    ctx.font = isMini ? "8px Orbitron" : "12px Orbitron";
    ctx.fillText("GENERATOR UNIT A", width * 0.22, height * 0.5);
    
    // Draw pipes
    ctx.beginPath();
    ctx.moveTo(0, height * 0.2);
    ctx.lineTo(width * 0.8, height * 0.2);
    ctx.lineTo(width * 0.8, height);
    ctx.stroke();
  } else if (currentFeed === 'assembly') {
    // Conveyor line
    ctx.beginPath();
    ctx.moveTo(0, height * 0.65);
    ctx.lineTo(width, height * 0.65);
    ctx.lineWidth = 8;
    ctx.strokeStyle = "#1e293b";
    ctx.stroke();
    
    ctx.fillStyle = "#0f172a";
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#475569";
    // Draw boxes on line
    for (let i = 0; i < 4; i++) {
      let boxX = ((state.cctvDrawOffset * 10) + i * (width / 3)) % (width + 50) - 40;
      ctx.fillRect(boxX, height * 0.52, 35, 30);
      ctx.strokeRect(boxX, height * 0.52, 35, 30);
    }
  } else if (currentFeed === 'chemical') {
    // Storage Racks
    ctx.strokeRect(width * 0.1, height * 0.2, width * 0.15, height * 0.6);
    ctx.strokeRect(width * 0.75, height * 0.2, width * 0.15, height * 0.6);
    
    ctx.fillStyle = "#475569";
    ctx.font = isMini ? "7px Orbitron" : "10px Orbitron";
    ctx.fillText("CHEM RACK A", width * 0.11, height * 0.5);
    ctx.fillText("CHEM RACK B", width * 0.76, height * 0.5);
  } else if (currentFeed === 'loading') {
    // Cargo Bay door outline
    ctx.strokeRect(width * 0.3, height * 0.1, width * 0.4, height * 0.7);
    ctx.fillStyle = "rgba(255,255,255,0.03)";
    ctx.fillRect(width * 0.3, height * 0.1, width * 0.4, height * 0.7);
    
    // Truck outline
    ctx.strokeStyle = "#334155";
    ctx.strokeRect(width * 0.35, height * 0.3, width * 0.3, height * 0.45);
    
    ctx.fillStyle = "#334155";
    ctx.font = isMini ? "8px Orbitron" : "11px Orbitron";
    ctx.fillText("CARGO SHUTTLE #12", width * 0.37, height * 0.5);
  }
  
  // Draw simulated workers & bounding boxes
  let showPpe = document.getElementById("togglePpeDetection").checked;
  let showHazard = document.getElementById("toggleHazardDetection").checked;
  
  if (isMini) {
    showPpe = true;
    showHazard = true;
  }
  
  // Draw Worker W003 (Marcus) moving back and forth
  let wX = width * 0.45 + Math.sin(state.cctvDrawOffset / 15) * (width * 0.12);
  let wY = height * 0.62;
  
  // Draw Worker Icon (circle and shoulders)
  ctx.fillStyle = "#00f0ff";
  ctx.beginPath();
  ctx.arc(wX, wY - 14, 8, 0, Math.PI * 2);
  ctx.fill();
  
  ctx.beginPath();
  ctx.moveTo(wX - 14, wY);
  ctx.lineTo(wX + 14, wY);
  ctx.lineTo(wX + 8, wY - 6);
  ctx.lineTo(wX - 8, wY - 6);
  ctx.closePath();
  ctx.fill();
  
  // Bounding Boxes
  if (showPpe) {
    let hasBreach = (state.cctvActiveScenario === 'no-ppe' && currentFeed === 'loading') || (isMini && Math.sin(state.cctvDrawOffset/20) > 0.4);
    
    ctx.strokeStyle = hasBreach ? varColor('red') : varColor('green');
    ctx.lineWidth = isMini ? 1.5 : 2;
    
    let boxW = isMini ? 35 : 60;
    let boxH = isMini ? 45 : 85;
    ctx.strokeRect(wX - boxW/2, wY - boxH + 12, boxW, boxH);
    
    // Label
    ctx.fillStyle = hasBreach ? varColor('red') : varColor('green');
    ctx.fillRect(wX - boxW/2, wY - boxH - (isMini ? 0 : 4), isMini ? 30 : 54, isMini ? 9 : 14);
    
    ctx.fillStyle = "#000";
    ctx.font = isMini ? "6px Inter" : "9px Inter";
    ctx.fillText(hasBreach ? "PPE VIOLATION" : "PPE COMPLIANT", wX - boxW/2 + 2, wY - boxH + (isMini ? 7 : 7));
  }
  
  // Hazard Simulations
  if (showHazard) {
    if (state.cctvActiveScenario === 'fire' && currentFeed === 'boiler') {
      // Draw Fire/Smoke outlines on Boiler feed
      let fX = width * 0.25;
      let fY = height * 0.65;
      
      // Animated fire spikes
      ctx.fillStyle = "rgba(255, 59, 105, 0.45)";
      ctx.strokeStyle = varColor('red');
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(fX - 40, fY);
      for (let i = -40; i <= 40; i += 10) {
        let spike = (Math.random() * 30) + 20;
        ctx.lineTo(fX + i, fY - spike);
      }
      ctx.lineTo(fX + 40, fY);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      
      ctx.fillStyle = varColor('red');
      ctx.fillRect(fX - 40, fY - 80, 80, 15);
      ctx.fillStyle = "#fff";
      ctx.font = "8px Orbitron";
      ctx.fillText("FLAME HAZARD: 94%", fX - 35, fY - 70);
    }
    
    if (state.cctvActiveScenario === 'chemical-spill' && currentFeed === 'chemical') {
      // Spill on Chemical feed
      let sX = width * 0.45;
      let sY = height * 0.72;
      
      ctx.fillStyle = "rgba(192, 66, 255, 0.35)";
      ctx.strokeStyle = varColor('purple');
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(sX, sY, 60, 20, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      
      ctx.fillStyle = varColor('purple');
      ctx.fillRect(sX - 60, sY - 45, 120, 15);
      ctx.fillStyle = "#fff";
      ctx.font = "8px Orbitron";
      ctx.fillText("CHEMICAL LEAK DETECTED", sX - 55, sY - 35);
    }
  }
  
  // OS Camera Info Overlay (Time, Camera ID)
  ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
  ctx.fillRect(0, 0, width, isMini ? 18 : 28);
  
  ctx.fillStyle = "rgba(0, 240, 255, 0.85)";
  ctx.font = isMini ? "7px Orbitron" : "11px Orbitron";
  let feedLabel = currentFeed.toUpperCase();
  ctx.fillText(`CAM_${feedLabel}_0${currentFeed === 'boiler' ? 1 : currentFeed === 'assembly' ? 2 : currentFeed === 'chemical' ? 3 : 4}`, 10, isMini ? 12 : 18);
  
  const now = new Date();
  let timeStr = `${now.toLocaleDateString()} ${now.getHours().toString().padStart(2,'0')}:${now.getMinutes().toString().padStart(2,'0')}:${now.getSeconds().toString().padStart(2,'0')}`;
  ctx.fillText(timeStr, width - (isMini ? 100 : 160), isMini ? 12 : 18);
  
  // Pulse Indicator Dot
  ctx.fillStyle = varColor('red');
  ctx.beginPath();
  let dotPulse = Math.sin(state.cctvDrawOffset / 6) > 0;
  ctx.arc(width - (isMini ? 110 : 180), isMini ? 9 : 14, isMini ? 2 : 4, 0, Math.PI * 2);
  if (dotPulse) ctx.fill();
}

function varColor(name) {
  const colors = {
    red: '#ff3b69',
    green: '#00ffb7',
    blue: '#00f0ff',
    amber: '#ffb800',
    purple: '#c042ff'
  };
  return colors[name] || '#ffffff';
}

// ==========================================
// 4. FACTORY DIGITAL TWIN (Interactive Floorplan)
// ==========================================
let twinCanvas, twinCtx;
let miniTwinCanvas, miniTwinCtx;
const zonesLayout = {
  boiler: { name: 'Boiler & Generator Room', x: 20, y: 20, w: 320, h: 160, color: 'green', id: 'boiler' },
  chemical: { name: 'Chemical Vault Area', x: 380, y: 20, w: 320, h: 160, color: 'green', id: 'chemical' },
  assembly: { name: 'Assembly Line Plant A', x: 20, y: 220, w: 320, h: 160, color: 'green', id: 'assembly' },
  loading: { name: 'Cargo Loading Dock', x: 380, y: 220, w: 320, h: 160, color: 'green', id: 'loading' }
};

function initDigitalTwin() {
  twinCanvas = document.getElementById("digitalTwinCanvas");
  twinCtx = twinCanvas.getContext("2d");
  
  miniTwinCanvas = document.getElementById("miniTwinCanvas");
  miniTwinCtx = miniTwinCanvas.getContext("2d");
  
  twinCanvas.addEventListener("click", handleTwinCanvasClick);
  
  document.getElementById("inspectEvacuateBtn").addEventListener("click", () => {
    if (state.selectedZone) {
      triggerSOS(state.selectedZone.name);
    }
  });
  
  document.getElementById("inspectSimulateSensorFault").addEventListener("click", () => {
    if (state.selectedZone) {
      addAlert('warning', 'Sensor Fault Warning', `Telemetry disruption detected in ${state.selectedZone.name}. Check connections.`, state.selectedZone.name);
      state.selectedZone.color = 'amber';
      addCctvLog("WARNING", `SENSOR COMM FAULT in ${state.selectedZone.name.toUpperCase()}`);
    }
  });
}

function handleTwinCanvasClick(e) {
  const rect = twinCanvas.getBoundingClientRect();
  const clickX = e.clientX - rect.left;
  const clickY = e.clientY - rect.top;
  
  // Check which zone was clicked
  // Canvas coordinate width/height are fixed 750x420. Client rect might scale. Map coordinates:
  const canvasX = clickX * (twinCanvas.width / rect.width);
  const canvasY = clickY * (twinCanvas.height / rect.height);
  
  let clickedZone = null;
  for (let key in zonesLayout) {
    let z = zonesLayout[key];
    if (canvasX >= z.x && canvasX <= z.x + z.w && canvasY >= z.y && canvasY <= z.y + z.h) {
      clickedZone = z;
      break;
    }
  }
  
  if (clickedZone) {
    selectTwinZone(clickedZone.id);
  }
}

function selectTwinZone(zoneId) {
  state.selectedZone = zonesLayout[zoneId];
  
  // Highlight in UI
  document.getElementById("inspectorEmptyState").classList.add("hidden");
  const details = document.getElementById("inspectorDetails");
  details.classList.remove("hidden");
  
  updateInspectorDetails(state.selectedZone);
}

function updateInspectorDetails(zone) {
  document.getElementById("inspectZoneName").textContent = zone.name;
  
  const riskBadge = document.getElementById("inspectZoneRiskBadge");
  const riskScoreText = document.getElementById("inspectRiskScore");
  const geofenceBox = document.getElementById("inspectGeofenceStatus");
  
  // Base details on alerts
  let alerts = state.activeAlerts.filter(a => a.zone === zone.name);
  let isCritical = alerts.some(a => a.type === 'critical');
  let isWarning = alerts.some(a => a.type === 'warning');
  
  let riskScore = 12;
  if (isCritical) {
    riskScore = 84;
    zone.color = 'red';
    riskBadge.textContent = "CRITICAL";
    riskBadge.className = "threat-badge bg-danger-glow";
    riskScoreText.className = "font-orbitron text-danger";
    
    geofenceBox.className = "geofence-status-box breached";
    geofenceBox.innerHTML = `<i class="fa-solid fa-triangle-exclamation text-danger"></i> DANGER: Restricted Access Breach Warning!`;
  } else if (isWarning) {
    riskScore = 48;
    zone.color = 'amber';
    riskBadge.textContent = "WARNING";
    riskBadge.className = "threat-badge bg-warning-glow";
    riskScoreText.className = "font-orbitron text-warning";
    
    geofenceBox.className = "geofence-status-box";
    geofenceBox.innerHTML = `<i class="fa-solid fa-lock text-warning"></i> Certified Personnel Entry Authorized`;
  } else {
    zone.color = 'green';
    riskBadge.textContent = "SAFE";
    riskBadge.className = "threat-badge bg-success-glow";
    riskScoreText.className = "font-orbitron text-success";
    
    geofenceBox.className = "geofence-status-box";
    geofenceBox.innerHTML = `<i class="fa-solid fa-lock text-success"></i> Fully Restricted to Certified Personnel`;
  }
  
  riskScoreText.textContent = `${riskScore} / 100`;
  
  // Workers in Zone list
  const workerContainer = document.getElementById("inspectWorkerList");
  workerContainer.innerHTML = "";
  
  let zoneWorkers = state.activeWorkers.filter(w => w.zone === zone.name);
  if (zoneWorkers.length === 0) {
    workerContainer.innerHTML = `<span class="text-muted text-xs">No active staff inside zone.</span>`;
  } else {
    zoneWorkers.forEach(w => {
      const span = document.createElement("span");
      span.className = `w-tag ${w.status === 'CRITICAL' ? 'text-danger font-semibold' : ''}`;
      span.textContent = `${w.name} (${w.id})`;
      workerContainer.appendChild(span);
    });
  }
  
  // Environment telemetry
  // Map standard drifts to inspect display
  let tempBase = state.iotBaselines.temp;
  let noiseBase = state.iotBaselines.noise;
  
  if (zone.id === 'boiler') {
    tempBase += 8; // Boiler room is hotter
    noiseBase += 6;
  } else if (zone.id === 'chemical') {
    tempBase -= 3; // Kept cold
  }
  
  document.getElementById("inspectTemp").textContent = tempBase.toFixed(1) + " °C";
  document.getElementById("inspectGas").textContent = (zone.id === 'chemical' ? (state.iotBaselines.gas * 1.5).toFixed(2) : state.iotBaselines.gas.toFixed(2)) + " ppm";
  document.getElementById("inspectVibration").textContent = (zone.id === 'boiler' ? (state.iotBaselines.vibration * 1.3).toFixed(1) : state.iotBaselines.vibration.toFixed(1)) + " G";
  document.getElementById("inspectNoise").textContent = noiseBase.toFixed(0) + " dBA";
}

function drawDigitalTwinFloor(ctx, width, height, isMini = false) {
  ctx.fillStyle = "#040812";
  ctx.fillRect(0, 0, width, height);
  
  // Draw Zones
  for (let key in zonesLayout) {
    let z = zonesLayout[key];
    
    // Scale coords if drawing mini home version
    let zX = isMini ? z.x * (width / 750) : z.x;
    let zY = isMini ? z.y * (height / 420) : z.y;
    let zW = isMini ? z.w * (width / 750) : z.w;
    let zH = isMini ? z.h * (height / 420) : z.h;
    
    let isZoneCritical = state.activeAlerts.some(a => a.zone === z.name && a.type === 'critical');
    let isZoneWarning = state.activeAlerts.some(a => a.zone === z.name && a.type === 'warning');
    let themeColor = varColor('green');
    let fillStyle = "rgba(0, 255, 183, 0.04)";
    
    if (isZoneCritical) {
      themeColor = varColor('red');
      fillStyle = "rgba(255, 59, 105, 0.08)";
    } else if (isZoneWarning) {
      themeColor = varColor('amber');
      fillStyle = "rgba(255, 184, 0, 0.08)";
    }
    
    // Selected highlight
    let isSelected = state.selectedZone && state.selectedZone.id === z.id && !isMini;
    
    ctx.fillStyle = fillStyle;
    ctx.fillRect(zX, zY, zW, zH);
    
    ctx.strokeStyle = themeColor;
    ctx.lineWidth = isSelected ? 3 : 1.5;
    ctx.strokeRect(zX, zY, zW, zH);
    
    if (isSelected) {
      ctx.shadowBlur = 10;
      ctx.shadowColor = themeColor;
      ctx.strokeRect(zX, zY, zW, zH);
      ctx.shadowBlur = 0; // reset
    }
    
    // Zone Name text
    ctx.fillStyle = isZoneCritical ? varColor('red') : isZoneWarning ? varColor('amber') : varColor('blue');
    ctx.font = isMini ? "6px Orbitron" : "10px Orbitron";
    ctx.fillText(z.name.toUpperCase(), zX + 12, zY + 22);
    
    // Draw worker dot indicators inside zone
    let wInZone = state.activeWorkers.filter(w => w.zone === z.name);
    wInZone.forEach((worker, index) => {
      let offsetFactor = isMini ? 15 : 25;
      let dotX = zX + 30 + (index * offsetFactor);
      let dotY = zY + zH - 30;
      
      let blinkVal = Math.sin(state.cctvDrawOffset / 4) > 0;
      
      ctx.fillStyle = worker.status === 'CRITICAL' ? varColor('red') : worker.status === 'ELEVATED' ? varColor('amber') : varColor('green');
      ctx.beginPath();
      ctx.arc(dotX, dotY, isMini ? 2 : 4, 0, Math.PI * 2);
      ctx.fill();
      
      // Halo pulse
      if (blinkVal) {
        ctx.strokeStyle = ctx.fillStyle;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(dotX, dotY, isMini ? 4 : 8, 0, Math.PI * 2);
        ctx.stroke();
      }
      
      if (!isMini) {
        ctx.fillStyle = "rgba(255,255,255,0.7)";
        ctx.font = "8px Inter";
        ctx.fillText(worker.name.split(" ")[0], dotX - 10, dotY - 8);
      }
    });
    
    // Evacuation route indicator (during SOS)
    if (state.sosActive && evacPaths[z.id]) {
      ctx.strokeStyle = varColor('green');
      ctx.lineWidth = isMini ? 1 : 2.5;
      ctx.setLineDash([4, 4]);
      
      ctx.beginPath();
      evacPaths[z.id].forEach((pt, i) => {
        let pX = isMini ? pt.x * (width / 750) : pt.x;
        let pY = isMini ? pt.y * (height / 420) : pt.y;
        if (i === 0) ctx.moveTo(pX, pY);
        else ctx.lineTo(pX, pY);
      });
      ctx.stroke();
      ctx.setLineDash([]); // reset
    }
  }
}

// Canvas updates loop
function canvasLoop() {
  if (state.currentTab === 'home') {
    drawCctvFeed(miniCctvCtx, miniCctvCanvas.width, miniCctvCanvas.height, true);
    drawDigitalTwinFloor(miniTwinCtx, miniTwinCanvas.width, miniTwinCanvas.height, true);
  } else if (state.currentTab === 'cctv') {
    drawCctvFeed(cctvCtx, cctvCanvas.width, cctvCanvas.height, false);
  } else if (state.currentTab === 'twin') {
    drawDigitalTwinFloor(twinCtx, twinCanvas.width, twinCanvas.height, false);
  } else if (state.currentTab === 'emergency') {
    drawEvacuationGuide();
  }
}

// ==========================================
// 5. IoT SENSOR MATRIX (Sparkline Graphs)
// ==========================================
function initIotMatrix() {
  // Bind slider triggers to override baseline telemetry immediately
  document.getElementById("sliderGas").addEventListener("input", (e) => {
    state.iotBaselines.gas = parseFloat(e.target.value);
    document.getElementById("sliderGasVal").textContent = state.iotBaselines.gas.toFixed(2) + " ppm";
    
    if (state.iotBaselines.gas > 0.5) {
      addAlert('critical', 'Gas Leak Threshold Breached', `CO2/Methane exceeds 0.50 ppm inside facility bounds.`, 'Chemical Vault');
    }
  });
  
  document.getElementById("sliderTemp").addEventListener("input", (e) => {
    state.iotBaselines.temp = parseFloat(e.target.value);
    document.getElementById("sliderTempVal").textContent = state.iotBaselines.temp.toFixed(1) + " °C";
    
    if (state.iotBaselines.temp > 45) {
      addAlert('critical', 'Ambient Temperature Core Alert', `Furnace cooling capacity breach. Room temp exceeds 45°C limit.`, 'Boiler Room');
    }
  });
  
  document.getElementById("sliderVib").addEventListener("input", (e) => {
    state.iotBaselines.vibration = parseFloat(e.target.value);
    document.getElementById("sliderVibVal").textContent = state.iotBaselines.vibration.toFixed(1) + " G";
    
    if (state.iotBaselines.vibration > 3.5) {
      addAlert('critical', 'Structural Machine Vibration', `Assembly line belt Wobble exceeds 3.5 G critical warning limit.`, 'Assembly Line A');
    }
  });
  
  document.getElementById("sliderNoise").addEventListener("input", (e) => {
    state.iotBaselines.noise = parseFloat(e.target.value);
    document.getElementById("sliderNoiseVal").textContent = state.iotBaselines.noise.toFixed(0) + " dBA";
  });
  
  // Start drawing the running sparklines loops
  setInterval(drawSparklines, 500);
}

function drawSparklines() {
  if (state.currentTab !== 'iot') return;
  
  drawIndividualSparkline('gasSparkline', state.iotHistory.gas, 0, 1.0, varColor('blue'));
  drawIndividualSparkline('tempSparkline', state.iotHistory.temp, 15, 60, varColor('amber'));
  drawIndividualSparkline('vibSparkline', state.iotHistory.vibration, 0, 5.0, varColor('red'));
  drawIndividualSparkline('noiseSparkline', state.iotHistory.noise, 50, 110, varColor('green'));
}

function drawIndividualSparkline(canvasId, dataArr, minVal, maxVal, color) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const w = canvas.width;
  const h = canvas.height;
  
  ctx.clearRect(0, 0, w, h);
  
  // Sparkline line
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  
  const step = w / (dataArr.length - 1);
  dataArr.forEach((val, i) => {
    let normalized = (val - minVal) / (maxVal - minVal);
    let y = h - (normalized * (h - 10)) - 5;
    let x = i * step;
    
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();
  
  // Fill gradient underneath
  let grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, color + '22');
  grad.addColorStop(1, 'transparent');
  ctx.fillStyle = grad;
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();
}

// ==========================================
// 6. WORKER HEALTH MONITORING
// ==========================================
function initWearablesRegistry() {
  const body = document.getElementById("workerWearableBody");
  if (!body) return;
  body.innerHTML = "";
  
  state.activeWorkers.forEach(w => {
    const tr = document.createElement("tr");
    tr.className = w.id === state.selectedWorkerId ? 'selected-row' : '';
    tr.style.cursor = 'pointer';
    tr.addEventListener("click", () => {
      selectWorker(w.id);
    });
    
    let statusClass = 'badge-success';
    if (w.status === 'CRITICAL') statusClass = 'badge-danger';
    else if (w.status === 'ELEVATED') statusClass = 'badge-warning';
    
    tr.innerHTML = `
      <td><b>${w.id}</b></td>
      <td>${w.name}</td>
      <td><i class="fa-solid fa-location-dot text-muted"></i> ${w.zone}</td>
      <td><span class="font-orbitron font-semibold ${w.hr > 90 ? 'text-warning' : ''}">${w.hr} BPM</span></td>
      <td><span class="font-orbitron font-semibold">${w.temp} °C</span></td>
      <td>
        <div class="progress-bar-container w-auto" style="margin-top: 0; min-width: 80px;">
          <div class="progress-bar ${w.fatigue > 45 ? 'bg-warning' : 'bg-success'}" style="width: ${w.fatigue}%"></div>
        </div>
        <span class="text-xs font-orbitron">${w.fatigue}%</span>
      </td>
      <td><span class="badge ${statusClass}">${w.status}</span></td>
      <td><button class="btn btn-sm btn-outline-warning">Analyze</button></td>
    `;
    body.appendChild(tr);
  });
}

function selectWorker(id) {
  state.selectedWorkerId = id;
  initWearablesRegistry(); // refresh selected outline
  
  document.getElementById("workerSelectInstructions").classList.add("hidden");
  document.getElementById("workerVitalsDisplay").classList.remove("hidden");
  
  inspectWorker(id);
}

function inspectWorker(id) {
  const w = state.activeWorkers.find(worker => worker.id === id);
  if (!w) return;
  
  document.getElementById("wBioName").textContent = w.name;
  document.getElementById("wBioRole").textContent = w.role;
  document.getElementById("wBioHr").textContent = `${w.hr} BPM`;
  document.getElementById("wBioTemp").textContent = `${w.temp} °C`;
  document.getElementById("wBioFatigue").textContent = `${w.fatigue}%`;
  
  const heatStress = document.getElementById("wBioHeat");
  if (w.hr > 90 && w.temp > 37.4) {
    heatStress.textContent = "Elevated Alert";
    heatStress.className = "font-orbitron text-warning";
  } else if (w.temp > 38.0) {
    heatStress.textContent = "CRITICAL LIMIT";
    heatStress.className = "font-orbitron text-danger";
  } else {
    heatStress.textContent = "Normal Safe";
    heatStress.className = "font-orbitron text-success";
  }
  
  // Update Bio avatar initials
  const initials = w.name.split(" ").map(n => n[0]).join("");
  document.getElementById("wBioAvatar").textContent = initials;
}

function sendHapticAlert(msg) {
  const w = state.activeWorkers.find(worker => worker.id === state.selectedWorkerId);
  if (!w) return;
  
  addCctvLog("WARNING", `Haptic alert sent to ${w.name}: "${msg.toUpperCase()}"`);
  alert(`Wearable instruction successfully transmitted to ${w.name}'s smart bracelet:\n\n"${msg}"`);
}

// ==========================================
// 7. INCIDENT REPORTING & SPEECH DIRECTIVE
// ==========================================
function initIncidentForm() {
  // File Drop zone dragover simulation
  const dropZone = document.getElementById("fileDropZone");
  const fileInput = document.getElementById("fileInput");
  
  dropZone.addEventListener("click", () => fileInput.click());
  fileInput.addEventListener("change", (e) => {
    const previews = document.getElementById("fileUploadPreviews");
    previews.innerHTML = "";
    Array.from(e.target.files).forEach(file => {
      const item = document.createElement("div");
      item.className = "file-preview-item";
      // Render simple placeholder box
      item.style.backgroundColor = "var(--neon-blue-glow)";
      item.innerHTML = `<span style="font-size: 8px; color: white; display: block; padding: 18px 4px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${file.name}</span>`;
      previews.appendChild(item);
    });
  });
}

function initVoiceDictation() {
  const voiceBtn = document.getElementById("voiceRecordBtn");
  const descArea = document.getElementById("incDesc");
  const statusText = document.getElementById("voiceStatus");
  
  // Set up browser speech recognition
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    voiceBtn.innerHTML = "<i class='fa-solid fa-microphone-slash'></i> Speech Dictate Unsupp.";
    voiceBtn.disabled = true;
    return;
  }
  
  state.speechRecognition = new SpeechRecognition();
  state.speechRecognition.continuous = false;
  state.speechRecognition.lang = 'en-US';
  state.speechRecognition.interimResults = false;
  
  state.speechRecognition.onstart = () => {
    statusText.classList.remove("hidden");
    statusText.textContent = "Listening... Speak your safety report details now.";
    voiceBtn.className = "btn btn-sm btn-danger";
  };
  
  state.speechRecognition.onerror = (e) => {
    statusText.textContent = `Error in dictation: ${e.error}. Try again.`;
    voiceBtn.className = "btn btn-sm btn-purple-glow";
  };
  
  state.speechRecognition.onend = () => {
    statusText.classList.add("hidden");
    voiceBtn.className = "btn btn-sm btn-purple-glow";
  };
  
  state.speechRecognition.onresult = (e) => {
    const resultText = e.results[0][0].transcript;
    descArea.value = descArea.value + (descArea.value ? " " : "") + resultText;
  };
  
  voiceBtn.addEventListener("click", () => {
    state.speechRecognition.start();
  });
}

function submitIncidentReport() {
  const type = document.getElementById("incType").value;
  const location = document.getElementById("incLocation").value;
  const reporter = document.getElementById("incReporter").value;
  const desc = document.getElementById("incDesc").value;
  
  const record = {
    id: Date.now().toString().slice(-4),
    type,
    location,
    reporter,
    desc,
    time: 'Just now',
    status: 'Investigation Open'
  };
  
  state.incidents.unshift(record);
  
  // If accident, trigger alert in system feed
  if (type === 'Accident') {
    addAlert('critical', 'Manual Accident Report Logged', `${reporter} reported: ${desc}`, location);
  } else {
    addAlert('warning', 'Manual Hazard Logged', `${type} reported by ${reporter}: ${desc}`, location);
  }
  
  // Clear inputs
  document.getElementById("incDesc").value = "";
  document.getElementById("fileUploadPreviews").innerHTML = "";
  
  updateIncidentList();
  
  alert("Safety report logged and synced successfully. AI Safety Copilot routing report to area Supervisor.");
}

function updateIncidentList() {
  const list = document.getElementById("reportsList");
  if (!list) return;
  list.innerHTML = "";
  
  document.getElementById("reportCountBadge").textContent = `${state.incidents.length} Total Records`;
  
  state.incidents.forEach(inc => {
    const div = document.createElement("div");
    div.className = "report-card-item";
    
    let typeBadge = 'badge-success';
    if (inc.type === 'Accident') typeBadge = 'badge-danger';
    else if (inc.type === 'Hazard' || inc.type === 'Unsafe-Act') typeBadge = 'badge-warning';
    
    div.innerHTML = `
      <div class="report-card-header">
        <h4>Incident #${inc.id}: <span class="badge ${typeBadge}">${inc.type}</span></h4>
        <span class="badge" style="background-color: rgba(255,255,255,0.04); font-size: 0.65rem;">${inc.status}</span>
      </div>
      <p>"${inc.desc}"</p>
      <div class="report-card-footer">
        <span>Reporter: <b class="reporter">${inc.reporter}</b></span>
        <span>Loc: <b>${inc.location}</b> • ${inc.time}</span>
      </div>
    `;
    list.appendChild(div);
  });
}

// ==========================================
// 8. AI SAFETY ASSISTANT CHATBOT (Copilot AI)
// ==========================================
function initChatbot() {
  document.getElementById("chatSendBtn").addEventListener("click", triggerChatSend);
  document.getElementById("chatInputText").addEventListener("keypress", (e) => {
    if (e.key === 'Enter') triggerChatSend();
  });
  
  document.getElementById("miniChatSend").addEventListener("click", () => {
    const input = document.getElementById("miniChatInput");
    if (!input.value) return;
    switchTab('copilot');
    sendPresetChat(input.value);
    input.value = "";
  });
  
  document.getElementById("miniChatInput").addEventListener("keypress", (e) => {
    if (e.key === 'Enter') {
      const input = document.getElementById("miniChatInput");
      switchTab('copilot');
      sendPresetChat(input.value);
      input.value = "";
    }
  });
}

function sendPresetChat(msg) {
  document.getElementById("chatInputText").value = msg;
  triggerChatSend();
}

function triggerChatSend() {
  const input = document.getElementById("chatInputText");
  const msg = input.value.trim();
  if (!msg) return;
  
  appendChatBubble('user', msg);
  input.value = "";
  
  // Simulate AI Thinking
  setTimeout(() => {
    generateCopilotResponse(msg);
  }, 600);
}

function appendChatBubble(sender, text) {
  const container = document.getElementById("copilotChatMessages");
  const bubble = document.createElement("div");
  bubble.className = `chat-bubble ${sender}`;
  
  const now = new Date();
  const timeStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
  
  bubble.innerHTML = `
    <div class="bubble-content">
      <p>${text}</p>
    </div>
    <span class="time">${timeStr}</span>
  `;
  container.appendChild(bubble);
  container.scrollTop = container.scrollHeight;
}

function generateCopilotResponse(query) {
  const lang = document.getElementById("copilotLanguage").value;
  const cleanQuery = query.toLowerCase();
  
  let responseText = chatbotResponses[lang]["fallback"];
  
  if (cleanQuery.includes("gas") || cleanQuery.includes("leak") || cleanQuery.includes("fuga")) {
    responseText = chatbotResponses[lang]["gas leak"];
  } else if (cleanQuery.includes("osha") || cleanQuery.includes("ppe") || cleanQuery.includes("helmet")) {
    responseText = chatbotResponses[lang]["osha"];
  } else if (cleanQuery.includes("vibrat") || cleanQuery.includes("belt") || cleanQuery.includes("g-force")) {
    responseText = chatbotResponses[lang]["vibration"];
  } else if (cleanQuery.includes("index") || cleanQuery.includes("zero") || cleanQuery.includes("score")) {
    responseText = chatbotResponses[lang]["index"];
  } else if (cleanQuery.includes("boiler") || cleanQuery.includes("checklist") || cleanQuery.includes("inspec")) {
    responseText = chatbotResponses[lang]["boiler"];
  }
  
  appendChatBubble('bot', responseText);
  
  // Read aloud if TTS is enabled
  const ttsEnabled = document.getElementById("toggleTts").checked;
  if (ttsEnabled && 'speechSynthesis' in window) {
    // Strip HTML tags for speech
    const speechText = responseText.replace(/<[^>]*>/g, '');
    const utterance = new SpeechSynthesisUtterance(speechText);
    utterance.lang = lang === 'hi' ? 'hi-IN' : lang === 'es' ? 'es-ES' : lang === 'de' ? 'de-DE' : 'en-US';
    window.speechSynthesis.speak(utterance);
  }
}

// ==========================================
// 9. RISK ANALYTICS & CANVAS CHARTS
// ==========================================
function drawAnalyticsCharts() {
  drawTrendLineChart('homeTrendChart');
  drawTrendLineChart('largeTrendChart');
  drawCategoryPieChart();
}

function drawTrendLineChart(canvasId) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  
  // Set dimensions properly based on layout styling width
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  canvas.width = rect.width * dpr;
  canvas.height = rect.height * dpr;
  ctx.scale(dpr, dpr);
  
  const w = rect.width;
  const h = rect.height;
  
  ctx.clearRect(0, 0, w, h);
  
  // Draw axes
  ctx.strokeStyle = "rgba(255,255,255,0.06)";
  ctx.lineWidth = 1;
  
  // Draw grid lines
  const gridSteps = 5;
  for (let i = 0; i <= gridSteps; i++) {
    let y = 20 + i * ((h - 40) / gridSteps);
    ctx.beginPath();
    ctx.moveTo(35, y);
    ctx.lineTo(w - 10, y);
    ctx.stroke();
    
    // Y values
    ctx.fillStyle = "rgba(255,255,255,0.3)";
    ctx.font = "8px Orbitron";
    let scoreLabel = 100 - (i * 5);
    ctx.fillText(scoreLabel + "%", 5, y + 3);
  }
  
  // Simulated Weekly Index Points (Mon - Sun)
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const scores = [99.2, 98.8, 98.2, 99.5, 98.0, 99.0, state.zeroHarmIndex];
  
  // Draw line
  ctx.strokeStyle = varColor('blue');
  ctx.lineWidth = 3;
  ctx.beginPath();
  
  const chartW = w - 45;
  const xStep = chartW / (days.length - 1);
  
  scores.forEach((score, idx) => {
    let normalizedY = (100 - score) / 25; // Scale between 100% and 75%
    let y = 20 + normalizedY * (h - 40);
    let x = 35 + idx * xStep;
    
    if (idx === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();
  
  // Area fill under chart
  let areaGrad = ctx.createLinearGradient(0, 20, 0, h - 20);
  areaGrad.addColorStop(0, 'rgba(0, 240, 255, 0.15)');
  areaGrad.addColorStop(1, 'transparent');
  ctx.fillStyle = areaGrad;
  ctx.lineTo(35 + (days.length - 1) * xStep, h - 20);
  ctx.lineTo(35, h - 20);
  ctx.closePath();
  ctx.fill();
  
  // Draw markers and labels
  scores.forEach((score, idx) => {
    let normalizedY = (100 - score) / 25;
    let y = 20 + normalizedY * (h - 40);
    let x = 35 + idx * xStep;
    
    ctx.fillStyle = varColor('green');
    ctx.beginPath();
    ctx.arc(x, y, 4, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.fillStyle = "#fff";
    ctx.font = "8px Inter";
    ctx.fillText(days[idx], x - 10, h - 6);
  });
}

function drawCategoryPieChart() {
  const canvas = document.getElementById("categoryPieChart");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);
  
  // Group categories count
  const data = [
    { label: 'Accidents', val: 3, color: varColor('red') },
    { label: 'Hazards', val: 7, color: varColor('amber') },
    { label: 'Near-Miss', val: 12, color: varColor('blue') },
    { label: 'Acts', val: 4, color: varColor('purple') }
  ];
  
  const total = data.reduce((acc, curr) => acc + curr.val, 0);
  let startAngle = 0;
  const cX = w * 0.35;
  const cY = h * 0.5;
  const radius = Math.min(cX, cY) - 15;
  
  data.forEach(slice => {
    let sliceAngle = (slice.val / total) * Math.PI * 2;
    
    ctx.fillStyle = slice.color;
    ctx.beginPath();
    ctx.moveTo(cX, cY);
    ctx.arc(cX, cY, radius, startAngle, startAngle + sliceAngle);
    ctx.closePath();
    ctx.fill();
    
    startAngle += sliceAngle;
  });
  
  // Draw center hole to make it a donut chart
  ctx.fillStyle = '#060913';
  ctx.beginPath();
  ctx.arc(cX, cY, radius * 0.55, 0, Math.PI * 2);
  ctx.fill();
  
  // Render Legends side
  ctx.font = "9px Inter";
  data.forEach((slice, idx) => {
    let percent = ((slice.val / total) * 100).toFixed(0);
    let legX = w * 0.68;
    let legY = 40 + idx * 28;
    
    ctx.fillStyle = slice.color;
    ctx.fillRect(legX, legY, 8, 8);
    
    ctx.fillStyle = "#fff";
    ctx.fillText(`${slice.label} (${percent}%)`, legX + 14, legY + 8);
  });
}

// Executive Safety report PDF simulation
document.getElementById("exportReportBtn").addEventListener("click", () => {
  window.print();
});

// ==========================================
// 10. TRAINING PORTAL & QUIZ ENGINE
// ==========================================
function initQuizPortal() {
  loadQuizQuestion();
  
  document.getElementById("nextQuestionBtn").addEventListener("click", () => {
    const selected = document.querySelector(".quiz-opt-btn.selected");
    if (!selected) {
      alert("Please choose an answer option before advancing.");
      return;
    }
    
    const ansIdx = parseInt(selected.getAttribute("data-index"));
    state.quizAnswers.push(ansIdx);
    
    const questions = state.quizQuestions[state.quizCurrentCourse];
    const currQ = questions[state.quizCurrentQuestionIndex];
    
    // Highlight correct vs wrong
    const optButtons = document.querySelectorAll(".quiz-opt-btn");
    optButtons.forEach((btn, index) => {
      btn.disabled = true;
      if (index === currQ.correct) {
        btn.classList.add("correct");
      } else if (index === ansIdx) {
        btn.classList.add("incorrect");
      }
    });
    
    // Timeout buffer to let user view correctness before loading next
    setTimeout(() => {
      state.quizCurrentQuestionIndex++;
      if (state.quizCurrentQuestionIndex >= questions.length) {
        // Complete Quiz
        showQuizCertificate();
      } else {
        loadQuizQuestion();
      }
    }, 1500);
  });
}

function selectCourse(courseId) {
  state.quizCurrentCourse = courseId;
  state.quizCurrentQuestionIndex = 0;
  state.quizAnswers = [];
  
  // Toggle courses active style
  document.querySelectorAll(".course-card").forEach((card, index) => {
    card.classList.remove("active");
    if (index + 1 === courseId) card.classList.add("active");
  });
  
  // Switch headers
  const courseTitles = ["PPE Essentials", "Emergency & Gas Protocols", "HAZCOM Communication"];
  document.getElementById("quizTitle").innerHTML = `<i class="fa-solid fa-list-check"></i> Course Quiz: ${courseTitles[courseId-1]}`;
  
  // Toggle screens
  document.getElementById("quizContainer").classList.remove("hidden");
  document.getElementById("certificateContainer").classList.add("hidden");
  
  loadQuizQuestion();
}

function loadQuizQuestion() {
  const questions = state.quizQuestions[state.quizCurrentCourse];
  const currQ = questions[state.quizCurrentQuestionIndex];
  
  document.getElementById("quizStepText").textContent = `Question ${state.quizCurrentQuestionIndex + 1} of ${questions.length}`;
  document.getElementById("questionText").textContent = currQ.q;
  
  const container = document.getElementById("quizOptionsContainer");
  container.innerHTML = "";
  
  currQ.a.forEach((optText, index) => {
    const btn = document.createElement("button");
    btn.className = "quiz-opt-btn";
    btn.setAttribute("data-index", index);
    btn.textContent = optText;
    btn.addEventListener("click", () => {
      document.querySelectorAll(".quiz-opt-btn").forEach(b => b.classList.remove("selected"));
      btn.classList.add("selected");
    });
    container.appendChild(btn);
  });
}

function showQuizCertificate() {
  document.getElementById("quizContainer").classList.add("hidden");
  document.getElementById("certificateContainer").classList.remove("hidden");
  
  drawCertificate();
}

function drawCertificate() {
  const canvas = document.getElementById("certCanvas");
  const ctx = canvas.getContext("2d");
  
  const w = canvas.width;
  const h = canvas.height;
  
  // Design elegant certificate
  ctx.fillStyle = "#1e293b";
  ctx.fillRect(0,0, w, h);
  
  // Borders
  ctx.strokeStyle = varColor('green');
  ctx.lineWidth = 10;
  ctx.strokeRect(10, 10, w - 20, h - 20);
  
  ctx.strokeStyle = varColor('blue');
  ctx.lineWidth = 2;
  ctx.strokeRect(20, 20, w - 40, h - 40);
  
  // Certificate Text Title
  ctx.fillStyle = "#fff";
  ctx.font = "bold 16px Orbitron";
  ctx.textAlign = "center";
  ctx.fillText("CERTIFICATE OF COMPLIANCE", w / 2, 60);
  
  ctx.fillStyle = varColor('blue');
  ctx.font = "8px Orbitron";
  ctx.fillText("SAFEGUARD INDUSTRIAL SAFETY INTELLIGENCE PLATFORM", w / 2, 85);
  
  ctx.fillStyle = "#94a3b8";
  ctx.font = "italic 11px Inter";
  ctx.fillText("This verifies that safety personnel:", w / 2, 120);
  
  // Name input display
  const name = document.getElementById("certUserName").value || "Rajit Inspector";
  ctx.fillStyle = varColor('green');
  ctx.font = "bold 20px Inter";
  ctx.fillText(name, w / 2, 155);
  
  ctx.fillStyle = "#94a3b8";
  ctx.font = "10px Inter";
  let courseTitles = ["PPE Essentials", "Emergency & Gas Protocols", "HAZCOM Communication"];
  let completedCourse = courseTitles[state.quizCurrentCourse - 1];
  ctx.fillText(`has successfully passed all testing validations for Course:`, w / 2, 190);
  ctx.fillStyle = "#fff";
  ctx.font = "semibold 12px Orbitron";
  ctx.fillText(completedCourse.toUpperCase(), w / 2, 210);
  
  // Issue details
  ctx.fillStyle = "rgba(255,255,255,0.2)";
  ctx.font = "8px Inter";
  ctx.fillText(`ID Verification Hash: SEC-${Date.now().toString().slice(-6)}`, w / 2, 260);
}

function downloadCertificate() {
  const canvas = document.getElementById("certCanvas");
  const link = document.createElement('a');
  link.download = 'safeguard-badge-cert.png';
  link.href = canvas.toDataURL();
  link.click();
}

// ==========================================
// 11. EMERGENCY SOS & EVACUATION
// ==========================================
function initEmergencyHub() {
  const sosAction = document.getElementById("sosActionBtn");
  let pressTimer;
  
  sosAction.addEventListener("mousedown", () => {
    sosAction.style.transform = "scale(0.95)";
    pressTimer = setTimeout(() => {
      triggerSOS('All Factory Zones');
    }, 1500); // Hold for 1.5 seconds to trigger prevent accidental bumps
  });
  
  sosAction.addEventListener("mouseup", () => {
    clearTimeout(pressTimer);
    sosAction.style.transform = "scale(1)";
  });
  
  sosAction.addEventListener("mouseleave", () => {
    clearTimeout(pressTimer);
    sosAction.style.transform = "scale(1)";
  });
  
  // Quick SOS
  document.getElementById("quickSosBtn").addEventListener("click", () => {
    triggerSOS('Cargo Loading Area');
  });
  
  document.getElementById("cancelSosBtn").addEventListener("click", cancelSOS);
  
  document.getElementById("evacZoneSelect").addEventListener("change", () => {
    drawEvacuationGuide();
  });
}

function triggerSOS(zoneName) {
  state.sosActive = true;
  state.sosSeconds = 0;
  
  document.getElementById("sosOverlay").classList.remove("hidden");
  document.getElementById("sosZoneDisplay").textContent = zoneName;
  
  addCctvLog("DANGER", `🚨 PLANT SOS SIREN ACTIVATED FOR: ${zoneName.toUpperCase()}`);
  addAlert('critical', 'EMERGENCY SOS ACTIVE', `Evacuation ordered for ${zoneName}. Check exit routes immediately.`, zoneName);
  
  // Set intervals
  if (state.sosInterval) clearInterval(state.sosInterval);
  state.sosInterval = setInterval(() => {
    state.sosSeconds++;
    let min = Math.floor(state.sosSeconds / 60).toString().padStart(2,'0');
    let sec = (state.sosSeconds % 60).toString().padStart(2,'0');
    document.getElementById("sosTimer").textContent = `${min}:${sec}`;
    
    // Play synth sirens
    playSirenSound();
  }, 1000);
  
  masterTelemetryTick();
}

function cancelSOS() {
  state.sosActive = false;
  clearInterval(state.sosInterval);
  document.getElementById("sosOverlay").classList.add("hidden");
  
  addCctvLog("NORMAL", "Emergency SOS cancelled. Plant return to standby status.");
  // Remove emergency alerts
  state.activeAlerts = state.activeAlerts.filter(a => !a.title.includes("EMERGENCY"));
  
  masterTelemetryTick();
}

function drawEvacuationGuide() {
  const canvas = document.getElementById("evacuationCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);
  
  // Background floor map
  ctx.fillStyle = "#0c101d";
  ctx.fillRect(0,0, w, h);
  
  // Walls grid
  ctx.strokeStyle = "rgba(255,255,255,0.06)";
  ctx.lineWidth = 1;
  ctx.strokeRect(10, 10, w-20, h-20);
  
  // Draw simple vectors representing exit path
  const evacZone = document.getElementById("evacZoneSelect").value;
  const path = evacPaths[evacZone];
  
  if (path) {
    ctx.strokeStyle = varColor('green');
    ctx.lineWidth = 3;
    ctx.lineJoin = "round";
    ctx.beginPath();
    
    path.forEach((pt, i) => {
      // Scale coordinates from Twin (750x420) to Evac Canvas (450x280)
      let pX = pt.x * (w / 750);
      let pY = pt.y * (h / 420);
      
      if (i === 0) ctx.moveTo(pX, pY);
      else ctx.lineTo(pX, pY);
    });
    ctx.stroke();
    
    // Draw Start Node
    let startX = path[0].x * (w / 750);
    let startY = path[0].y * (h / 420);
    ctx.fillStyle = varColor('red');
    ctx.beginPath();
    ctx.arc(startX, startY, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.font = "8px Orbitron";
    ctx.fillText("BREACH ORIGIN", startX - 25, startY - 10);
    
    // Draw Green Exit Node
    let endX = path[path.length - 1].x * (w / 750);
    let endY = path[path.length - 1].y * (h / 420);
    ctx.fillStyle = varColor('green');
    ctx.beginPath();
    ctx.arc(endX, endY, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.fillText("EXIT GATE ALPHA", endX - 35, endY + 20);
  }
}

// Support function for list synchronization
function updateAlertsListInDashboard() {
  if (state.currentTab === 'home') {
    updateAlertsFeed();
  }
}

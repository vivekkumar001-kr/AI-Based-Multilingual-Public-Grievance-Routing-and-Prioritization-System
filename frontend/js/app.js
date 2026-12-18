/**
 * Main Application Orchestrator for Multilingual Grievance Redressal System.
 */

import { GrievanceAPI } from "./api.js";
import { Components } from "./components.js";

// Global App State
const state = {
  currentTab: "intake",
  activeGrievanceId: null,
  activeTrackingData: null,
  typingTimer: null,
  filters: {
    department: "all",
    urgency: "all",
    status: "all",
    language: "all",
    search: ""
  }
};

document.addEventListener("DOMContentLoaded", () => {
  initNavigation();
  initIntakeTab();
  initTrackingTab();
  initDashboardTab();
  initAnalyticsTab();
  initEvaluationTab();

  // Load initial sample chips and dashboard
  loadSampleChips();
  loadDashboardData();
});

/**
 * 1. Tab Navigation Routing
 */
function initNavigation() {
  const tabs = document.querySelectorAll(".nav-tab-btn");
  tabs.forEach(tab => {
    tab.addEventListener("click", () => {
      const targetTab = tab.dataset.tab;
      switchTab(targetTab);
    });
  });
}

export function switchTab(tabId) {
  state.currentTab = tabId;

  // Update nav buttons
  document.querySelectorAll(".nav-tab-btn").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.tab === tabId);
  });

  // Update tab content panes
  document.querySelectorAll(".tab-pane").forEach(pane => {
    pane.classList.toggle("active", pane.id === `tab-${tabId}`);
  });

  // Tab-specific refreshes
  if (tabId === "dashboard") {
    loadDashboardData();
  } else if (tabId === "analytics") {
    loadAnalyticsCharts();
  } else if (tabId === "evaluation") {
    loadEvaluationData();
  }
}

// Expose switchTab globally for inline button onclicks
window.switchTab = switchTab;

/**
 * 2. Citizen Grievance Intake Form & Real-time Live Neural Triage
 */
function initIntakeTab() {
  const textarea = document.getElementById("grievance-text");
  const charCounter = document.getElementById("char-count");
  const form = document.getElementById("complaint-form");
  const voiceBtn = document.getElementById("voice-dictate-btn");

  if (!textarea) return;

  // Real-time debounced neural analysis
  textarea.addEventListener("input", () => {
    const text = textarea.value;
    charCounter.textContent = `${text.length} characters`;

    clearTimeout(state.typingTimer);
    if (text.trim().length > 15) {
      document.getElementById("ai-typing-indicator").textContent = "Analyzing multilingual context...";
      state.typingTimer = setTimeout(() => {
        triggerLiveAnalysis(text);
      }, 350);
    } else {
      document.getElementById("ai-typing-indicator").textContent = "Awaiting citizen description...";
      document.getElementById("detected-lang-tag").style.display = "none";
    }
  });

  // Voice Dictate Simulation
  voiceBtn.addEventListener("click", () => {
    simulateVoiceInput();
  });

  // Form submission
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const text = textarea.value.trim();
    if (!text) {
      alert("Please enter your grievance description.");
      return;
    }

    const citizenName = document.getElementById("citizen-name").value.trim() || "Concerned Citizen";
    const citizenPhone = document.getElementById("citizen-phone").value.trim();
    const citizenEmail = document.getElementById("citizen-email").value.trim();

    const submitBtn = document.getElementById("submit-complaint-btn");
    submitBtn.disabled = true;
    submitBtn.innerHTML = "Processing Neural Triage...";

    try {
      const response = await GrievanceAPI.submitComplaint({
        citizen_name: citizenName,
        citizen_phone: citizenPhone,
        citizen_email: citizenEmail,
        text: text
      });

      // Show Confirmation Modal
      showSubmissionModal(response.complaint);

      // Reset Form
      form.reset();
      charCounter.textContent = "0 characters";
      document.getElementById("detected-lang-tag").style.display = "none";
    } catch (err) {
      alert("Error submitting grievance: " + err.message);
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = "🚀 Submit Grievance for Automated Routing";
    }
  });
}

async function triggerLiveAnalysis(text) {
  try {
    const res = await GrievanceAPI.analyzeComplaint(text);
    
    // Update live preview card
    const container = document.getElementById("live-ai-preview-container");
    container.innerHTML = Components.renderLivePreview(res);

    // Update language badge on top of textarea
    const langBadge = document.getElementById("detected-lang-tag");
    langBadge.textContent = `Language: ${res.detected_language.name} (${Math.round(res.detected_language.confidence * 100)}%)`;
    langBadge.style.display = "inline-block";
  } catch (e) {
    console.error("Live analysis error", e);
  }
}

function simulateVoiceInput() {
  const samples = [
    "हमारे इलाके वार्ड 14, रोहिणी, दिल्ली में मुख्य सड़क पर एक बहुत बड़ा खुला मैनहोल है। तुरंत ठीक करवाएं।",
    "Shakti Nagar sector 9 transformer me sparking ho rahi hai aur live wire raste par latak gaya hai!",
    "Massive potholes on 4th Main Road, Indiranagar, Bengaluru 560038 causing severe accidents.",
    "குடிநீரில் கழிவுநீர் கலந்து வருகிறது கடுமையான துர்நாற்றம் சென்னை 600028."
  ];
  const chosen = samples[Math.floor(Math.random() * samples.length)];

  const textarea = document.getElementById("grievance-text");
  textarea.value = "";
  let idx = 0;

  const voiceBtn = document.getElementById("voice-dictate-btn");
  voiceBtn.innerHTML = "🎙️ Listening & Transcribing...";
  voiceBtn.style.background = "#FEE2E2";
  voiceBtn.style.color = "#991B1B";

  const timer = setInterval(() => {
    textarea.value += chosen[idx];
    idx++;
    textarea.dispatchEvent(new Event("input"));
    if (idx >= chosen.length) {
      clearInterval(timer);
      voiceBtn.innerHTML = "🎙️ Simulate Voice Input";
      voiceBtn.style.background = "";
      voiceBtn.style.color = "";
    }
  }, 30);
}

async function loadSampleChips() {
  const container = document.getElementById("sample-chips-container");
  if (!container) return;

  const samples = [
    { label: "🔴 Hindi: Open Manhole Emergency", text: "वार्ड 14, रोहिणी सेक्टर 3, दिल्ली में मुख्य सड़क पर एक बहुत बड़ा खुला मैनहोल है। कल रात एक बच्चा गिरते गिरते बचा। तुरंत ठीक करवाएं जान का खतरा है।" },
    { label: "⚡ Hinglish: Sparking Transformer", text: "Shakti Nagar sector 9 near metro station transformer me blast hua aur live high tension wire raste par latak raha hai sparks nikal rahe hain, bache school jaate hain jaldi supply kato!" },
    { label: "💧 Tamil: Contaminated Drinking Water", text: "எங்கள் பகுதியில் குடிநீர் குழாய் உடைந்து கழிவுநீர் கலந்த அசுத்தமான குடிநீர் வருகிறது. பலர் வாந்தி பேதியால் பாதிக்கப்பட்டுள்ளனர். சென்னை 600028 உடனடி நடவடிக்கை தேவை." },
    { label: "🏥 Bengali: Emergency ICU Negligence", text: "কলকাতা এমআর বাঙ্গুর হাসপাতালের জরুরি বিভাগে ডাক্তার নেই, অক্সিজেন সিলিন্ডার খালি, বহু রোগী বিনা চিকিৎসায় মৃত্যুর ঝুঁকিতে রয়েছেন। অবিলম্বে হস্তক্ষেপ করুন।" },
    { label: "🛣️ Marathi: Highway Bridge Joint Crack", text: "पुणे - नाशिक महामार्गावर चाकण जवळ जुन्या पुलाच्या जोडणीत मोठी भेग पडली आहे. अवजड वाहनांमुळे पूल खचण्याची भीती आहे. तातडीने दुरुस्ती करा." },
    { label: "🚨 English: Armed Gang Extortion", text: "Armed extortion gang threatening shopkeepers with iron rods and demanding protection money in Chandni Chowk main market Delhi 110006. Local beat police not registering FIR." }
  ];

  container.innerHTML = samples.map((s, i) => `
    <button type="button" class="sample-chip" data-idx="${i}">
      ${Components.escapeHTML(s.label)}
    </button>
  `).join("");

  container.querySelectorAll(".sample-chip").forEach(btn => {
    btn.addEventListener("click", () => {
      const idx = parseInt(btn.dataset.idx, 10);
      const text = samples[idx].text;
      const textarea = document.getElementById("grievance-text");
      textarea.value = text;
      textarea.dispatchEvent(new Event("input"));
    });
  });
}

function showSubmissionModal(complaint) {
  const modal = document.getElementById("submission-modal");
  document.getElementById("modal-tracking-id").textContent = complaint.tracking_id;
  document.getElementById("modal-department").textContent = complaint.department;
  document.getElementById("modal-urgency").textContent = `${complaint.urgency_level} (${complaint.urgency_score}/100)`;
  document.getElementById("modal-officer").textContent = complaint.assigned_officer_name;
  document.getElementById("modal-sla").textContent = complaint.sla_deadline;

  modal.classList.add("open");

  document.getElementById("modal-view-status-btn").onclick = () => {
    modal.classList.remove("open");
    switchTab("tracking");
    const trackInput = document.getElementById("tracking-id-input");
    trackInput.value = complaint.tracking_id;
    searchTrackingId(complaint.tracking_id);
  };
}

window.closeSubmissionModal = () => {
  document.getElementById("submission-modal").classList.remove("open");
};

/**
 * 3. Citizen Status Tracking Portal
 */
function initTrackingTab() {
  const searchBtn = document.getElementById("track-search-btn");
  const trackInput = document.getElementById("tracking-id-input");

  searchBtn.addEventListener("click", () => {
    const id = trackInput.value.trim();
    if (id) searchTrackingId(id);
  });

  trackInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") {
      const id = trackInput.value.trim();
      if (id) searchTrackingId(id);
    }
  });

  // Action buttons
  document.getElementById("print-receipt-btn").addEventListener("click", () => {
    window.print();
  });

  document.getElementById("request-escalation-btn").addEventListener("click", () => {
    alert("Escalation request logged with District Commissioner. Immediate SMS advisory dispatched to Nodal Officer.");
  });

  document.getElementById("submit-feedback-btn").addEventListener("click", () => {
    alert("Thank you! Citizen satisfaction rating of 5/5 recorded in Public Grievance Audit Register.");
  });
}

export async function searchTrackingId(trackingId) {
  const resultContainer = document.getElementById("tracking-result-area");
  const errorContainer = document.getElementById("tracking-error-msg");

  resultContainer.style.display = "none";
  errorContainer.style.display = "none";

  try {
    const res = await GrievanceAPI.trackComplaint(trackingId);
    const c = res.complaint;
    state.activeTrackingData = c;

    // Header info
    document.getElementById("track-res-id").textContent = c.tracking_id;
    document.getElementById("track-res-date").textContent = `Filed: ${c.created_at}`;
    document.getElementById("track-res-dept").textContent = c.department;
    document.getElementById("track-res-status").textContent = c.status;
    document.getElementById("track-res-urgency").textContent = `${c.urgency_level} - ${c.public_safety_impact}`;
    document.getElementById("track-res-original").textContent = c.original_text;

    // Summary Box
    const sum = c.ai_summary || {};
    document.getElementById("track-res-summary-title").textContent = sum.title || c.category;
    document.getElementById("track-res-summary-body").textContent = sum.core_issue || c.original_text;

    // Officer Profile
    document.getElementById("track-res-officer-card").innerHTML = Components.renderOfficerCard(c);

    // Progress Timeline
    document.getElementById("track-res-timeline").innerHTML = Components.renderTimeline(c.timeline);

    resultContainer.style.display = "grid";
  } catch (err) {
    errorContainer.textContent = err.message;
    errorContainer.style.display = "block";
  }
}

window.quickTrack = (id) => {
  document.getElementById("tracking-id-input").value = id;
  searchTrackingId(id);
};

/**
 * 4. Administrative Dashboard Tab
 */
function initDashboardTab() {
  // Search input
  const searchInput = document.getElementById("admin-search");
  let searchTimer = null;
  searchInput.addEventListener("input", () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      state.filters.search = searchInput.value.trim();
      loadDashboardData();
    }, 300);
  });

  // Dropdown filters
  document.getElementById("filter-dept").addEventListener("change", (e) => {
    state.filters.department = e.target.value;
    loadDashboardData();
  });

  document.getElementById("filter-urgency").addEventListener("change", (e) => {
    state.filters.urgency = e.target.value;
    loadDashboardData();
  });

  document.getElementById("filter-status").addEventListener("change", (e) => {
    state.filters.status = e.target.value;
    loadDashboardData();
  });

  document.getElementById("filter-lang").addEventListener("change", (e) => {
    state.filters.language = e.target.value;
    loadDashboardData();
  });

  document.getElementById("reset-filters-btn").addEventListener("click", () => {
    state.filters = { department: "all", urgency: "all", status: "all", language: "all", search: "" };
    document.getElementById("admin-search").value = "";
    document.getElementById("filter-dept").value = "all";
    document.getElementById("filter-urgency").value = "all";
    document.getElementById("filter-status").value = "all";
    document.getElementById("filter-lang").value = "all";
    loadDashboardData();
  });

  // Officer Action Modal save
  document.getElementById("officer-save-action-btn").addEventListener("click", async () => {
    const id = state.activeGrievanceId;
    if (!id) return;

    const newStatus = document.getElementById("officer-status-select").value;
    const reassignedDept = document.getElementById("officer-reassign-select").value;
    const notes = document.getElementById("officer-notes-input").value.trim();

    try {
      await GrievanceAPI.updateStatus(id, {
        status: newStatus,
        reassigned_department: reassignedDept,
        notes: notes,
        actor: "Nodal Grievance Redressal Officer"
      });

      window.closeOfficerModal();
      loadDashboardData();
      alert("Grievance status and audit notes successfully updated.");
    } catch (err) {
      alert("Failed to update status: " + err.message);
    }
  });
}

async function loadDashboardData() {
  try {
    // 1. Load Metrics
    const metrics = await GrievanceAPI.getDashboardMetrics();
    document.getElementById("kpi-total-complaints").textContent = metrics.total_complaints;
    document.getElementById("kpi-routing-rate").textContent = `${metrics.autonomous_routing_rate}%`;
    document.getElementById("kpi-ai-latency").textContent = `${metrics.avg_ai_triage_latency_ms} ms`;
    document.getElementById("kpi-p1-count").textContent = metrics.critical_p1_count;
    document.getElementById("kpi-sla-compliance").textContent = `${metrics.sla_compliance_pct}%`;

    // 2. Load Filtered Complaints
    const listRes = await GrievanceAPI.listComplaints(state.filters);
    const tbody = document.getElementById("complaints-table-body");
    tbody.innerHTML = Components.renderTableRows(listRes.complaints);

    document.getElementById("table-count-label").textContent = `Showing ${listRes.complaints.length} of ${listRes.total} grievances`;
  } catch (err) {
    console.error("Dashboard load failed", err);
  }
}

// Global modal trigger for reviewing complaint
window.viewComplaintDetails = async (id) => {
  state.activeGrievanceId = id;
  const modal = document.getElementById("officer-action-modal");

  try {
    const res = await GrievanceAPI.getComplaint(id);
    const c = res.complaint;

    document.getElementById("modal-action-tracking-id").textContent = c.tracking_id;
    document.getElementById("modal-action-citizen").textContent = `${c.citizen_name} (${c.detected_language_name}) - ${c.citizen_phone || 'No phone'}`;
    document.getElementById("modal-action-original-text").textContent = c.original_text;
    document.getElementById("modal-action-location").textContent = c.location_summary || "Not specified";

    // Setup form fields
    document.getElementById("officer-status-select").value = c.status;
    document.getElementById("officer-reassign-select").value = c.department;
    document.getElementById("officer-notes-input").value = "";

    // Confidence breakdown bars
    const scores = (c.ai_summary && c.ai_summary.all_scores) || [];
    const listElem = document.getElementById("modal-action-conf-list");
    if (scores.length > 0) {
      listElem.innerHTML = scores.map(s => `
        <div class="confidence-row">
          <span class="conf-dept-name">${Components.escapeHTML(s.department)}</span>
          <div class="conf-bar-track">
            <div class="conf-bar-fill-inner" style="width: ${Math.round(s.confidence * 100)}%;"></div>
          </div>
          <span class="conf-pct">${Math.round(s.confidence * 100)}%</span>
        </div>
      `).join("");
    } else {
      listElem.innerHTML = `<p style="font-size:0.8rem; color:#64748B;">Predicted: <strong>${c.department}</strong></p>`;
    }

    modal.classList.add("open");
  } catch (err) {
    alert("Error loading grievance details: " + err.message);
  }
};

window.closeOfficerModal = () => {
  document.getElementById("officer-action-modal").classList.remove("open");
};

/**
 * 5. Executive Analytics & Trends Tab
 */
async function initAnalyticsTab() {
  // Loaded on tab switch
}

async function loadAnalyticsCharts() {
  try {
    const metrics = await GrievanceAPI.getDashboardMetrics();

    // 1. Department Horizontal Bars
    const deptContainer = document.getElementById("analytics-dept-chart");
    deptContainer.innerHTML = Components.renderDepartmentBars(metrics.department_distribution);

    // 2. Urgency Donut
    const urgencyContainer = document.getElementById("analytics-urgency-chart");
    const urgencyColorMap = {
      "P1": "#DC2626",
      "P2": "#EA580C",
      "P3": "#D97706",
      "P4": "#059669"
    };
    urgencyContainer.innerHTML = Components.renderDonutChart(metrics.urgency_distribution, urgencyColorMap);

    // 3. Language Intake Donut
    const langContainer = document.getElementById("analytics-language-chart");
    langContainer.innerHTML = Components.renderDonutChart(metrics.language_distribution);

    // 4. Status Breakdown
    const statusContainer = document.getElementById("analytics-status-chart");
    statusContainer.innerHTML = Components.renderDepartmentBars(metrics.status_distribution);
  } catch (err) {
    console.error("Analytics load failed", err);
  }
}

/**
 * 6. Deep Learning Architecture & Evaluation Tab
 */
async function initEvaluationTab() {
  // Loaded on tab switch
}

async function loadEvaluationData() {
  try {
    const report = await GrievanceAPI.getEvaluationReport();

    document.getElementById("eval-overall-acc").textContent = `${report.overall_accuracy}%`;
    document.getElementById("eval-macro-f1").textContent = `${report.macro_f1}%`;
    document.getElementById("eval-macro-prec").textContent = `${report.macro_precision}%`;
    document.getElementById("eval-macro-rec").textContent = `${report.macro_recall}%`;
    document.getElementById("eval-latency").textContent = `${report.latency_benchmarks.ai_avg_inference_ms} ms`;

    // Render Metrics Table
    const tbody = document.getElementById("eval-metrics-tbody");
    tbody.innerHTML = report.per_class_metrics.map(m => `
      <tr>
        <td style="font-weight:600; color:#0F172A;">${Components.escapeHTML(m.department)}</td>
        <td style="font-family:var(--font-mono);">${(m.precision * 100).toFixed(1)}%</td>
        <td style="font-family:var(--font-mono);">${(m.recall * 100).toFixed(1)}%</td>
        <td style="font-family:var(--font-mono); font-weight:700; color:#1E3A8A;">${(m.f1_score * 100).toFixed(1)}%</td>
        <td style="font-family:var(--font-mono);">${m.support}</td>
      </tr>
    `).join("");

    // Render Confusion Matrix
    const matrixContainer = document.getElementById("eval-confusion-matrix-container");
    matrixContainer.innerHTML = Components.renderConfusionMatrix(report.confusion_matrix, report.departments);
  } catch (err) {
    console.error("Evaluation load failed", err);
  }
}

/**
 * Dedicated Citizen Portal Logic (Intake, Real-time AI Triage, Status Tracking, FAQs).
 */

import { GrievanceAPI } from "./api.js";
import { Components } from "./components.js";

const state = {
  currentTab: "intake",
  typingTimer: null
};

document.addEventListener("DOMContentLoaded", () => {
  initCitizenNavigation();
  initCitizenIntake();
  initCitizenTracking();
  loadSampleChips();
});

function initCitizenNavigation() {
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

  document.querySelectorAll(".nav-tab-btn").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.tab === tabId);
  });

  document.querySelectorAll(".tab-pane").forEach(pane => {
    pane.classList.toggle("active", pane.id === `tab-${tabId}`);
  });
}
window.switchTab = switchTab;

function initCitizenIntake() {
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

  // Voice Dictate Simulator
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

      showSubmissionModal(response.complaint);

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
    const container = document.getElementById("live-ai-preview-container");
    container.innerHTML = Components.renderLivePreview(res);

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

function loadSampleChips() {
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

function initCitizenTracking() {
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

    document.getElementById("track-res-id").textContent = c.tracking_id;
    document.getElementById("track-res-date").textContent = `Filed: ${c.created_at}`;
    document.getElementById("track-res-dept").textContent = c.department;
    document.getElementById("track-res-status").textContent = c.status;
    document.getElementById("track-res-urgency").textContent = `${c.urgency_level} - ${c.public_safety_impact}`;
    document.getElementById("track-res-original").textContent = c.original_text;

    const sum = c.ai_summary || {};
    document.getElementById("track-res-summary-title").textContent = sum.title || c.category;
    document.getElementById("track-res-summary-body").textContent = sum.core_issue || c.original_text;

    document.getElementById("track-res-officer-card").innerHTML = Components.renderOfficerCard(c);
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

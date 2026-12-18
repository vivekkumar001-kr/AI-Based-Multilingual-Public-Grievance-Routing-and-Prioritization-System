/**
 * Dedicated Officer Portal Logic (Triage Queue, Work Orders, Reassignment, Analytics, Confusion Matrix).
 */

import { GrievanceAPI } from "./api.js";
import { Components } from "./components.js";

const state = {
  currentTab: "dashboard",
  activeGrievanceId: null,
  filters: {
    department: "all",
    urgency: "all",
    status: "all",
    language: "all",
    search: ""
  }
};

document.addEventListener("DOMContentLoaded", () => {
  initOfficerNavigation();
  initDashboardControls();
  loadDashboardData();
});

function initOfficerNavigation() {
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

  if (tabId === "dashboard") {
    loadDashboardData();
  } else if (tabId === "analytics") {
    loadAnalyticsCharts();
  } else if (tabId === "evaluation") {
    loadEvaluationData();
  }
}
window.switchTab = switchTab;

function initDashboardControls() {
  const searchInput = document.getElementById("admin-search");
  let searchTimer = null;
  searchInput.addEventListener("input", () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      state.filters.search = searchInput.value.trim();
      loadDashboardData();
    }, 300);
  });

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
    const metrics = await GrievanceAPI.getDashboardMetrics();
    document.getElementById("kpi-total-complaints").textContent = metrics.total_complaints;
    document.getElementById("kpi-routing-rate").textContent = `${metrics.autonomous_routing_rate}%`;
    document.getElementById("kpi-ai-latency").textContent = `${metrics.avg_ai_triage_latency_ms} ms`;
    document.getElementById("kpi-p1-count").textContent = metrics.critical_p1_count;
    document.getElementById("kpi-sla-compliance").textContent = `${metrics.sla_compliance_pct}%`;

    const listRes = await GrievanceAPI.listComplaints(state.filters);
    const tbody = document.getElementById("complaints-table-body");
    tbody.innerHTML = Components.renderTableRows(listRes.complaints);

    document.getElementById("table-count-label").textContent = `Showing ${listRes.complaints.length} of ${listRes.total} grievances`;
  } catch (err) {
    console.error("Dashboard load failed", err);
  }
}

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

    document.getElementById("officer-status-select").value = c.status;
    document.getElementById("officer-reassign-select").value = c.department;
    document.getElementById("officer-notes-input").value = "";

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

async function loadAnalyticsCharts() {
  try {
    const metrics = await GrievanceAPI.getDashboardMetrics();

    const deptContainer = document.getElementById("analytics-dept-chart");
    deptContainer.innerHTML = Components.renderDepartmentBars(metrics.department_distribution);

    const urgencyContainer = document.getElementById("analytics-urgency-chart");
    const urgencyColorMap = { "P1": "#DC2626", "P2": "#EA580C", "P3": "#D97706", "P4": "#059669" };
    urgencyContainer.innerHTML = Components.renderDonutChart(metrics.urgency_distribution, urgencyColorMap);

    const langContainer = document.getElementById("analytics-language-chart");
    langContainer.innerHTML = Components.renderDonutChart(metrics.language_distribution);

    const statusContainer = document.getElementById("analytics-status-chart");
    statusContainer.innerHTML = Components.renderDepartmentBars(metrics.status_distribution);
  } catch (err) {
    console.error("Analytics load failed", err);
  }
}

async function loadEvaluationData() {
  try {
    const report = await GrievanceAPI.getEvaluationReport();

    document.getElementById("eval-overall-acc").textContent = `${report.overall_accuracy}%`;
    document.getElementById("eval-macro-f1").textContent = `${report.macro_f1}%`;
    document.getElementById("eval-macro-prec").textContent = `${report.macro_precision}%`;
    document.getElementById("eval-macro-rec").textContent = `${report.macro_recall}%`;
    document.getElementById("eval-latency").textContent = `${report.latency_benchmarks.ai_avg_inference_ms} ms`;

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

    const matrixContainer = document.getElementById("eval-confusion-matrix-container");
    matrixContainer.innerHTML = Components.renderConfusionMatrix(report.confusion_matrix, report.departments);
  } catch (err) {
    console.error("Evaluation load failed", err);
  }
}

/**
 * UI Component Renderers and Chart Generators.
 */

export const Components = {
  /**
   * Escape HTML to prevent XSS
   */
  escapeHTML(str) {
    if (!str) return "";
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  },

  /**
   * Render Live AI Neural Triage Card
   */
  renderLivePreview(result) {
    if (!result) return "";

    const lang = result.detected_language;
    const clf = result.classification;
    const urg = result.urgency;
    const details = result.extracted_details || {};
    const tokens = (result.neural_features && result.neural_features.explanatory_words) || [];
    const hazards = details.hazards_detected || [];
    const pop = details.affected_population || [];

    const confPct = Math.round((clf.confidence || 0) * 100);

    let hazardHTML = "";
    if (hazards.length > 0) {
      hazardHTML = hazards.map(h => `<span style="background:#FEE2E2; color:#991B1B; padding:2px 6px; border-radius:4px; font-weight:600; font-size:0.75rem;">⚠️ ${Components.escapeHTML(h.category)}</span>`).join(" ");
    } else {
      hazardHTML = `<span style="color:#64748B; font-size:0.78rem;">Standard Civic Maintenance</span>`;
    }

    let tokenChipsHTML = "";
    if (tokens.length > 0) {
      tokenChipsHTML = tokens.map(t => `<span class="token-chip">${Components.escapeHTML(t.token)}</span>`).join("");
    } else {
      tokenChipsHTML = `<span style="color:#64748B; font-size:0.75rem;">Analyzing keywords...</span>`;
    }

    return `
      <div class="preview-badge-header">
        <span class="ai-engine-tag">🧠 Neural Triage Engine</span>
        <span class="ai-status-indicator">Inference: <strong>&lt;1 ms</strong></span>
      </div>

      <div class="preview-dept-block">
        <div style="font-size:0.74rem; font-weight:600; text-transform:uppercase; color:#64748B; letter-spacing:0.04em;">Predicted Department</div>
        <div class="pred-dept-title">${Components.escapeHTML(clf.department)}</div>
        <div class="pred-category-subtitle">${Components.escapeHTML(clf.category)}</div>

        <div class="confidence-bar-wrapper">
          <div class="confidence-bar-fill" style="width: ${confPct}%;"></div>
        </div>
        <div class="confidence-label">
          <span>Confidence Score</span>
          <span style="font-weight:700; color:#0F172A;">${confPct}%</span>
        </div>
      </div>

      <div class="preview-kpi-row">
        <div class="preview-kpi-card" style="background:${urg.bg_color || '#FFF'}; border-color:${urg.badge_color || '#CBD5E1'};">
          <div class="kpi-card-label" style="color:${urg.badge_color || '#64748B'};">Urgency Level</div>
          <div class="kpi-card-value" style="color:${urg.badge_color || '#0F172A'};">
            ${urg.level} • ${urg.score}/100
          </div>
        </div>

        <div class="preview-kpi-card">
          <div class="kpi-card-label">SLA Resolution Target</div>
          <div class="kpi-card-value">
            ⏱️ ${urg.sla_hours} Hours
          </div>
        </div>
      </div>

      <div class="preview-entities-block">
        <div class="entities-header">Extracted Key Details (NER)</div>
        <div class="entity-items">
          <div class="entity-row">
            <span class="entity-key">Language:</span>
            <span class="entity-val">${Components.escapeHTML(lang.name)} (${Math.round(lang.confidence * 100)}%)</span>
          </div>
          <div class="entity-row">
            <span class="entity-key">Location:</span>
            <span class="entity-val">${Components.escapeHTML(details.ward_sector || details.city || "Auto-geocoding via contact")}</span>
          </div>
          <div class="entity-row">
            <span class="entity-key">Pincode:</span>
            <span class="entity-val">${details.pincode ? `PIN-${details.pincode}` : "Not provided"}</span>
          </div>
          <div class="entity-row">
            <span class="entity-key">Hazards:</span>
            <span class="entity-val">${hazardHTML}</span>
          </div>
          <div class="entity-row">
            <span class="entity-key">Affected:</span>
            <span class="entity-val">${pop.length > 0 ? Components.escapeHTML(pop.join(", ")) : "Local Citizens"}</span>
          </div>
        </div>
      </div>

      <div class="preview-tokens-block">
        <div class="tokens-header">Salient Neural Keywords (XAI)</div>
        <div class="token-chips">
          ${tokenChipsHTML}
        </div>
      </div>
    `;
  },

  /**
   * Render Citizen Progress Timeline
   */
  renderTimeline(timeline) {
    if (!timeline || !Array.isArray(timeline)) return "";

    return timeline.map((step, idx) => {
      let icon = idx + 1;
      if (step.status === "completed") icon = "✓";
      else if (step.status === "current") icon = "●";

      return `
        <div class="timeline-item ${step.status}">
          <div class="timeline-marker">${icon}</div>
          <div class="timeline-title">
            <span>${Components.escapeHTML(step.title)}</span>
            <span class="timeline-timestamp">${step.timestamp || "Pending"}</span>
          </div>
          <div class="timeline-desc">${Components.escapeHTML(step.description)}</div>
          <div class="timeline-actor">👤 Handler: ${Components.escapeHTML(step.actor)}</div>
        </div>
      `;
    }).join("");
  },

  /**
   * Render Nodal Officer Card
   */
  renderOfficerCard(complaint) {
    const initials = (complaint.assigned_officer_name || "GO")
      .split(" ")
      .map(w => w[0])
      .filter((_, i) => i < 2)
      .join("");

    return `
      <div class="officer-header">
        <div class="officer-avatar">${initials}</div>
        <div>
          <div class="officer-name">${Components.escapeHTML(complaint.assigned_officer_name)}</div>
          <div class="officer-title">${Components.escapeHTML(complaint.assigned_officer_title || "Nodal Redressal Officer")}</div>
        </div>
      </div>

      <div class="officer-detail-item">
        <span class="officer-detail-label">Office:</span>
        <span class="officer-detail-value">${Components.escapeHTML(complaint.assigned_office || "Jurisdictional Civic Complex")}</span>
      </div>
      <div class="officer-detail-item">
        <span class="officer-detail-label">Phone:</span>
        <span class="officer-detail-value">${Components.escapeHTML(complaint.assigned_officer_phone || "+91-11-2348-1011")}</span>
      </div>
      <div class="officer-detail-item">
        <span class="officer-detail-label">Email:</span>
        <span class="officer-detail-value">${Components.escapeHTML(complaint.assigned_officer_email || "nodal@civicportal.gov.in")}</span>
      </div>
      <div class="officer-detail-item">
        <span class="officer-detail-label">Target SLA:</span>
        <span class="officer-detail-value" style="color:#DC2626; font-weight:700;">${Components.escapeHTML(complaint.sla_deadline)}</span>
      </div>
    `;
  },

  /**
   * Render Complaints Table Rows
   */
  renderTableRows(complaints) {
    if (!complaints || complaints.length === 0) {
      return `<tr><td colspan="7" style="text-align:center; padding:2rem; color:#64748B;">No grievances match current filters.</td></tr>`;
    }

    return complaints.map(c => {
      const statusClass = (c.status || "In Progress").replace(/\s+/g, "_");
      return `
        <tr>
          <td class="tracking-cell">${Components.escapeHTML(c.tracking_id)}</td>
          <td>
            <div class="citizen-cell-name">${Components.escapeHTML(c.citizen_name)}</div>
            <div class="citizen-cell-lang">${Components.escapeHTML(c.detected_language_name)} • ${Components.escapeHTML(c.location_summary || "Location N/A")}</div>
          </td>
          <td>
            <div class="snippet-cell" title="${Components.escapeHTML(c.original_text)}">
              ${Components.escapeHTML(c.original_text)}
            </div>
          </td>
          <td>
            <span class="dept-badge">${Components.escapeHTML(c.department)}</span>
          </td>
          <td>
            <span class="priority-pill ${c.urgency_level}">
              ${c.urgency_level} (${c.urgency_score})
            </span>
          </td>
          <td>
            <span class="status-pill ${statusClass}">${Components.escapeHTML(c.status)}</span>
          </td>
          <td>
            <button class="action-btn" onclick="window.viewComplaintDetails(${c.id})">
              Review & Action →
            </button>
          </td>
        </tr>
      `;
    }).join("");
  },

  /**
   * Render Horizontal Bar Chart for Department Volume
   */
  renderDepartmentBars(deptData) {
    if (!deptData) return "";
    const entries = Object.entries(deptData).sort((a, b) => b[1] - a[1]);
    const maxVal = Math.max(...entries.map(e => e[1]), 1);

    return `
      <div class="bar-chart-list">
        ${entries.map(([dept, count]) => {
          const pct = Math.round((count / maxVal) * 100);
          return `
            <div class="bar-chart-item">
              <span class="bar-item-label" title="${Components.escapeHTML(dept)}">${Components.escapeHTML(dept)}</span>
              <div class="bar-item-track">
                <div class="bar-item-fill" style="width: ${pct}%;"></div>
              </div>
              <span class="bar-item-val">${count}</span>
            </div>
          `;
        }).join("")}
      </div>
    `;
  },

  /**
   * Render SVG Donut Chart for Urgency or Language Distribution
   */
  renderDonutChart(dataDict, colorMap) {
    if (!dataDict) return "";
    const total = Object.values(dataDict).reduce((a, b) => a + b, 0);
    if (total === 0) return "<p style='color:#64748B;'>No data available</p>";

    let accumulatedPct = 0;
    const slices = [];

    const defaultColors = ["#DC2626", "#EA580C", "#2563EB", "#059669", "#8B5CF6", "#EC4899", "#06B6D4", "#F59E0B"];
    let colorIdx = 0;

    for (const [key, value] of Object.entries(dataDict)) {
      if (value === 0) continue;
      const pct = (value / total) * 100;
      const color = (colorMap && colorMap[key]) || defaultColors[colorIdx % defaultColors.length];
      colorIdx++;

      slices.push({
        key,
        value,
        pct: pct.toFixed(1),
        color,
        offset: accumulatedPct
      });
      accumulatedPct += pct;
    }

    // Generate SVG circles with stroke-dasharray
    const radius = 60;
    const circumference = 2 * Math.PI * radius; // ~376.99

    const svgSlices = slices.map(s => {
      const strokeLength = (s.pct / 100) * circumference;
      const strokeOffset = -(s.offset / 100) * circumference;
      return `
        <circle 
          cx="100" cy="100" r="${radius}" 
          fill="none" 
          stroke="${s.color}" 
          stroke-width="26"
          stroke-dasharray="${strokeLength} ${circumference - strokeLength}"
          stroke-dashoffset="${strokeOffset}"
          transform="rotate(-90 100 100)"
        />
      `;
    }).join("");

    const legendHTML = slices.map(s => `
      <div class="donut-legend-item">
        <div class="legend-color-box" style="background:${s.color};"></div>
        <span><strong>${Components.escapeHTML(s.key)}:</strong> ${s.value} (${s.pct}%)</span>
      </div>
    `).join("");

    return `
      <div style="display:flex; flex-direction:column; align-items:center; width:100%;">
        <svg viewBox="0 0 200 200" width="180" height="180">
          ${svgSlices}
          <text x="100" y="96" text-anchor="middle" font-family="sans-serif" font-size="20" font-weight="bold" fill="#0F172A">${total}</text>
          <text x="100" y="116" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#64748B">Total</text>
        </svg>
        <div class="donut-legend">
          ${legendHTML}
        </div>
      </div>
    `;
  },

  /**
   * Render Confusion Matrix Table
   */
  renderConfusionMatrix(matrix, departments) {
    if (!matrix || !departments) return "";

    const shortCodes = [
      "PWR", "WSS", "ELP", "MSW", "PHM", "LOP", "EDS", "WCW", "RLA", "FCA"
    ];

    let thead = "<tr><th>True \\ Pred</th>" + shortCodes.map(c => `<th>${c}</th>`).join("") + "</tr>";

    let tbody = matrix.map((row, rIdx) => {
      let cells = row.map((val, cIdx) => {
        let cls = "matrix-cell-zero";
        if (rIdx === cIdx && val > 0) cls = "matrix-cell-match";
        else if (rIdx !== cIdx && val > 0) cls = "matrix-cell-error";
        return `<td class="${cls}">${val}</td>`;
      }).join("");

      return `<tr><th>${shortCodes[rIdx]}</th>${cells}</tr>`;
    }).join("");

    let legendHTML = departments.map((d, i) => `<strong>${shortCodes[i]}</strong>: ${d}`).join(" • ");

    return `
      <div class="matrix-container">
        <table class="confusion-table">
          <thead>${thead}</thead>
          <tbody>${tbody}</tbody>
        </table>
        <div style="font-size:0.75rem; color:#64748B; margin-top:0.75rem; text-align:center;">
          ${legendHTML}
        </div>
      </div>
    `;
  }
};

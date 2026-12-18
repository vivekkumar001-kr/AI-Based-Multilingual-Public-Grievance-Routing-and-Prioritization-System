/**
 * API Client for Multilingual Grievance Redressal System.
 */

const API_BASE = window.location.origin;

export const GrievanceAPI = {
  /**
   * Health Check
   */
  async getHealth() {
    const res = await fetch(`${API_BASE}/api/health`);
    return await res.json();
  },

  /**
   * Real-time live AI analysis as user types
   */
  async analyzeComplaint(text) {
    const res = await fetch(`${API_BASE}/api/complaints/analyze`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: jsonStringify({ text })
    });
    if (!res.ok) throw new Error("Analysis failed");
    return await res.json();
  },

  /**
   * Submit citizen grievance
   */
  async submitComplaint(data) {
    const res = await fetch(`${API_BASE}/api/complaints/submit`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: jsonStringify(data)
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || "Submission failed");
    }
    return await res.json();
  },

  /**
   * Track complaint by Tracking ID
   */
  async trackComplaint(trackingId) {
    const res = await fetch(`${API_BASE}/api/complaints/track/${encodeURIComponent(trackingId.trim())}`);
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || "Grievance not found");
    }
    return await res.json();
  },

  /**
   * List grievances for admin queue with filters
   */
  async listComplaints(filters = {}) {
    const params = new URLSearchParams();
    if (filters.department && filters.department !== "all") params.append("department", filters.department);
    if (filters.urgency && filters.urgency !== "all") params.append("urgency", filters.urgency);
    if (filters.status && filters.status !== "all") params.append("status", filters.status);
    if (filters.language && filters.language !== "all") params.append("language", filters.language);
    if (filters.search) params.append("search", filters.search);
    if (filters.limit) params.append("limit", filters.limit);
    if (filters.offset) params.append("offset", filters.offset);

    const res = await fetch(`${API_BASE}/api/complaints?${params.toString()}`);
    if (!res.ok) throw new Error("Failed to load grievances");
    return await res.json();
  },

  /**
   * Get single complaint by ID
   */
  async getComplaint(id) {
    const res = await fetch(`${API_BASE}/api/complaints/${id}`);
    if (!res.ok) throw new Error("Failed to load grievance details");
    return await res.json();
  },

  /**
   * Officer update status / department / notes
   */
  async updateStatus(id, updateData) {
    const res = await fetch(`${API_BASE}/api/complaints/${id}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: jsonStringify(updateData)
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || "Update failed");
    }
    return await res.json();
  },

  /**
   * Get executive dashboard metrics
   */
  async getDashboardMetrics() {
    const res = await fetch(`${API_BASE}/api/analytics/metrics`);
    if (!res.ok) throw new Error("Failed to fetch analytics");
    return await res.json();
  },

  /**
   * Get model evaluation report
   */
  async getEvaluationReport() {
    const res = await fetch(`${API_BASE}/api/evaluation/report`);
    if (!res.ok) throw new Error("Failed to fetch evaluation report");
    return await res.json();
  },

  /**
   * Get sample preloaded grievances
   */
  async getSampleGrievances() {
    const res = await fetch(`${API_BASE}/api/sample-grievances`);
    if (!res.ok) throw new Error("Failed to fetch samples");
    return await res.json();
  }
};

function jsonStringify(obj) {
  return JSON.stringify(obj);
}

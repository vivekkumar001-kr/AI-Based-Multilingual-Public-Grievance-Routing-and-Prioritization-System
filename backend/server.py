"""Multi-threaded RESTful API Server & Static Web Gateway for Grievance Redressal System.

Provides endpoints for:
- Citizen grievance intake & AI live analysis
- Citizen tracking portal lookup
- Administrative triage queue & status updates
- Executive analytics KPIs & resolution metrics
- Deep learning neural model evaluation & confusion matrix
- Static file serving for the clean white-themed UI
"""

import os
import sys
import json
import mimetypes
import urllib.parse
from http.server import HTTPServer, BaseHTTPRequestHandler
from socketserver import ThreadingMixIn
from pathlib import Path
from typing import Dict, Any

from backend.config import BASE_DIR, DATA_DIR, DEPARTMENTS, URGENCY_LEVELS, SUPPORTED_LANGUAGES
from backend.nlp_engine import nlp_engine
from backend.database import db
from backend.router import router

FRONTEND_DIR = BASE_DIR / "frontend"


class ThreadingHTTPServer(ThreadingMixIn, HTTPServer):
    daemon_threads = True


class GrievanceAPIHandler(BaseHTTPRequestHandler):
    """Custom HTTP Handler with REST API and static file serving."""

    def _set_headers(self, status: int = 200, content_type: str = "application/json"):
        self.send_response(status)
        self.send_header("Content-Type", content_type)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, PATCH, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type, Authorization")
        self.send_header("Cache-Control", "no-cache, no-store, must-revalidate")
        self.end_headers()

    def do_OPTIONS(self):
        """Handle CORS pre-flight requests."""
        self._set_headers(204, "text/plain")

    def _read_json_body(self) -> Dict[str, Any]:
        """Read and parse request JSON body."""
        try:
            content_length = int(self.headers.get("Content-Length", 0))
            if content_length == 0:
                return {}
            raw_body = self.rfile.read(content_length).decode("utf-8")
            return json.loads(raw_body)
        except Exception as e:
            return {}

    def _send_json(self, data: Any, status: int = 200):
        self._set_headers(status, "application/json; charset=utf-8")
        self.wfile.write(json.dumps(data, ensure_ascii=False).encode("utf-8"))

    def _send_error(self, message: str, status: int = 400):
        self._send_json({"error": message, "status": status}, status=status)

    def do_GET(self):
        """Handle GET requests for APIs and static web assets."""
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path
        query_params = urllib.parse.parse_qs(parsed.query)

        # 1. API: Health Check
        if path == "/api/health":
            self._send_json({
                "status": "healthy",
                "service": "AI-Based Multilingual Public Grievance Routing System",
                "project_id": "CSEAIML2026-P16",
                "nlp_model": "Deep Learning Multi-Task Neural Network with Self-Attention",
                "languages_supported": len(SUPPORTED_LANGUAGES),
                "departments_target": len(DEPARTMENTS)
            })
            return

        # 2. API: Sample Grievances for Quick Demo Testing
        if path == "/api/sample-grievances":
            from backend.seed_data import SEED_COMPLAINTS
            samples = [
                {
                    "id": idx + 1,
                    "title": f"{c.get('name')} ({c.get('text')[:30]}...)",
                    "text": c["text"],
                    "name": c["name"],
                    "phone": c.get("phone", ""),
                    "email": c.get("email", ""),
                    "label": f"Sample #{idx+1}"
                }
                for idx, c in enumerate(SEED_COMPLAINTS[:12])
            ]
            self._send_json({"samples": samples})
            return

        # 3. API: Tracking Grievance by Tracking ID
        if path.startswith("/api/complaints/track/"):
            tracking_id = path.replace("/api/complaints/track/", "").strip()
            complaint = db.get_complaint_by_tracking_id(tracking_id)
            if complaint:
                self._send_json({"complaint": complaint})
            else:
                self._send_error(f"Grievance with Tracking ID '{tracking_id}' not found.", status=404)
            return

        # 4. API: Single Complaint by ID
        if path.startswith("/api/complaints/") and not path.startswith("/api/complaints/track/"):
            sub_id = path.replace("/api/complaints/", "").strip()
            if sub_id.isdigit():
                complaint = db.get_complaint_by_id(int(sub_id))
                if complaint:
                    self._send_json({"complaint": complaint})
                else:
                    self._send_error("Grievance not found.", status=404)
                return

        # 5. API: List Complaints with Filters
        if path == "/api/complaints":
            dept = query_params.get("department", [None])[0]
            urgency = query_params.get("urgency", [None])[0]
            status_f = query_params.get("status", [None])[0]
            lang = query_params.get("language", [None])[0]
            search_q = query_params.get("search", [None])[0]
            limit = int(query_params.get("limit", [100])[0])
            offset = int(query_params.get("offset", [0])[0])

            result = db.list_complaints(
                department=dept,
                urgency=urgency,
                status=status_f,
                language=lang,
                search_query=search_q,
                limit=limit,
                offset=offset
            )
            self._send_json(result)
            return

        # 6. API: Dashboard Metrics & KPIs
        if path == "/api/analytics/metrics":
            metrics = db.get_dashboard_metrics()
            self._send_json(metrics)
            return

        # 7. API: Evaluation Report
        if path == "/api/evaluation/report":
            eval_file = DATA_DIR / "evaluation_report.json"
            if eval_file.exists():
                try:
                    with open(eval_file, "r", encoding="utf-8") as f:
                        data = json.load(f)
                    self._send_json(data)
                    return
                except Exception:
                    pass
            # Generate if not exists
            from backend.evaluate_model import evaluate_system
            report = evaluate_system()
            self._send_json(report)
            return

        # 8. Static Web App Serving
        self._serve_static(path)

    def do_POST(self):
        """Handle POST requests for grievance submission & live neural analysis."""
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path
        body = self._read_json_body()

        # 1. API: Live Real-Time Neural Analysis Preview (as citizen types)
        if path == "/api/complaints/analyze":
            text = body.get("text", "").strip()
            if not text:
                self._send_error("Complaint text is required for analysis.")
                return

            try:
                result = nlp_engine.process_complaint(text)
                self._send_json(result)
            except Exception as e:
                self._send_error(f"Analysis error: {str(e)}", status=500)
            return

        # 2. API: Ingest and Submit Grievance
        if path == "/api/complaints/submit":
            text = body.get("text", "").strip()
            citizen_name = body.get("citizen_name", "").strip()
            citizen_phone = body.get("citizen_phone", "").strip()
            citizen_email = body.get("citizen_email", "").strip()

            if not text:
                self._send_error("Grievance description cannot be empty.")
                return

            if not citizen_name:
                citizen_name = "Concerned Citizen"

            try:
                # Run complete Neural NLP triage pipeline
                nlp_res = nlp_engine.process_complaint(text)
                
                # Persist to database & trigger automated routing
                complaint = db.create_complaint(
                    citizen_name=citizen_name,
                    original_text=text,
                    nlp_result=nlp_res,
                    citizen_phone=citizen_phone,
                    citizen_email=citizen_email,
                    custom_status="In Progress"
                )

                self._send_json({
                    "success": True,
                    "message": "Grievance triaged and successfully registered.",
                    "tracking_id": complaint["tracking_id"],
                    "complaint": complaint
                }, status=201)
            except Exception as e:
                self._send_error(f"Submission failed: {str(e)}", status=500)
            return

        self._send_error("Endpoint not found", status=404)

    def do_PATCH(self):
        """Handle PATCH requests for updating grievance status & officer notes."""
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path
        body = self._read_json_body()

        if path.startswith("/api/complaints/") and path.endswith("/status"):
            parts = path.split("/")
            # Path: /api/complaints/{id}/status
            if len(parts) >= 4 and parts[3].isdigit():
                complaint_id = int(parts[3])
                new_status = body.get("status")
                notes = body.get("notes")
                reassigned_dept = body.get("reassigned_department")
                actor = body.get("actor", "Redressal Officer")

                if not new_status:
                    self._send_error("Missing required field 'status'.")
                    return

                updated = db.update_complaint_status(
                    complaint_id=complaint_id,
                    status=new_status,
                    officer_notes=notes,
                    reassigned_department=reassigned_dept,
                    actor=actor
                )

                if updated:
                    self._send_json({"success": True, "complaint": updated})
                else:
                    self._send_error("Grievance not found for update.", status=404)
                return

        self._send_error("Endpoint not found", status=404)

    def _serve_static(self, req_path: str):
        """Serve static files from frontend directory with dedicated Citizen and Officer routing."""
        # Clean query string and path
        req_path = req_path.split("?")[0].rstrip("/")

        if req_path in ["", "/", "/citizen", "/index.html", "/citizen.html"]:
            file_path = FRONTEND_DIR / "citizen.html"
            if not file_path.exists():
                file_path = FRONTEND_DIR / "index.html"
        elif req_path in ["/officer", "/admin", "/officer.html"]:
            file_path = FRONTEND_DIR / "officer.html"
        else:
            rel_path = req_path.lstrip("/")
            file_path = FRONTEND_DIR / rel_path

        if not file_path.exists() or file_path.is_dir():
            file_path = FRONTEND_DIR / "citizen.html"

        content_type, _ = mimetypes.guess_type(str(file_path))
        if not content_type:
            content_type = "text/plain"

        try:
            with open(file_path, "rb") as f:
                content = f.read()

            self._set_headers(200, content_type)
            self.wfile.write(content)
        except Exception as e:
            self._send_error(f"Static file error: {str(e)}", status=500)


def run_server(port: int = 8000, host: str = "0.0.0.0"):
    FRONTEND_DIR.mkdir(parents=True, exist_ok=True)
    server_address = (host, port)
    httpd = ThreadingHTTPServer(server_address, GrievanceAPIHandler)
    print("=" * 65)
    print(f"🌐 Multilingual Grievance Redressal System API running at:")
    print(f"👉 http://localhost:{port}")
    print("=" * 65)
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\nShutting down server...")
        httpd.shutdown()


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
    run_server(port=port)

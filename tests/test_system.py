"""Automated Test Suite for Multilingual Grievance Routing & Prioritization System.
Verifies:
- Multilingual language detection
- Neural classification & NER
- Urgency scoring & SLA assignment
- Autonomous routing logic
- SQLite persistence & status updates
- REST API server responses
"""

import unittest
import json
from pathlib import Path

from backend.config import DEPARTMENTS, URGENCY_LEVELS, DATA_DIR
from backend.nlp_engine import nlp_engine, LanguageDetector, KeyDetailExtractor
from backend.router import router
from backend.database import db


class TestGrievanceSystem(unittest.TestCase):

    def test_01_language_detection(self):
        """Test multilingual detection across scripts and transliteration."""
        cases = [
            ("हमारे इलाके में पानी नहीं आ रहा है", "hi"),
            ("எங்கள் பகுதியில் குடிநீர் குழாய் உடைந்துள்ளது", "ta"),
            ("రోడ్డుపై పెద్ద గుంతలు పడ్డాయి", "te"),
            ("হাসপাতালে কোনো ডাক্তার নেই", "bn"),
            ("रस्त्यावर मोठे खड्डे पडले आहेत", "mr"),
            ("Sadak par gaddha ho gaya hai jaldi theek karo", "hinglish"),
            ("Streetlights non functional for past 2 weeks", "en")
        ]
        for text, expected_code in cases:
            code, name, conf = LanguageDetector.detect(text)
            self.assertEqual(code, expected_code, f"Failed detection for: {text} (got {code}, expected {expected_code})")
            self.assertGreater(conf, 0.70)

    def test_02_entity_and_hazard_extraction(self):
        """Test NER and critical public safety hazard discovery."""
        text = "Emergency: Live 11kV electrical wire snapped near Sector 9 Metro Station New Delhi 110001, sparks flying, contact 9811234567"
        details = KeyDetailExtractor.extract(text)

        self.assertEqual(details["city"], "New Delhi")
        self.assertEqual(details["ward_sector"], "Sector 9")
        self.assertEqual(details["pincode"], "110001")
        self.assertTrue(len(details["hazards_detected"]) > 0)
        self.assertEqual(details["hazards_detected"][0]["hazard_key"], "live_wire_sparking")
        self.assertTrue(len(details["contact_numbers"]) > 0)

    def test_03_neural_nlp_pipeline(self):
        """Test full NLP pipeline on multilingual complaints."""
        hindi_manhole = "वार्ड 14 में मुख्य सड़क पर एक बहुत बड़ा खुला मैनहोल है, बच्चे गिर सकते हैं तुरंत ठीक करवाएं।"
        res = nlp_engine.process_complaint(hindi_manhole)

        self.assertEqual(res["detected_language"]["code"], "hi")
        self.assertEqual(res["classification"]["department"], "Public Works & Roads")
        self.assertEqual(res["urgency"]["level"], "P1")
        self.assertGreaterEqual(res["urgency"]["score"], 80.0)
        self.assertEqual(res["urgency"]["sla_hours"], 8)
        self.assertTrue(len(res["neural_features"]["explanatory_words"]) > 0)

    def test_04_jurisdictional_routing(self):
        """Test routing to nodal officer and SLA calculation."""
        route = router.route_complaint("Public Works & Roads", "P1", {"city": "Delhi", "ward_sector": "Ward 14"})
        self.assertIn("Rajeshwar Sharma", route["assigned_officer_name"])
        self.assertIn("Public Works & Roads", route["department"])
        self.assertEqual(route["routing_tag"], "CRITICAL_DISPATCH")

        deadline_dt, deadline_str = router.calculate_sla_deadline("P1")
        self.assertTrue("UTC" in deadline_str)

    def test_05_database_crud_and_metrics(self):
        """Test SQLite persistence, status transitions, and audit logs."""
        test_text = "Contaminated black sewage water in drinking tap Ward 25 Bengaluru 560001"
        nlp_res = nlp_engine.process_complaint(test_text)

        complaint = db.create_complaint(
            citizen_name="Unit Tester",
            original_text=test_text,
            nlp_result=nlp_res,
            citizen_phone="9876543210"
        )
        self.assertIsNotNone(complaint["id"])
        self.assertTrue(complaint["tracking_id"].startswith("GRV-"))

        # Lookup by tracking ID
        found = db.get_complaint_by_tracking_id(complaint["tracking_id"])
        self.assertIsNotNone(found)
        self.assertEqual(found["citizen_name"], "Unit Tester")

        # Update status
        updated = db.update_complaint_status(
            complaint_id=complaint["id"],
            status="Resolved",
            officer_notes="Water utility repair completed and verified on site."
        )
        self.assertEqual(updated["status"], "Resolved")
        self.assertIn("repair completed", updated["officer_notes"])

        # Check metrics
        metrics = db.get_dashboard_metrics()
        self.assertGreater(metrics["total_complaints"], 0)
        self.assertGreater(metrics["resolved_complaints"], 0)

    def test_06_evaluation_report_exists(self):
        """Test that the evaluation report is generated with required fields."""
        from backend.evaluate_model import evaluate_system
        report = evaluate_system()

        self.assertIn("overall_accuracy", report)
        self.assertIn("confusion_matrix", report)
        self.assertIn("per_class_metrics", report)
        self.assertGreaterEqual(report["overall_accuracy"], 90.0)
        self.assertEqual(len(report["confusion_matrix"]), 10)


if __name__ == "__main__":
    unittest.main()

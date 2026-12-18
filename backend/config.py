"""Configuration constants and taxonomy for the Multilingual Grievance Routing System."""

import os
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = BASE_DIR / "data"
DATA_DIR.mkdir(exist_ok=True)
DB_PATH = DATA_DIR / "grievances.db"

# Supported Departments (10 Target Classes)
DEPARTMENTS = [
    "Public Works & Roads",
    "Water Supply & Sewerage",
    "Electricity & Power",
    "Municipal Sanitation & Waste",
    "Public Health & Medical Services",
    "Law & Order / Police",
    "Education & Schools",
    "Women & Child Welfare",
    "Revenue & Land Administration",
    "Food & Consumer Affairs"
]

DEPARTMENT_CODES = {
    "Public Works & Roads": "PWR",
    "Water Supply & Sewerage": "WSS",
    "Electricity & Power": "ELP",
    "Municipal Sanitation & Waste": "MSW",
    "Public Health & Medical Services": "PHM",
    "Law & Order / Police": "LOP",
    "Education & Schools": "EDS",
    "Women & Child Welfare": "WCW",
    "Revenue & Land Administration": "RLA",
    "Food & Consumer Affairs": "FCA"
}

# Detailed Categories per Department
DEPARTMENT_CATEGORIES = {
    "Public Works & Roads": [
        "Pothole / Road Cave-in",
        "Bridge Structural Damage",
        "Traffic Signal Malfunction",
        "Missing Manhole Cover on Roadway",
        "Street Signboard Damaged",
        "Waterlogging on Highway"
    ],
    "Water Supply & Sewerage": [
        "Contaminated / Foul Tap Water",
        "Main Pipeline Burst / Gushing Water",
        "No Water Supply for >48 Hours",
        "Overflowing Sewage in Residential Area",
        "Low Water Pressure",
        "Illegal Sewage Connection"
    ],
    "Electricity & Power": [
        "Live High-Tension Wire Hanging / Sparking",
        "Transformer Blast / Burnout",
        "Frequent Unscheduled Power Cuts",
        "Damaged Electric Pole Leaning",
        "Faulty Electricity Meter / Bill Dispute",
        "Streetlight Defect / Dark Alley"
    ],
    "Municipal Sanitation & Waste": [
        "Unattended Garbage Dump / Stench",
        "Dead Animal Removal Needed",
        "Biomedical Waste Dumped Openly",
        "Mosquito Breeding Site / Stagnant Drain",
        "Public Toilet Blocked / Non-functional",
        "Construction Debris Blocking Pathway"
    ],
    "Public Health & Medical Services": [
        "Hospital Emergency Negligence / Doctor Absent",
        "Dengue / Cholera Outbreak in Locality",
        "Ambulance Delay / Non-availability",
        "Expired Medicines at Dispensary",
        "Shortage of Anti-Rabies / Snake Venom Serum",
        "Food Contamination at School Canteen"
    ],
    "Law & Order / Police": [
        "Active Harassment / Eve-Teasing Zone",
        "Brawl / Public Alcohol Consumption Disturbance",
        "Theft / Burglary in Neighborhood",
        "Extortion / Illegal Parking Mafia",
        "Noise Pollution Beyond Permissible Hours",
        "Reckless Stunt Driving / Hit & Run"
    ],
    "Education & Schools": [
        "Dilapidated School Building / Ceiling Collapse Risk",
        "Mid-Day Meal Poor Quality / Food Poisoning Risk",
        "Teacher Absenteeism / Lack of Subject Faculty",
        "No Drinking Water / Functional Toilets in School",
        "Excessive Illegal Capitation Fees Demanded",
        "Bullying / Child Safety Hazard in School"
    ],
    "Women & Child Welfare": [
        "Child Labor at Construction / Commercial Site",
        "Domestic Violence Crisis / Rescue Required",
        "Dark / Unsafe Transit Route for Female Commuters",
        "Anganwadi Center Closed / Rations Diverted",
        "Missing Child Alert",
        "Lactation / Maternity Care Facility Denied"
    ],
    "Revenue & Land Administration": [
        "Illegal Encroachment of Public Park / Lake",
        "Bribery Demanded for Land Mutation / Registry",
        "Fraudulent Land Records Alteration",
        "Delayed Compensation for Acquisition",
        "Property Tax Assessment Discrepancy",
        "Unapproved Commercial Construction"
    ],
    "Food & Consumer Affairs": [
        "Ration Shop Overcharging / Diverting PDS Grain",
        "Adulterated Cooking Oil / Milk Distribution",
        "Hoarding / Artificial Price Inflation",
        "Weight & Measurement Tampering at Markets",
        "Spurious Packaged Drinking Water",
        "Defective Commercial Product / Warranty Refusal"
    ]
}

# Urgency Levels and SLA Definitions
URGENCY_LEVELS = {
    "P1": {
        "label": "P1 - Critical / Emergency",
        "sla_hours": 8,
        "description": "Direct risk to human life, active physical hazard, disease outbreak, or major infrastructure failure.",
        "badge_color": "#DC2626",
        "bg_color": "#FEF2F2"
    },
    "P2": {
        "label": "P2 - High",
        "sla_hours": 24,
        "description": "Essential service disruption affecting communities, structural damage, or severe harassment.",
        "badge_color": "#EA580C",
        "bg_color": "#FFF7ED"
    },
    "P3": {
        "label": "P3 - Medium",
        "sla_hours": 72,
        "description": "Localized infrastructure defects, administrative delays, or quality-of-life grievances.",
        "badge_color": "#D97706",
        "bg_color": "#FFFBEB"
    },
    "P4": {
        "label": "P4 - Routine / Low",
        "sla_hours": 168,
        "description": "Procedural queries, minor maintenance, suggestions, or non-urgent record updates.",
        "badge_color": "#2563EB",
        "bg_color": "#EFF6FF"
    }
}

# Officer Directory for Jurisdictional Routing
NODAL_OFFICERS = {
    "Public Works & Roads": {
        "name": "Er. Rajeshwar Sharma",
        "designation": "Superintending Engineer (Roads & Bridges)",
        "department": "Public Works & Roads",
        "email": "se.roads@civicportal.gov.in",
        "phone": "+91-11-2348-1011",
        "office": "Central Works Division, Sector 4 Civic Complex"
    },
    "Water Supply & Sewerage": {
        "name": "Dr. Meenakshi Sundaram",
        "designation": "Chief Hydrological Officer",
        "department": "Water Supply & Sewerage",
        "email": "water.nodal@civicportal.gov.in",
        "phone": "+91-11-2348-1022",
        "office": "Jal Bhavan, Water Utility Authority, Ring Road"
    },
    "Electricity & Power": {
        "name": "Er. Amitav Ganguly",
        "designation": "Executive Engineer (Grid & Distribution)",
        "department": "Electricity & Power",
        "email": "power.triage@civicportal.gov.in",
        "phone": "+91-11-2348-1033",
        "office": "Vidyut Nodal Kendra, Shakti Nagar"
    },
    "Municipal Sanitation & Waste": {
        "name": "Smt. Kavita Deshmukh",
        "designation": "Deputy Commissioner (Solid Waste Management)",
        "department": "Municipal Sanitation & Waste",
        "email": "sanitation.dc@civicportal.gov.in",
        "phone": "+91-11-2348-1044",
        "office": "Municipal Corporation HQ, Civic Center, Block B"
    },
    "Public Health & Medical Services": {
        "name": "Dr. Pradeep Varma (MD)",
        "designation": "Chief District Medical Officer (Epidemiology)",
        "department": "Public Health & Medical Services",
        "email": "health.surveillance@civicportal.gov.in",
        "phone": "+91-11-2348-1055",
        "office": "Directorate of Health Services, Arogya Bhavan"
    },
    "Law & Order / Police": {
        "name": "ACP Harpreet Singh (IPS)",
        "designation": "Assistant Commissioner of Police (Citizen Grievances)",
        "department": "Law & Order / Police",
        "email": "acp.grievance@policeportal.gov.in",
        "phone": "+91-11-2348-1066",
        "office": "Police Commissionerate Headquarters, Command Center"
    },
    "Education & Schools": {
        "name": "Prof. S. R. Venkataraman",
        "designation": "District Education Officer",
        "department": "Education & Schools",
        "email": "deo.schools@civicportal.gov.in",
        "phone": "+91-11-2348-1077",
        "office": "Shiksha Nidhi Complex, Old Secretariat"
    },
    "Women & Child Welfare": {
        "name": "Smt. Ananya Sengupta",
        "designation": "Director of Child Protection & Women Safety Cell",
        "department": "Women & Child Welfare",
        "email": "welfare.nodal@civicportal.gov.in",
        "phone": "+91-11-2348-1088",
        "office": "Mahila Vikas Bhavan, Institutional Area"
    },
    "Revenue & Land Administration": {
        "name": "Shri Vikramaditya Rathore (IAS)",
        "designation": "Additional District Magistrate (Revenue & Encroachment)",
        "department": "Revenue & Land Administration",
        "email": "adm.revenue@districtportal.gov.in",
        "phone": "+91-11-2348-1099",
        "office": "Collectorate Office, Revenue Court Wing"
    },
    "Food & Consumer Affairs": {
        "name": "Shri M. K. Kulkarni",
        "designation": "Controller of Legal Metrology & Food Supplies",
        "department": "Food & Consumer Affairs",
        "email": "consumer.nodal@civicportal.gov.in",
        "phone": "+91-11-2348-1100",
        "office": "Upbhokta Bhavan, Commercial Tax & Supplies Complex"
    }
}

# Supported Indian & International Languages
SUPPORTED_LANGUAGES = {
    "en": {"name": "English", "native": "English", "flag": "🌐"},
    "hi": {"name": "Hindi", "native": "हिन्दी", "flag": "🇮🇳"},
    "ta": {"name": "Tamil", "native": "தமிழ்", "flag": "🇮🇳"},
    "te": {"name": "Telugu", "native": "తెలుగు", "flag": "🇮🇳"},
    "bn": {"name": "Bengali", "native": "বাংলা", "flag": "🇮🇳"},
    "mr": {"name": "Marathi", "native": "मराठी", "flag": "🇮🇳"},
    "gu": {"name": "Gujarati", "native": "ગુજરાતી", "flag": "🇮🇳"},
    "kn": {"name": "Kannada", "native": "ಕನ್ನಡ", "flag": "🇮🇳"},
    "hinglish": {"name": "Hinglish / Romanized Indic", "native": "Hinglish", "flag": "🇮🇳"},
    "es": {"name": "Spanish", "native": "Español", "flag": "🇪🇸"},
    "fr": {"name": "French", "native": "Français", "flag": "🇫🇷"}
}

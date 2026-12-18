#!/usr/bin/env bash
# AI-Based Multilingual Public Grievance Routing and Prioritization System (CSEAIML2026-P16)
# One-click startup script

set -e

PORT=${1:-8000}

echo "================================================================="
echo "🏛️ AI-Based Multilingual Public Grievance Routing & Triage System"
echo "Project ID: CSEAIML2026-P16"
echo "================================================================="

# Locate Python runtime
if [ -f "./bin/python" ]; then
    PYTHON_EXEC="./bin/python"
elif command -v python3 &>/dev/null; then
    PYTHON_EXEC="python3"
else
    echo "❌ Error: Python 3 not found."
    exit 1
fi

echo "Using Python: $($PYTHON_EXEC --version)"

# Check if model weights exist, if not train
if [ ! -f "data/model_weights.npz" ]; then
    echo "⚡ Initializing Neural Classifier and Training Weights..."
    $PYTHON_EXEC -m backend.train_model
fi

# Check if database has seeded data
echo "🌱 Verifying Grievance Database Seed..."
$PYTHON_EXEC -m backend.seed_data

# Ensure evaluation report is ready
if [ ! -f "data/evaluation_report.json" ]; then
    echo "📊 Generating Model Benchmark Evaluation Report..."
    $PYTHON_EXEC -m backend.evaluate_model
fi

echo ""
echo "🚀 Starting Web Gateway and REST API Server on port $PORT..."
echo "👉 Open your browser at: http://localhost:$PORT"
echo "Press Ctrl+C to stop the server."
echo "================================================================="

exec $PYTHON_EXEC -m backend.server $PORT

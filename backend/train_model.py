"""Training script for Deep Learning Multi-Task Grievance Neural Classifier.

Trains the neural network using backpropagation with momentum on multilingual training data.
Saves weights to data/model_weights.npz.
"""

from pathlib import Path
import numpy as np

from backend.config import DEPARTMENTS, DATA_DIR
from backend.dataset import TRAINING_DATA, TEST_EVAL_DATA
from backend.nlp_engine import GrievanceNLPEngine


def train():
    print("=" * 65)
    print("🚀 Training Multilingual Grievance Neural Classifier...")
    print("=" * 65)

    engine = GrievanceNLPEngine()
    model = engine.neural_model

    dept_to_idx = {dept: idx for idx, dept in enumerate(DEPARTMENTS)}
    urgency_map = {"P1": 0.95, "P2": 0.70, "P3": 0.45, "P4": 0.20}

    # Prepare training data
    X_train_list = []
    y_dept_list = []
    y_urg_list = []

    for item in TRAINING_DATA:
        vec, _ = model.featurize(item["text"])
        X_train_list.append(vec)
        
        target = np.zeros(len(DEPARTMENTS), dtype=np.float32)
        d_idx = dept_to_idx[item["dept"]]
        target[d_idx] = 1.0
        y_dept_list.append(target)

        y_urg_list.append(urgency_map.get(item.get("urgency", "P3"), 0.5))

    X = np.array(X_train_list, dtype=np.float32)
    Y = np.array(y_dept_list, dtype=np.float32)
    Y_urg = np.array(y_urg_list, dtype=np.float32)[:, np.newaxis]

    N = X.shape[0]
    input_dim = model.input_dim
    hidden_dim = model.hidden_dim
    num_classes = len(DEPARTMENTS)

    print(f"Training dataset: {N} samples, input dim: {input_dim}, hidden dim: {hidden_dim}, classes: {num_classes}")

    # He Initialization
    rng = np.random.RandomState(42)
    W1 = rng.randn(input_dim, hidden_dim).astype(np.float32) * np.sqrt(2.0 / input_dim)
    b1 = np.zeros(hidden_dim, dtype=np.float32)

    W_dept = rng.randn(hidden_dim, num_classes).astype(np.float32) * np.sqrt(2.0 / hidden_dim)
    b_dept = np.zeros(num_classes, dtype=np.float32)

    W_urg = rng.randn(hidden_dim, 1).astype(np.float32) * np.sqrt(1.0 / hidden_dim)
    b_urg = np.zeros(1, dtype=np.float32)

    # Momentum velocities
    v_W1 = np.zeros_like(W1)
    v_b1 = np.zeros_like(b1)
    v_W_dept = np.zeros_like(W_dept)
    v_b_dept = np.zeros_like(b_dept)
    v_W_urg = np.zeros_like(W_urg)
    v_b_urg = np.zeros_like(b_urg)

    epochs = 180
    lr = 0.25
    momentum = 0.9
    lambda_urg = 0.35

    for epoch in range(1, epochs + 1):
        # Forward pass
        Z1 = np.dot(X, W1) + b1
        H1 = np.maximum(0, Z1)  # ReLU

        logits = np.dot(H1, W_dept) + b_dept
        exp_logits = np.exp(logits - np.max(logits, axis=1, keepdims=True))
        probs = exp_logits / np.sum(exp_logits, axis=1, keepdims=True)

        urg_logits = np.dot(H1, W_urg) + b_urg
        urg_preds = 1.0 / (1.0 + np.exp(-np.clip(urg_logits, -15, 15)))

        # Losses
        eps = 1e-9
        ce_loss = -np.mean(np.sum(Y * np.log(probs + eps), axis=1))
        mse_urg = np.mean(np.square(urg_preds - Y_urg))
        total_loss = ce_loss + lambda_urg * mse_urg

        preds = np.argmax(probs, axis=1)
        targets = np.argmax(Y, axis=1)
        acc = np.mean(preds == targets)

        # Gradients
        d_logits = (probs - Y) / N
        d_W_dept = np.dot(H1.T, d_logits)
        d_b_dept = np.sum(d_logits, axis=0)

        d_urg = 2.0 * lambda_urg * (urg_preds - Y_urg) * urg_preds * (1.0 - urg_preds) / N
        d_W_urg = np.dot(H1.T, d_urg)
        d_b_urg = np.sum(d_urg, axis=0)

        d_H1 = np.dot(d_logits, W_dept.T) + np.dot(d_urg, W_urg.T)
        d_Z1 = d_H1 * (Z1 > 0)
        d_W1 = np.dot(X.T, d_Z1)
        d_b1 = np.sum(d_Z1, axis=0)

        # Momentum update
        v_W1 = momentum * v_W1 - lr * d_W1
        v_b1 = momentum * v_b1 - lr * d_b1
        v_W_dept = momentum * v_W_dept - lr * d_W_dept
        v_b_dept = momentum * v_b_dept - lr * d_b_dept
        v_W_urg = momentum * v_W_urg - lr * d_W_urg
        v_b_urg = momentum * v_b_urg - lr * d_b_urg

        W1 += v_W1
        b1 += v_b1
        W_dept += v_W_dept
        b_dept += v_b_dept
        W_urg += v_W_urg
        b_urg += v_b_urg

        # Learning rate decay
        if epoch % 50 == 0:
            lr *= 0.85

        if epoch % 30 == 0 or epoch == epochs:
            print(f"Epoch {epoch:3d}/{epochs} | Loss: {total_loss:.4f} (CE: {ce_loss:.4f}, Urg: {mse_urg:.4f}) | Acc: {acc*100:.1f}%")

    # Save trained weights
    weights_path = DATA_DIR / "model_weights.npz"
    np.savez_compressed(
        weights_path,
        W1=W1, b1=b1,
        W_dept=W_dept, b_dept=b_dept,
        W_urg=W_urg, b_urg=b_urg
    )
    print(f"\n💾 Model weights saved to: {weights_path}")

    # Assign directly to model instance for immediate evaluation
    model.W1 = W1
    model.b1 = b1
    model.W_dept = W_dept
    model.b_dept = b_dept
    model.W_urg = W_urg
    model.b_urg = b_urg

    print("\n" + "=" * 65)
    print("📊 Evaluating on Benchmark Test Dataset (Multilingual)...")
    print("=" * 65)

    correct = 0
    total = len(TEST_EVAL_DATA)
    for sample in TEST_EVAL_DATA:
        res = model.forward(sample["text"])
        pred_dept = res["top_department"]
        true_dept = sample["dept"]
        is_correct = (pred_dept == true_dept)
        if is_correct:
            correct += 1
        mark = "✓" if is_correct else "✗"
        print(f"[{mark}] True: {true_dept:<32} | Pred: {pred_dept} ({res['department_confidence']:.2f})")

    eval_acc = (correct / total) * 100
    print(f"\n🎯 Benchmark Test Accuracy: {eval_acc:.1f}% ({correct}/{total} correct)")
    return eval_acc


if __name__ == "__main__":
    train()

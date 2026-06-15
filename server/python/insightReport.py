# vision_insights.py

import pandas as pd
import numpy as np
import json, datetime, sys
from collections import Counter
from pathlib import Path
from sklearn.ensemble import GradientBoostingClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score
import warnings

warnings.filterwarnings("ignore", category=FutureWarning)

# ---------- Helpers ----------
def pct(count, total): return f"{100*count/total:.1f}%" if total else "0%"
def add_insight(title, detail): INSIGHTS.append({"title": title, "detail": detail})

# ---------- Load CSV ----------
if len(sys.argv) < 2:
    sys.exit("ERROR: CSV path not provided.")
CSV = Path(sys.argv[1])
if not CSV.exists():
    sys.exit(f"ERROR: File not found: {CSV}")

df = pd.read_csv(CSV, low_memory=False)
TOTAL = len(df)
INSIGHTS = []

# ---------- Insights ----------
# [All the same insight blocks for lens power, sphere_d, age bands, etc.]

# Hot-spot villages (example shown)
loc_col = next((c for c in df.columns if c.lower() in {"village", "location", "site", "area"}), None)
if loc_col and "sphere_d" in df.columns:
    severe = df[df["sphere_d"] <= -6]
    if not severe.empty:
        top_loc = severe[loc_col].value_counts().head(3)
        detail = "; ".join([f"{loc}:{cnt}" for loc, cnt in top_loc.items()])
        add_insight("Hot-spot villages (<=-6 D)", detail)

# ---------- ML Model: Predict High Myopia ----------
if {"age", "sphere_d"}.issubset(df.columns):
    df_model = df[["age", "sphere_d"]].dropna()
    df_model["high_myopia"] = (df_model["sphere_d"] <= -6).astype(int)

    X = df_model[["age"]]
    y = df_model["high_myopia"]

    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    clf = GradientBoostingClassifier()
    clf.fit(X_train, y_train)
    preds = clf.predict(X_test)
    acc = accuracy_score(y_test, preds)

    add_insight("ML Model Accuracy (High Myopia Prediction)", f"{acc*100:.1f}%")

# ---------- Output JSON ----------
output = {
    "generated_at": datetime.datetime.now().isoformat(timespec="seconds"),
    "row_count": TOTAL,
    "insights": INSIGHTS,
}
OUTPUT_PATH = Path("output/chart-data.json")
OUTPUT_PATH.parent.mkdir(parents=True, exist_ok=True)

with open(OUTPUT_PATH, "w", encoding="utf-8") as f:
    json.dump(output, f, indent=2)

print(f"SUCCESS: {len(INSIGHTS)} insights saved to {OUTPUT_PATH}")

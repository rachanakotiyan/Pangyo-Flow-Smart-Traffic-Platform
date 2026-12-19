"""Build the SQLite database the API reads history from.

    python ml/load_data.py data/Pangyo_14days_lanes_w_arith_adj.csv

Creates data/pangyo.db with:
  readings      one row per link, lane and 5-minute step (history for lags)
  link_stats    per-link summary for the dashboard
  hourly_stats  per-hour network profile for the dashboard
  kv            network averages and risk-level thresholds
Run train.py first: this script needs models/meta.json (free-flow speeds).
"""
import json
import sqlite3
import sys
from pathlib import Path

import pandas as pd

sys.path.insert(0, str(Path(__file__).parent))
import features as F

BASE = Path(__file__).resolve().parent.parent


def main(csv, db_path=BASE / "data" / "pangyo.db"):
    meta = json.load(open(BASE / "models" / "meta.json"))
    long = F.load_long(csv)
    long["step"] = ((long.DAY - 1) * 288
                    + (long.date.dt.hour * 60 + long.date.dt.minute) // 5)
    df = long.merge(pd.DataFrame(meta["free_flow"]),
                    on=["LINK_ID", "lane"], how="left")
    df["congested"] = F.congestion_flag(df)
    df["risk"] = F.risk_index(df, meta["risk_scale"])
    df["hour"] = df.date.dt.hour
    act = df[df.vehicles > 0]

    link_stats = act.groupby("LINK_ID").agg(
        avg_speed=("speed_arith", "mean"),
        avg_queue_delay=("queue_delay", "mean"),
        congestion_rate=("congested", "mean"),
        avg_risk=("risk", "mean")).reset_index()

    total = df.groupby(["LINK_ID", "date"]).vehicles.sum().reset_index()
    total["hour"] = total.date.dt.hour
    hourly = act.groupby("hour").agg(
        avg_speed=("speed_arith", "mean"),
        congestion_rate=("congested", "mean")).reset_index()
    hourly["avg_vehicles"] = total.groupby("hour").vehicles.mean().values

    kv = {
        "risk_p90": float(act.risk.quantile(0.90)),
        "risk_p99": float(act.risk.quantile(0.99)),
        "avg_speed": float(act.speed_arith.mean()),
        "avg_queue_delay": float(act.queue_delay.mean()),
        "congestion_rate": float(act.congested.mean()),
    }

    db_path = Path(db_path)
    db_path.parent.mkdir(parents=True, exist_ok=True)
    with sqlite3.connect(db_path) as con:
        cols = ["LINK_ID", "lane", "step", "DAY", "vehicles", "speed_arith",
                "speed_harm", "queue_delay", "occupancy"]
        df[cols].to_sql("readings", con, if_exists="replace", index=False,
                        chunksize=100_000)
        con.execute("CREATE UNIQUE INDEX idx_readings "
                    "ON readings (LINK_ID, lane, step)")
        link_stats.to_sql("link_stats", con, if_exists="replace", index=False)
        hourly.to_sql("hourly_stats", con, if_exists="replace", index=False)
        pd.DataFrame(list(kv.items()), columns=["key", "value"]).to_sql(
            "kv", con, if_exists="replace", index=False)
    print(f"{len(df):,} rows -> {db_path}")
    print(kv)


if __name__ == "__main__":
    main(*sys.argv[1:])

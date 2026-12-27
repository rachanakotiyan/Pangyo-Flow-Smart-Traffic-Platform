"""Build the SQLite database the API reads history from.

    python ml/load_data.py data/Pangyo_14days_lanes_w_arith_adj.csv

Creates data/pangyo.db with:
  readings      one row per link, lane and 5-minute step (history for lags)
  link_stats    per-link summary for the dashboard
  hourly_stats  per-hour network profile for the dashboard
  kv            network averages and risk-level thresholds
Run train.py first: this script needs models/meta.json (free-flow speeds).

Works one lane at a time so it fits in a small amount of memory (the free
Render plan has 512 MB).
"""
import json
import sqlite3
import sys
from pathlib import Path

import numpy as np
import pandas as pd

sys.path.insert(0, str(Path(__file__).parent))
import features as F

BASE = Path(__file__).resolve().parent.parent
COLS = ["LINK_ID", "lane", "step", "DAY", "vehicles", "speed_arith",
        "speed_harm", "queue_delay", "occupancy"]


def main(csv, db_path=BASE / "data" / "pangyo.db"):
    meta = json.load(open(BASE / "models" / "meta.json"))
    ff = pd.DataFrame(meta["free_flow"])
    wide = pd.read_csv(csv, parse_dates=["date"])

    db_path = Path(db_path)
    db_path.parent.mkdir(parents=True, exist_ok=True)
    db_path.unlink(missing_ok=True)

    link_parts, hour_parts, risks, n_rows = [], [], [], 0
    with sqlite3.connect(db_path) as con:
        for lane in F.LANES:
            d = F.lane_frame(wide, lane)
            d["step"] = ((d.DAY - 1) * 288
                         + (d.date.dt.hour * 60 + d.date.dt.minute) // 5)
            d = d.merge(ff[ff.lane == lane], on=["LINK_ID", "lane"], how="left")
            d["congested"] = F.congestion_flag(d)
            d["risk"] = F.risk_index(d, meta["risk_scale"])
            d["hour"] = d.date.dt.hour

            d[COLS].to_sql("readings", con, if_exists="append", index=False,
                           chunksize=50_000)
            n_rows += len(d)

            act = d[d.vehicles > 0]
            link_parts.append(act.groupby("LINK_ID").agg(
                n=("speed_arith", "size"), speed=("speed_arith", "sum"),
                delay=("queue_delay", "sum"), cong=("congested", "sum"),
                risk=("risk", "sum")))
            hour_parts.append(act.groupby("hour").agg(
                n=("speed_arith", "size"), speed=("speed_arith", "sum"),
                cong=("congested", "sum")))
            risks.append(act["risk"].to_numpy())
            del d, act

        con.execute("CREATE UNIQUE INDEX idx_readings "
                    "ON readings (LINK_ID, lane, step)")

        lk = pd.concat(link_parts).groupby(level=0).sum()
        link_stats = pd.DataFrame({
            "LINK_ID": lk.index,
            "avg_speed": (lk.speed / lk.n).values,
            "avg_queue_delay": (lk.delay / lk.n).values,
            "congestion_rate": (lk.cong / lk.n).values,
            "avg_risk": (lk.risk / lk.n).values})

        hr = pd.concat(hour_parts).groupby(level=0).sum()
        total = wide[[f"VEHS(ALL)_{lane}" for lane in F.LANES]].sum(axis=1)
        hourly = pd.DataFrame({
            "hour": hr.index,
            "avg_speed": (hr.speed / hr.n).values,
            "congestion_rate": (hr.cong / hr.n).values,
            "avg_vehicles": total.groupby(wide.date.dt.hour).mean().values})

        tot = pd.concat(link_parts).sum()
        risk_all = np.concatenate(risks)
        kv = {
            "risk_p90": float(np.quantile(risk_all, 0.90)),
            "risk_p99": float(np.quantile(risk_all, 0.99)),
            "avg_speed": float(tot.speed / tot.n),
            "avg_queue_delay": float(tot.delay / tot.n),
            "congestion_rate": float(tot.cong / tot.n),
        }
        link_stats.to_sql("link_stats", con, if_exists="replace", index=False)
        hourly.to_sql("hourly_stats", con, if_exists="replace", index=False)
        pd.DataFrame(list(kv.items()), columns=["key", "value"]).to_sql(
            "kv", con, if_exists="replace", index=False)
    print(f"{n_rows:,} rows -> {db_path}")
    print(kv)


if __name__ == "__main__":
    main(*sys.argv[1:])

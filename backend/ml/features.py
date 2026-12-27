"""Shared feature engineering.

Used by BOTH training (train.py) and the API, so the lag definitions can
never drift apart between the two.

Input is a "long" frame with one row per (LINK_ID, lane, timestamp):
    LINK_ID, lane, date, DAY, vehicles, speed_arith, speed_harm,
    queue_delay, occupancy
"""
import numpy as np
import pandas as pd

LANES = range(1, 7)
STEP_MIN = 5                                  # data granularity (minutes)
HORIZONS = {5: 1, 15: 3, 30: 6, 60: 12}       # minutes -> steps ahead
HISTORY = 12                                  # steps of history needed

# Peaks observed in the data (hourly volume jumps from ~685 to ~1150 and ~890)
PEAK_AM = (8, 9)
PEAK_PM = (18, 19)

BASE = ["vehicles", "speed_arith", "speed_harm", "queue_delay", "occupancy"]

FEATURES = [
    "lane",
    "vehicles", "speed_arith", "speed_harm", "queue_delay", "occupancy",
    "speed_lag_1", "speed_lag_3", "speed_lag_12",
    "queue_lag_1", "vehicles_lag_1", "speed_roll_mean_12",
    "hour", "minute", "peak_am", "peak_pm",
]


def lane_frame(wide, lane):
    """One lane of the wide IEEE DataPort frame, as long-format rows."""
    p = wide[["LINK_ID", "DAY", "date"]].copy()
    p["lane"] = lane
    p["vehicles"] = wide[f"VEHS(ALL)_{lane}"]
    p["speed_arith"] = wide[f"SPEEDAVGARITH(ALL)_{lane}"]
    p["speed_harm"] = wide[f"SPEEDAVGHARM(ALL)_{lane}"]
    p["queue_delay"] = wide[f"QUEUEDELAY(ALL)_{lane}"]
    p["occupancy"] = wide[f"OCCUPRATE(ALL)_{lane}"]
    return p


def load_long(csv_path):
    """Reshape the wide IEEE DataPort file (lanes as _1.._6 suffixes)."""
    wide = pd.read_csv(csv_path, parse_dates=["date"])
    long = pd.concat([lane_frame(wide, lane) for lane in LANES],
                     ignore_index=True)
    return long.sort_values(["LINK_ID", "lane", "date"]).reset_index(drop=True)


def add_features(long):
    """Add lag and time features. Rows must be sorted by LINK_ID, lane, date."""
    df = long.copy()
    g = df.groupby(["LINK_ID", "lane"], sort=False)
    for n in (1, 3, 12):
        df[f"speed_lag_{n}"] = g["speed_arith"].shift(n)
    df["queue_lag_1"] = g["queue_delay"].shift(1)
    df["vehicles_lag_1"] = g["vehicles"].shift(1)
    df["speed_roll_mean_12"] = g["speed_arith"].transform(
        lambda s: s.rolling(HISTORY, min_periods=HISTORY).mean()
    )
    df["hour"] = df["date"].dt.hour
    df["minute"] = df["date"].dt.minute
    df["peak_am"] = df["hour"].between(*PEAK_AM).astype(int)
    df["peak_pm"] = df["hour"].between(*PEAK_PM).astype(int)
    return df


def free_flow_speed(train_long):
    """85th percentile speed per (link, lane) while vehicles are present."""
    t = train_long[train_long["vehicles"] > 0]
    return (t.groupby(["LINK_ID", "lane"])["speed_arith"].quantile(0.85)
              .rename("free_flow").reset_index())


CONGESTION_RATIO = 0.6   # congested if speed < 60% of the link-lane free flow


def congestion_flag(df):
    """PROXY label: slow relative to the link-lane's own free-flow speed."""
    return ((df["vehicles"] > 0)
            & (df["speed_arith"] < CONGESTION_RATIO * df["free_flow"])
            ).astype(int)


RISK_PARTS = ["speed_dispersion", "occupancy", "queue_delay", "speed_drop"]


def risk_components(df):
    out = pd.DataFrame(index=df.index)
    sa = df["speed_arith"].replace(0, np.nan)
    out["speed_dispersion"] = ((df["speed_arith"] - df["speed_harm"]) / sa
                               ).fillna(0).clip(lower=0)
    out["occupancy"] = df["occupancy"]
    out["queue_delay"] = df["queue_delay"]
    out["speed_drop"] = (1 - df["speed_arith"] / df["free_flow"]).clip(0, 1)
    return out


def risk_index(df, scale):
    """PROXY label, 0-10: mean of four stress signals, each scaled by its
    95th percentile on the training days. Not a real accident rate."""
    c = risk_components(df)
    parts = [(c[k] / scale[k]).clip(0, 1) for k in RISK_PARTS]
    return 10 * sum(parts) / len(parts)


def risk_scale(train_df):
    c = risk_components(train_df)
    return {k: float(c[k].quantile(0.95)) or 1.0 for k in RISK_PARTS}

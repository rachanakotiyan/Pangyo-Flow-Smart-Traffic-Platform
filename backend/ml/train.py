"""Train the Pangyo Flow models.

    python ml/train.py data/Pangyo_14days_lanes_w_arith_adj.csv

Split BY DAY (never random, to avoid leaking the future):
    train 1-9   validation 10-11   test 12-14
Reports MAE/RMSE (regression) and F1/AUC (congestion) against a
"nothing changes" persistence baseline, then refits on all 14 days for
the shipped models.
"""
import json, sys, time
from pathlib import Path

import joblib
import lightgbm as lgb
import numpy as np
import pandas as pd
from sklearn.metrics import (f1_score, mean_absolute_error,
                             mean_squared_error, precision_score,
                             recall_score, roc_auc_score)

sys.path.insert(0, str(Path(__file__).parent))
import features as F

TRAIN_DAYS, VAL_DAYS, TEST_DAYS = range(1, 10), (10, 11), (12, 13, 14)
OUT = Path(__file__).resolve().parent.parent / "models"
PARAMS = dict(learning_rate=0.05, num_leaves=31, max_depth=8,
              subsample=0.8, subsample_freq=1, colsample_bytree=0.9,
              random_state=42, n_jobs=2, verbose=-1)


def rmse(y, p):
    return float(np.sqrt(mean_squared_error(y, p)))


def seasonal_baseline(tr, te, col, steps):
    """Typical value for that link-lane at the TARGET time of day (train days)."""
    key = ["LINK_ID", "lane", "mod"]
    t = tr.assign(mod=tr.hour * 60 + tr.minute)
    table = t.groupby(key)[col].mean().rename("seasonal").reset_index()
    q = te[["LINK_ID", "lane"]].copy()
    q["mod"] = (te.hour * 60 + te.minute + 5 * steps) % 1440
    return q.merge(table, on=key, how="left")["seasonal"].values


def best_threshold(y, p):
    grid = np.arange(0.05, 0.95, 0.05)
    return float(grid[int(np.argmax([f1_score(y, p >= t) for t in grid]))])


def build(long, ff, scale):
    """Features + all targets, with future values taken per link-lane."""
    df = F.add_features(long).merge(ff, on=["LINK_ID", "lane"], how="left")
    df = df.sort_values(["LINK_ID", "lane", "date"]).reset_index(drop=True)
    df["congested_now"] = F.congestion_flag(df)
    df["risk_now"] = F.risk_index(df, scale)
    g = df.groupby(["LINK_ID", "lane"], sort=False)
    for m, k in F.HORIZONS.items():
        df[f"y_speed_{m}"] = g["speed_arith"].shift(-k)
        df[f"y_delay_{m}"] = g["queue_delay"].shift(-k)
        df[f"y_cong_{m}"] = g["congested_now"].shift(-k)
    df["y_risk_15"] = g["risk_now"].shift(-3)
    return df.dropna(subset=F.FEATURES + [c for c in df if c.startswith("y_")])


def fit(X, y, Xv=None, yv=None, kind="reg", n_estimators=None):
    cls = lgb.LGBMRegressor if kind == "reg" else lgb.LGBMClassifier
    if n_estimators is None:
        m = cls(n_estimators=800, **PARAMS)
        m.fit(X, y, eval_set=[(Xv, yv)],
              callbacks=[lgb.early_stopping(40, verbose=False)])
    else:
        m = cls(n_estimators=n_estimators, **PARAMS)
        m.fit(X, y)
    return m


def main(csv):
    t0 = time.time()
    long = F.load_long(csv)
    ff = F.free_flow_speed(long[long.DAY.isin(TRAIN_DAYS)])
    tmp = long[long.DAY.isin(TRAIN_DAYS)].merge(ff, on=["LINK_ID", "lane"])
    scale = F.risk_scale(tmp)
    df = build(long, ff, scale)
    tr, va, te = (df[df.DAY.isin(d)] for d in (TRAIN_DAYS, VAL_DAYS, TEST_DAYS))
    print(f"rows train/val/test: {len(tr):,} / {len(va):,} / {len(te):,}")
    print("congestion base rate (train):",
          round(float(tr.congested_now.mean()), 4))

    feats = F.FEATURES
    metrics, best_iter, thresholds = {}, {}, {}

    for m in F.HORIZONS:
        for name, tgt, base in (("speed", f"y_speed_{m}", "speed_arith"),
                                ("delay", f"y_delay_{m}", "queue_delay")):
            mdl = fit(tr[feats], tr[tgt], va[feats], va[tgt])
            p = mdl.predict(te[feats])
            k = f"{name}_{m}min"
            metrics[k] = dict(
                model_mae=float(mean_absolute_error(te[tgt], p)),
                model_rmse=rmse(te[tgt], p),
                baseline_mae=float(mean_absolute_error(te[tgt], te[base])),
                baseline_rmse=rmse(te[tgt], te[base]))
            sb = seasonal_baseline(tr, te, base, F.HORIZONS[m])
            metrics[k]["seasonal_mae"] = float(mean_absolute_error(te[tgt], sb))
            metrics[k]["seasonal_rmse"] = rmse(te[tgt], sb)
            best_iter[k] = int(mdl.best_iteration_ or mdl.n_estimators)
            print(k, {a: round(b, 3) for a, b in metrics[k].items()},
                  f"{time.time()-t0:.0f}s", flush=True)

        tgt = f"y_cong_{m}"
        mdl = fit(tr[feats], tr[tgt].astype(int), va[feats],
                  va[tgt].astype(int), kind="clf")
        thr = best_threshold(va[tgt].astype(int),
                             mdl.predict_proba(va[feats])[:, 1])
        thresholds[f"congestion_{m}min"] = thr
        pr = mdl.predict_proba(te[feats])[:, 1]
        pl = (pr >= thr).astype(int)
        y = te[tgt].astype(int)
        b = te["congested_now"].astype(int)
        k = f"congestion_{m}min"
        metrics[k] = dict(
            threshold=thr,
            model_f1=float(f1_score(y, pl)),
            model_precision=float(precision_score(y, pl, zero_division=0)),
            model_recall=float(recall_score(y, pl)),
            model_auc=float(roc_auc_score(y, pr)),
            baseline_f1=float(f1_score(y, b)),
            positive_rate=float(y.mean()))
        best_iter[k] = int(mdl.best_iteration_ or mdl.n_estimators)
        print(k, {a: round(b_, 3) for a, b_ in metrics[k].items()},
              f"{time.time()-t0:.0f}s", flush=True)

    mdl = fit(tr[feats], tr["y_risk_15"], va[feats], va["y_risk_15"])
    p = mdl.predict(te[feats])
    metrics["risk_index_15min"] = dict(
        model_mae=float(mean_absolute_error(te["y_risk_15"], p)),
        model_rmse=rmse(te["y_risk_15"], p),
        baseline_mae=float(mean_absolute_error(te["y_risk_15"], te["risk_now"])),
        baseline_rmse=rmse(te["y_risk_15"], te["risk_now"]))
    best_iter["risk_index_15min"] = int(mdl.best_iteration_ or mdl.n_estimators)
    print("risk_index_15min", metrics["risk_index_15min"], flush=True)

    # ---- generalisation checks on speed_15 --------------------------------
    ab = {}
    links = np.array(sorted(df.LINK_ID.unique()))
    rng = np.random.RandomState(0)
    held = rng.choice(links, size=13, replace=False)
    seen = [f for f in feats]
    for label, cols in (("without_LINK_ID", feats),
                        ("with_LINK_ID", feats + ["LINK_ID"])):
        mdl = fit(tr[cols], tr["y_speed_15"], va[cols], va["y_speed_15"])
        ab[label + "_mae"] = float(mean_absolute_error(
            te["y_speed_15"], mdl.predict(te[cols])))
    tr_u = df[df.DAY.isin(TRAIN_DAYS) & ~df.LINK_ID.isin(held)]
    va_u = df[df.DAY.isin(VAL_DAYS) & ~df.LINK_ID.isin(held)]
    te_u = df[df.DAY.isin(TEST_DAYS) & df.LINK_ID.isin(held)]
    mdl = fit(tr_u[feats], tr_u["y_speed_15"], va_u[feats], va_u["y_speed_15"])
    ab["unseen_links_mae"] = float(mean_absolute_error(
        te_u["y_speed_15"], mdl.predict(te_u[feats])))
    ab["unseen_links_baseline_mae"] = float(mean_absolute_error(
        te_u["y_speed_15"], te_u["speed_arith"]))
    ab["unseen_links"] = [int(x) for x in sorted(held)]
    metrics["generalisation_speed_15min"] = ab
    print("generalisation", ab, flush=True)

    # ---- refit on all 14 days for the shipped models ----------------------
    full = df
    OUT.mkdir(exist_ok=True)
    targets = {}
    for m in F.HORIZONS:
        targets[f"speed_{m}min"] = (f"y_speed_{m}", "reg")
        targets[f"delay_{m}min"] = (f"y_delay_{m}", "reg")
        targets[f"congestion_{m}min"] = (f"y_cong_{m}", "clf")
    targets["risk_index_15min"] = ("y_risk_15", "reg")
    for k, (tgt, kind) in targets.items():
        y = full[tgt].astype(int) if kind == "clf" else full[tgt]
        mdl = fit(full[feats], y, kind=kind,
                  n_estimators=max(50, int(best_iter[k] * 1.1)))
        joblib.dump(mdl, OUT / f"{k}.joblib")

    meta = dict(features=feats, horizons=F.HORIZONS,
                free_flow=ff.to_dict("records"), risk_scale=scale,
                congestion_ratio=F.CONGESTION_RATIO,
                split=dict(train=list(TRAIN_DAYS), val=list(VAL_DAYS),
                           test=list(TEST_DAYS)),
                thresholds=thresholds,
                units=dict(speed="km/h", queue_delay="seconds"))
    json.dump(meta, open(OUT / "meta.json", "w"), indent=1)
    json.dump(metrics, open(OUT / "metrics.json", "w"), indent=1)
    print(f"done in {time.time()-t0:.0f}s")


if __name__ == "__main__":
    main(sys.argv[1])

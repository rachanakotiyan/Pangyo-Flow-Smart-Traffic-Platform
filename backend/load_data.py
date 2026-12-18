from pathlib import Path

import pandas as pd

if __package__:
    from .database import DEFAULT_DATABASE_PATH, connect_database
else:
    from database import DEFAULT_DATABASE_PATH, connect_database


PROJECT_ROOT = Path(__file__).resolve().parent.parent
CSV_PATH = PROJECT_ROOT / "data" / "pangyo.csv"


def load_data() -> int:
    if not CSV_PATH.is_file():
        raise FileNotFoundError(
            f"Traffic CSV not found at {CSV_PATH}. Place the original Pangyo CSV there."
        )

    df = pd.read_csv(CSV_PATH)
    df = df.sort_values(["LINK_ID", "lane", "DAY", "hour", "minute"])
    with connect_database(DEFAULT_DATABASE_PATH, read_only=False) as con:
        df.to_sql("readings", con, if_exists="replace", index=False)
    return len(df)


if __name__ == "__main__":
    print(load_data(), "rows loaded")

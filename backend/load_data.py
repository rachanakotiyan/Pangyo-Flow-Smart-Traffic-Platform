import sqlite3
import pandas as pd

df = pd.read_csv("data/pangyo.csv")
df = df.sort_values(["LINK_ID", "lane", "DAY", "hour", "minute"])

with sqlite3.connect("pangyo.db") as con:
    df.to_sql("readings", con, if_exists="replace", index=False)

print(len(df), "rows loaded")
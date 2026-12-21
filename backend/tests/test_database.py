import sqlite3
import tempfile
import unittest
from contextlib import closing
from pathlib import Path

from backend.database import (
    DatabaseNotFoundError,
    InvalidSelectionError,
    TableNotFoundError,
    UnsupportedSchemaError,
    connect_database,
    get_database_stats,
    iter_historical_records,
)


class HistoricalDatabaseTests(unittest.TestCase):
    def setUp(self):
        self.temp_dir = tempfile.TemporaryDirectory()
        self.database_path = Path(self.temp_dir.name) / "pangyo.db"
        with closing(sqlite3.connect(self.database_path)) as connection:
            with connection:
                connection.execute(
                    "CREATE TABLE readings "
                    "(LINK_ID INTEGER, lane INTEGER, timestamp TEXT, speed REAL)"
                )
                connection.executemany(
                    "INSERT INTO readings VALUES (?, ?, ?, ?)",
                    [
                        (2, 1, "2024-01-01T10:05:00", 30.0),
                        (1, 2, "2024-01-01T10:10:00", 40.0),
                        (1, 1, "2024-01-01T10:00:00", 50.0),
                    ],
                )

    def tearDown(self):
        self.temp_dir.cleanup()

    def test_connects_to_existing_database_read_only(self):
        with connect_database(self.database_path) as connection:
            self.assertEqual(connection.execute("SELECT COUNT(*) FROM readings").fetchone()[0], 3)

    def test_missing_database_does_not_create_file(self):
        missing_path = Path(self.temp_dir.name) / "missing.db"
        with self.assertRaises(DatabaseNotFoundError):
            list(iter_historical_records(database_path=missing_path))
        self.assertFalse(missing_path.exists())

    def test_filters_by_link_lane_and_timestamp_and_sorts_chronologically(self):
        records = list(
            iter_historical_records(
                link_id=1,
                lane=1,
                start_timestamp="2024-01-01T09:59:00",
                end_timestamp="2024-01-01T10:01:00",
                database_path=self.database_path,
            )
        )
        self.assertEqual(
            [(record["timestamp"], record["speed"]) for record in records],
            [("2024-01-01T10:00:00", 50.0)],
        )

        ordered = list(iter_historical_records(database_path=self.database_path))
        self.assertEqual(
            [record["timestamp"] for record in ordered],
            [
                "2024-01-01T10:00:00",
                "2024-01-01T10:05:00",
                "2024-01-01T10:10:00",
            ],
        )

    def test_exact_timestamp_and_empty_results(self):
        exact = list(
            iter_historical_records(
                timestamp="2024-01-01 10:05:00",
                database_path=self.database_path,
            )
        )
        self.assertEqual(len(exact), 1)
        self.assertEqual(exact[0]["LINK_ID"], 2)
        self.assertEqual(
            list(iter_historical_records(link_id=99, database_path=self.database_path)),
            [],
        )

    def test_missing_table_and_timestamp_column_are_reported(self):
        with self.assertRaises(TableNotFoundError):
            list(
                iter_historical_records(
                    table_name="missing", database_path=self.database_path
                )
            )

        no_timestamp_path = Path(self.temp_dir.name) / "no_timestamp.db"
        with closing(sqlite3.connect(no_timestamp_path)) as connection:
            with connection:
                connection.execute(
                    "CREATE TABLE readings (LINK_ID INTEGER, lane INTEGER)"
                )
        with self.assertRaises(UnsupportedSchemaError):
            list(iter_historical_records(database_path=no_timestamp_path))

    def test_invalid_selections_are_rejected(self):
        invalid_queries = (
            {"link_id": 0},
            {"lane": -1},
            {"timestamp": "not-a-timestamp"},
            {
                "start_timestamp": "2024-01-02",
                "end_timestamp": "2024-01-01",
            },
        )
        for selection in invalid_queries:
            with self.subTest(selection=selection):
                with self.assertRaises(InvalidSelectionError):
                    list(
                        iter_historical_records(
                            **selection, database_path=self.database_path
                        )
                    )

    def test_database_statistics(self):
        stats = get_database_stats(self.database_path)
        self.assertEqual(stats.records, 3)
        self.assertEqual(stats.road_links, 2)
        self.assertEqual(stats.lanes, 2)
        self.assertEqual(stats.timestamps, 3)
        self.assertEqual(stats.first_timestamp, "2024-01-01 10:00:00")
        self.assertEqual(stats.last_timestamp, "2024-01-01 10:10:00")


if __name__ == "__main__":
    unittest.main()

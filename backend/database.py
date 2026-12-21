"""Read-only access helpers for the Pangyo historical traffic database."""

from contextlib import contextmanager
from dataclasses import dataclass
from datetime import date, datetime, time
from pathlib import Path
import sqlite3
from typing import Any, Iterator


DEFAULT_DATABASE_PATH = Path(__file__).resolve().parent.parent / "pangyo.db"
DEFAULT_TABLE_NAME = "readings"
_FETCH_BATCH_SIZE = 256


class DatabaseError(RuntimeError):
    """Base error for unavailable or incompatible historical data."""


class DatabaseNotFoundError(DatabaseError):
    """Raised when the configured database file does not exist."""


class TableNotFoundError(DatabaseError):
    """Raised when the expected readings table does not exist."""


class InvalidSelectionError(ValueError):
    """Raised when a requested road, lane, or timestamp is invalid."""


class UnsupportedSchemaError(DatabaseError):
    """Raised when the readings table lacks required query columns."""


@dataclass(frozen=True)
class DatabaseStats:
    records: int
    road_links: int
    lanes: int
    timestamps: int
    first_timestamp: str | None
    last_timestamp: str | None


@contextmanager
def connect_database(
    database_path: str | Path | None = None,
    *,
    read_only: bool = True,
) -> Iterator[sqlite3.Connection]:
    """Open the configured database without creating it by accident."""
    path = Path(database_path) if database_path is not None else DEFAULT_DATABASE_PATH
    path = path.expanduser().resolve()
    if read_only and not path.is_file():
        raise DatabaseNotFoundError(f"Traffic database not found: {path}")

    if read_only:
        connection = sqlite3.connect(f"{path.as_uri()}?mode=ro", uri=True)
    else:
        connection = sqlite3.connect(path)
    connection.row_factory = sqlite3.Row
    try:
        yield connection
    finally:
        connection.close()


def _quoted_identifier(identifier: str) -> str:
    return '"' + identifier.replace('"', '""') + '"'


def _table_columns(
    connection: sqlite3.Connection, table_name: str
) -> dict[str, str]:
    table_exists = connection.execute(
        "SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = ?",
        (table_name,),
    ).fetchone()
    if table_exists is None:
        raise TableNotFoundError(f"Table {table_name!r} not found in traffic database.")

    columns = connection.execute(
        f"PRAGMA table_info({_quoted_identifier(table_name)})"
    ).fetchall()
    return {str(column["name"]).casefold(): str(column["name"]) for column in columns}


def _resolve_columns(
    connection: sqlite3.Connection, table_name: str
) -> tuple[str, str, str]:
    columns = _table_columns(connection, table_name)
    link_column = columns.get("link_id")
    lane_column = columns.get("lane")
    timestamp_column = next(
        (columns[name] for name in ("timestamp", "datetime", "date") if name in columns),
        None,
    )
    missing = [
        name
        for name, value in (
            ("LINK_ID", link_column),
            ("lane", lane_column),
            ("timestamp/date", timestamp_column),
        )
        if value is None
    ]
    if missing:
        raise UnsupportedSchemaError(
            f"Table {table_name!r} is missing required column(s): {', '.join(missing)}. "
            "Timestamp-based queries require an ISO-8601 timestamp, datetime, or date column."
        )
    return link_column, lane_column, timestamp_column


def _validate_id(value: int | None, name: str) -> None:
    if value is not None and (isinstance(value, bool) or not isinstance(value, int) or value < 1):
        raise InvalidSelectionError(f"{name} must be a positive integer.")


def _normalize_timestamp(value: str | date | datetime | None, name: str) -> str | None:
    if value is None:
        return None
    try:
        if isinstance(value, datetime):
            parsed = value
        elif isinstance(value, date):
            parsed = datetime.combine(value, time.min)
        elif isinstance(value, str):
            parsed = datetime.fromisoformat(value.replace("Z", "+00:00"))
        else:
            raise TypeError
    except (TypeError, ValueError) as error:
        raise InvalidSelectionError(
            f"{name} must be an ISO-8601 date or timestamp."
        ) from error
    return parsed.isoformat(sep=" ")


def iter_historical_records(
    *,
    link_id: int | None = None,
    lane: int | None = None,
    timestamp: str | date | datetime | None = None,
    start_timestamp: str | date | datetime | None = None,
    end_timestamp: str | date | datetime | None = None,
    database_path: str | Path | None = None,
    table_name: str = DEFAULT_TABLE_NAME,
) -> Iterator[dict[str, Any]]:
    """Stream matching rows in timestamp order instead of buffering the table."""
    _validate_id(link_id, "link_id")
    _validate_id(lane, "lane")
    exact_timestamp = _normalize_timestamp(timestamp, "timestamp")
    start = _normalize_timestamp(start_timestamp, "start_timestamp")
    end = _normalize_timestamp(end_timestamp, "end_timestamp")
    if start is not None and end is not None and start > end:
        raise InvalidSelectionError("start_timestamp must not be after end_timestamp.")

    with connect_database(database_path) as connection:
        link_column, lane_column, timestamp_column = _resolve_columns(
            connection, table_name
        )
        link = _quoted_identifier(link_column)
        lane_name = _quoted_identifier(lane_column)
        time_column = _quoted_identifier(timestamp_column)
        conditions: list[str] = []
        parameters: list[Any] = []

        if link_id is not None:
            conditions.append(f"{link} = ?")
            parameters.append(link_id)
        if lane is not None:
            conditions.append(f"{lane_name} = ?")
            parameters.append(lane)
        if exact_timestamp is not None:
            conditions.append(f"datetime({time_column}) = datetime(?)")
            parameters.append(exact_timestamp)
        if start is not None:
            conditions.append(f"datetime({time_column}) >= datetime(?)")
            parameters.append(start)
        if end is not None:
            conditions.append(f"datetime({time_column}) <= datetime(?)")
            parameters.append(end)

        where_clause = f" WHERE {' AND '.join(conditions)}" if conditions else ""
        query = (
            f"SELECT * FROM {_quoted_identifier(table_name)}"
            f"{where_clause} "
            f"ORDER BY datetime({time_column}) IS NULL, "
            f"datetime({time_column}), {link}, {lane_name}"
        )
        cursor = connection.execute(query, parameters)
        while True:
            batch = cursor.fetchmany(_FETCH_BATCH_SIZE)
            if not batch:
                break
            for row in batch:
                yield dict(row)


def get_database_stats(
    database_path: str | Path | None = None,
    *,
    table_name: str = DEFAULT_TABLE_NAME,
) -> DatabaseStats:
    """Return record, road, lane, and timestamp counts and timestamp coverage."""
    with connect_database(database_path) as connection:
        link_column, lane_column, timestamp_column = _resolve_columns(
            connection, table_name
        )
        link = _quoted_identifier(link_column)
        lane = _quoted_identifier(lane_column)
        time_column = _quoted_identifier(timestamp_column)
        row = connection.execute(
            f"SELECT COUNT(*) AS records, "
            f"COUNT(DISTINCT {link}) AS road_links, "
            f"COUNT(DISTINCT {lane}) AS lanes, "
            f"COUNT(DISTINCT datetime({time_column})) AS timestamps, "
            f"MIN(datetime({time_column})) AS first_timestamp, "
            f"MAX(datetime({time_column})) AS last_timestamp "
            f"FROM {_quoted_identifier(table_name)}"
        ).fetchone()
        return DatabaseStats(
            records=int(row["records"]),
            road_links=int(row["road_links"]),
            lanes=int(row["lanes"]),
            timestamps=int(row["timestamps"]),
            first_timestamp=row["first_timestamp"],
            last_timestamp=row["last_timestamp"],
        )

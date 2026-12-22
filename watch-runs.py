#!/usr/bin/env python3
"""Every two minutes: copy each active run's training progress into GPU Lab.

Reads the status file on the machine (written by
gpulab_status.py) and saves it as progress/<run id>.json. With nothing
training it exits at once. The agent alone writes runs/, this job alone
writes progress/.
"""
import json
import math
import os
import sys
import urllib.request
from datetime import datetime, timedelta, timezone
from pathlib import Path

import gpu
from gpulab_status import MAX_LOSSES, PATH as STATUS_FILE

MAX_BYTES = 64_000
STILL_ALIVE = timedelta(minutes=10)
NUMBERS = ("step", "steps", "epoch", "epochs", "loss", "eta_s")


def is_active(run: dict, progress: dict, now: datetime) -> bool:
  if run.get("state") != "training":
    return False
  stops_at, read_at = run.get("stops_at"), progress.get("at")
  if not stops_at or datetime.fromisoformat(stops_at) > now:
    return True
  # Past the planned end, a machine that still answers was extended in the app.
  return bool(read_at) and now - datetime.fromisoformat(read_at) < STILL_ALIVE


def read_json(path: Path) -> dict:
  return json.loads(path.read_text()) if path.exists() else {}


def number(value) -> float | None:
  ok = isinstance(value, (int, float)) and not isinstance(value, bool) and math.isfinite(value)
  return value if ok else None


def clean(raw: dict) -> dict:
  """Keep only what the app shows: the machine is rented, so don't trust its file."""
  out = {key: number(raw.get(key)) for key in NUMBERS}
  state = raw.get("state")
  out["state"] = state if state in ("training", "done", "failed") else "training"
  out["error"] = str(raw.get("error") or "")[:300]
  losses = raw.get("losses")
  out["losses"] = [v for v in losses if number(v) is not None][-MAX_LOSSES:] if isinstance(losses, list) else []
  return out


def read_status(storage: Path, run_id: str) -> dict:
  with gpu.connect(storage, run_id) as client:
    with client.open_sftp() as sftp, sftp.open(STATUS_FILE) as file:
      return clean(json.loads(file.read(MAX_BYTES)))


def save(app_id: str, run_id: str, progress: dict) -> None:
  base = os.environ.get("API_BASE_URL", "http://localhost:8000")
  request = urllib.request.Request(
    f"{base}/api/storage/apps/{app_id}/progress/{run_id}.json", method="PUT",
    data=json.dumps(progress).encode(),
    headers={"Authorization": f"Bearer {os.environ['APP_TOKEN']}", "Content-Type": "application/json"})
  urllib.request.urlopen(request, timeout=20).close()


def main(app_id: str) -> int:
  storage = Path("/data/apps") / app_id
  now = datetime.now(timezone.utc)
  failures = 0
  for path in sorted((storage / "runs").glob("*.json")):
    try:
      if is_active(read_json(path), read_json(storage / "progress" / path.name), now):
        save(app_id, path.stem, {**read_status(storage, path.stem), "at": now.isoformat()})
    except Exception as error:  # one unreachable machine must not hide the others
      failures += 1
      print(f"{path.stem}: {error or type(error).__name__}", file=sys.stderr)
  return 1 if failures else 0


if __name__ == "__main__":
  sys.exit(main(sys.argv[1]))

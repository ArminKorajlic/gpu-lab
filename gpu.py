#!/usr/bin/env python3
"""Reach a rented machine over SSH, for the Möbius agent and watch-runs.py.

    gpu.py <app storage dir> <run id> exec '<command>'
    gpu.py <app storage dir> <run id> put <local file> <remote file>
    gpu.py <app storage dir> <run id> get <remote file> <local file>

The run's file (runs/<run id>.json) holds the machine's SSH command.
"""
import json
import re
import sys
from pathlib import Path

import paramiko

SHARED_KEY = Path("/data/lium-agent/id_ed25519")


def load_run(storage: Path, run_id: str) -> dict:
  if not re.fullmatch(r"[\w-]{1,80}", run_id):
    raise ValueError("A run id has only letters, numbers, - and _.")
  return json.loads((storage / "runs" / f"{run_id}.json").read_text())


def parse_ssh(command: str) -> tuple[str, str, int]:
  """'ssh root@1.2.3.4 -p 2222' -> (user, host, port)."""
  target = re.search(r"(?:^|\s)([\w.-]+)@([\w.-]+)", command or "")
  if not target:
    raise ValueError("This run has no SSH command yet.")
  port = re.search(r"\s-p\s*(\d+)", command)
  return target[1], target[2], int(port[1]) if port else 22


def find_keys(storage: Path) -> list[str]:
  keys = [storage / "ssh" / "mobius-agent-key.txt", SHARED_KEY]
  found = [str(key) for key in keys if key.exists()]
  if not found:
    raise ValueError("Möbius has no SSH key. Create one in GPU Lab, Account.")
  return found


def connect(storage: Path, run_id: str) -> paramiko.SSHClient:
  user, host, port = parse_ssh(load_run(storage, run_id).get("ssh", ""))
  # First contact saves the machine's identity; later ones must match it. One
  # file per run, because Lium reuses addresses for different machines.
  known = storage / "ssh" / "hosts" / run_id
  known.parent.mkdir(parents=True, exist_ok=True)
  known.touch()
  client = paramiko.SSHClient()
  client.load_host_keys(str(known))
  client.set_missing_host_key_policy(paramiko.AutoAddPolicy())
  client.connect(host, port, user, key_filename=find_keys(storage), timeout=20,
                 banner_timeout=20, auth_timeout=20, allow_agent=False, look_for_keys=False)
  return client


def execute(client: paramiko.SSHClient, command: str) -> int:
  _, stdout, _ = client.exec_command(command)
  stdout.channel.set_combine_stderr(True)
  for line in stdout:
    print(line, end="", flush=True)
  return stdout.channel.recv_exit_status()


def main(argv: list[str]) -> int:
  if len(argv) < 4 or (argv[2], len(argv)) not in {("exec", 4), ("put", 5), ("get", 5)}:
    print(__doc__, file=sys.stderr)
    return 2
  storage, run_id, action = Path(argv[0]), argv[1], argv[2]
  with connect(storage, run_id) as client:
    if action == "exec":
      return execute(client, argv[3])
    with client.open_sftp() as sftp:
      getattr(sftp, action)(argv[3], argv[4])
  return 0


if __name__ == "__main__":
  try:
    sys.exit(main(sys.argv[1:]))
  except (ValueError, OSError, paramiko.SSHException) as error:
    sys.exit(f"gpu.py: {error or type(error).__name__}")

"""Copied to the rented machine: writes training progress for GPU Lab.

In a Hugging Face training script:  trainer.add_callback(StatusCallback())
When the script has ended:          python gpulab_status.py done
                                    python gpulab_status.py failed "why"
"""
import json
import os
import sys
import time

PATH = os.environ.get("GPULAB_STATUS", "/workspace/gpulab-status.json")
MAX_LOSSES = 200

try:
  from transformers import TrainerCallback
except ImportError:  # marking a run done or failed needs no transformers
  TrainerCallback = object


def read():
  try:
    with open(PATH) as file:
      return json.load(file)
  except (OSError, ValueError):
    return {}


def write(status):
  temporary = f"{PATH}.tmp"
  with open(temporary, "w") as file:
    json.dump(status, file)
  os.replace(temporary, PATH)


class StatusCallback(TrainerCallback):
  def __init__(self):
    self.started = time.time()
    self.losses = []

  def on_train_begin(self, args, state, control, **kwargs):
    self.started = time.time()
    self.report(args, state)

  def on_log(self, args, state, control, logs=None, **kwargs):
    if "loss" in (logs or {}):
      self.losses.append(float(logs["loss"]))
    self.report(args, state)

  def report(self, args, state):
    if not state.is_world_process_zero:
      return
    elapsed, left = time.time() - self.started, state.max_steps - state.global_step
    write({
      "state": "training", "step": state.global_step, "steps": state.max_steps,
      "epoch": state.epoch, "epochs": args.num_train_epochs,
      "loss": self.losses[-1] if self.losses else None, "losses": self.losses[-MAX_LOSSES:],
      "eta_s": elapsed / state.global_step * left if state.global_step else None,
    })


if __name__ == "__main__":
  write({**read(), "state": sys.argv[1], "error": " ".join(sys.argv[2:])})

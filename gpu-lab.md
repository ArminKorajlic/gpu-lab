---
name: gpu-lab
description: Rent, check, extend or end Lium GPUs, train or fine-tune a model on the owner's dataset, and answer price or spending questions, from chat. Read for any request about GPUs, training a model, Lium or the GPU Lab app.
---

# GPU Lab: renting Lium GPUs for the owner

The owner wants short answers. One idea per sentence. List at most 5 machines.
Before an approval, your closing message is at most 3 short sentences: what you
will train, anything wrong with the data, and what the owner must do first (such
as a top-up). No table or headings, and don't repeat the card.

## Access

- The Lium API key is `lium-api-key` in the key vault. Borrow it:
  `mapi /api/keys/use/lium-api-key/lium.io/api/<path>`
- If the borrow is refused, use `request_key` for host `lium.io`, methods
  `GET`, `POST`, `DELETE`, path `/api/*`, sent as header `X-API-Key`.
- No Lium account yet: they sign up at
  <https://lium.io/register?ref=LIUM-WRDUGXQN>, then make a key under
  Access › API Keys. Never ask for a key in chat.
- Top-ups happen only on <https://lium.io/billing>. Lium needs at least $10.

## Read

- Prices (public, no key): `curl -s https://lium.io/api/public/v1/nodes`,
  field `nodes`. A machine is rentable when `available_now` is true and
  `available_gpu_count` >= `min_rentable_gpu_count`. Skip `tier: "spot"`
  unless asked: it can be interrupted.
- Balance and spending: `users/me` (`balance`, `burn_per_hour`).
- Rentals: `pods`. HTTP 402 means no balance, so nothing is running.
- GPU use: `pods/<pod id>/gpu-utilization`.

## Spend only after a yes

Before renting or extending, show the GPU, price per hour, hours and the most it
can cost, and get an `owner_input` approval for exactly that. Ending a rental
deletes its files, so confirm that too.

Check the spending guard first: app storage `guard.json` of this app (find its
id with `list_apps`, slug `gpu-lab`), read at
`mapi /api/storage/apps/<app id>/guard.json`. Shape:
`{"limits": {"day", "mon", "one"}, "ledger": [...]}`. Missing file means
day $15, month $150, per rental $5. If a rental goes over a limit, say so in the
approval.

## Rent

1. `ssh-keys` returns the saved keys. Lium needs at least one; if none, ask the
   owner to add it in GPU Lab (Account › SSH keys).
2. `POST executors/<node id>/rent` with header `Idempotency-Key: <new uuid>`:

   ```json
   {"pod_name": "h100-12-22", "template_id": "<below>", "gpu_count": 1,
    "user_public_key": ["<every saved public_key>"], "termination_hours": 2,
    "enable_jupyter": true, "expected_price_per_gpu_hour": 2.6}
   ```

   Always send `termination_hours` (auto-stop) and the price the owner approved:
   Lium rents nothing if the price changed.
3. Append `{"id": <that uuid>, "at": <ISO time>, "name": <pod_name>,
   "gpu": "1 × H100", "max": <most it can cost>, "ttl": <hours>}` to
   `guard.json`'s `ledger` (re-read it first, keep the other fields), so GPU Lab
   shows the rental in its history and limits.

Templates: PyTorch (default) `cbc0ffdc-aa35-441a-abaa-170a87c51a64`,
Axolotl `17bf739a-3262-4de5-ac4c-29ff26b8ff0c`,
vLLM `1970deac-56a0-44bc-973b-3a4c9e39ac6b`,
llama.cpp `bbc3b3eb-5210-4b6e-8ebc-9a561d42ad78`,
CUDA toolkit `30612657-5da8-4c89-84af-0edd12bbc47c`.

## Change a rental

- Extend: `POST pods/<id>/schedule-removal` with
  `{"removal_scheduled_at": "<ISO time>"}`.
- End: `DELETE pods/<id>?expected_name=<pod_name>`.

## Train on a dataset

The owner attaches a dataset here and says what to train. Do the rest from this
chat. GPU Lab shows it under My machines, but only from the files below.

1. **Look at the dataset** (rows, format, bad rows). Pick the cheapest GPU that
   fits; QLoRA of an 8B model fits 24 GB. Estimate the hours, add a margin for
   auto-stop.
2. **Get one approval.** Prompt: "Rent an RTX 3070 and train? At most $0.20".
   Context, one line: dataset, model, auto-stop, and that the file is copied to
   a rented machine. Options: **Rent and train** and **Not now**, without
   descriptions. With too little balance, the first is **I've topped up, rent
   and train**.
3. **Rent**, then save the run (below) with `state: "setup"`, `step: 1`.
   Raise `step` after each part: 2 = dataset copied, 3 = tools installed.
4. **Copy** the dataset, your training script and `gpulab_status.py` (in the
   app's source folder) to `/workspace`. In the script, call
   `trainer.add_callback(StatusCallback())` and hold back a test part.
5. **Start it detached**, then set `state: "training"`:

   ```bash
   cd /workspace && nohup sh -c 'python train.py && python gpulab_status.py done || python gpulab_status.py failed "see train.log"' > train.log 2>&1 < /dev/null &
   ```

6. **Wait** with `declare_wait` (owner "the rented machine", deadline a little
   past auto-stop), command:
   `grep -Eqs '"state": *"(done|failed)"' /data/apps/<app id>/progress/<run id>.json || exit 1`
7. **Finish before auto-stop, which deletes everything.** Copy the model to
   `/data/apps/<app id>/models/<run id>.zip` and check its size. Then end the
   rental if the approval covered that, otherwise ask. Set `state` to `"done"`
   or `"failed"`, `final_loss`, `cost` and `model_file`. If the model is over
   100 MB the app cannot download it, so leave `model_file` out and say where
   it is.

### The run file

`PUT /api/storage/apps/<app id>/runs/<run id>.json`. Read it again before each
change and send it whole. Leave out what you don't know. Never write
`progress/`: a job reads it from the machine every 2 minutes.

```json
{"name": "ticket-tuner", "pod_id": "<pod id>", "pod_name": "ticket-tuner",
 "gpu": "1 × RTX 4090", "ssh": "<ssh_connect_cmd>", "chat_id": "<$CHAT_ID>",
 "state": "setup", "step": 1, "started_at": "<ISO time with zone>",
 "stops_at": "<ISO time with zone>", "model": "Llama 3.1 8B", "method": "QLoRA",
 "dataset": {"name": "support-tickets", "file": "support-tickets.jsonl",
             "examples": 12400, "train": 11780, "test": 620, "source": "your chat"}}
```

`state` is `setup`, `training`, `running` (work that is not training), `done` or
`failed`. For serving a model or other work, leave `dataset` out. If you extend
the rental, change `stops_at` too.

## Work on a machine

Möbius has no `ssh` program. Use the app's own, with the run file saved first:

```bash
S=/data/apps/<app id>; PY=$(ls -td /data/app-envs/<app id>/*/bin/python3 | head -1)
$PY <app source dir>/gpu.py $S <run id> exec 'nvidia-smi'
$PY <app source dir>/gpu.py $S <run id> put data.jsonl /workspace/data.jsonl
$PY <app source dir>/gpu.py $S <run id> get /workspace/model.zip $S/models/<run id>.zip
```

It uses the key made in GPU Lab, or `/data/lium-agent/id_ed25519`. If neither
exists, ask the owner to press "Create for me" in Account › SSH keys. Never put
keys or Möbius files on the machine: it belongs to someone else.

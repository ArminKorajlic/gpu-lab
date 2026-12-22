# GPU Lab

Rent Lium GPUs from Möbius: live market (public Lium feed through the Möbius proxy), balance and rentals through the owner's `lium-api-key` in the key vault (the app never sees the key), rent with a price lock, auto-stop and an explicit confirmation, Jupyter in a new tab, end/extend, and per-rental GPU usage.

- Spending guard limits and the list of rentals started here live in `guard.json` (app storage).
- Lium needs an SSH public key for every rental. Every key saved on the owner's Lium account goes on new rentals; Account adds one. If the account also holds a key named "mobius-agent" whose private half is at /data/lium-agent/id_ed25519 on this Möbius, the agent connects with it.
- Top-ups stay on lium.io.
- Agent-first: the owner asks in an ordinary Möbius chat; `gpu-lab.md` (the app's skill) tells the agent how to rent, train and get a yes before spending. The app has no chat of its own. Keep the skill's template ids in step with `SETUPS` in domain.js.
- Training: the agent writes `runs/<id>.json`; on the machine `gpulab_status.py` writes progress; `watch-runs.py` copies it to `progress/<id>.json` every 2 minutes; `runs.js` joins them. `gpu.py` is the SSH client (Möbius has none), with paramiko from `requirements.lock`.
- Sign-up links use the referral URL (`SIGNUP_URL` in domain.js, repeated in the skill).
- Where things go: one hook per subject (`account.js`, `market.js`, `rentals.js`, `guard.js`, `runs.js`, `setup.js`), composed in `index.jsx`; `domain.js` is pure logic; `host.js` is everything taken from Möbius. Buttons are the `gx-btn` styles; other controls come from `ui/Controls.jsx`, dialogs from `ui/Overlays.jsx`. Reuse those before adding one.

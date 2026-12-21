# GPU Lab

Rent Lium GPUs from Möbius: live market (public Lium feed through the Möbius proxy), balance and rentals through the owner's `lium-api-key` in the key vault (the app never sees the key), rent with a price lock, auto-stop and an explicit confirmation, Jupyter in a new tab, end/extend, and per-rental GPU usage.

- Spending guard limits and the list of rentals started here live in `guard.json` (app storage).
- Lium needs an SSH public key for every rental. Every key saved on the owner's Lium account goes on new rentals; Account adds one. If the account also holds a key named "mobius-agent" whose private half is at /data/lium-agent/id_ed25519 on this Möbius, Use in chat tells the agent to connect with it.
- Top-ups stay on lium.io.

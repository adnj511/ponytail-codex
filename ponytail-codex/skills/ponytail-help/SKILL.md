---
name: ponytail-help
description: Explain Ponytail Codex commands, installation, intensity and limitations. Use when the user asks for help with this plugin.
---
# Help
- `$ponytail-codex:ponytail`: explicit core workflow; Codex can also select it by description.
- `/ponytail lite|full|ultra|off` or `stop ponytail`: standalone messages handled by trusted hooks where supported. Full is default; intensity is not model reasoning effort. `/ponytail default <mode>` saves the default if plugin data is writable. A bare `/ponytail` reports status or enables it if off. If slash input is intercepted, send `ponytail mode lite` or `ponytail mode default full` as an exact plain message. Persistent changes require trusted hooks. Off is advisory; disable the plugin in Codex settings to stop loading it.
- `$ponytail-codex:ponytail-review`: targeted read-only change review.
- `$ponytail-codex:ponytail-audit`: explicit read-only repository audit; broad scope can cost more usage.
- `$ponytail-codex:ponytail-debt`: list deferred shortcuts.
- `$ponytail-codex:ponytail-gain`: explain measurement limits and benchmark methodology.
No telemetry, automatic broad scans or background services. See README for install and trust. Do not promise account usage savings or claim settings changed without hook confirmation.

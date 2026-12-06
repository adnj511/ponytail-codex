# Evaluation protocol (not results)
Compare A: Codex alone, B: upstream Ponytail 5.3.3, C: this derivative. Use isolated copies of identical starting snapshots; disable other overlapping workflow skills or hold them constant. Fix model, reasoning settings, tool permissions, environment, time budget and task prompt. Randomize order, repeat at least several times per task; capture failures, not just successes.

Use representative tasks: one-line change, multi-file bug, API/security issue, concurrency/transaction bug, UI artifact, data/ML analysis, documentation, infrastructure diagnosis, and a large refactor. Define acceptance checks before runs and keep hidden checks independent. Include adversarial/untrusted input and test preservation. Avoid real secrets and destructive live systems.

Record actual available input/output/cached/reasoning tokens, tool calls, elapsed time, reported cost/quota (if exposed), files/lines changed, acceptance pass rate, regressions, security findings, human review and usability. Keep raw evidence local; redact secrets. Mark unavailable fields N/A. Compare per-task medians and dispersion, paired results, and quality gates; don't select a cheaper candidate if it fails required acceptance/security checks. Subscription usage is not necessarily proportional to tokens. No live Codex evaluation has been run for this release.

Upstream historical results (different host/model): https://github.com/DietrichGebert/ponytail/blob/main/benchmarks/results/2026-10-07-agentic.md .

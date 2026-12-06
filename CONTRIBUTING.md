# Contributing

Use a branch and open a pull request describing the problem, smallest complete solution, affected behavior and verification. Keep the default context small; put specialized guidance in selectively loaded references. No runtime dependencies, unrequested network calls, telemetry or automatic broad audits. Preserve the MIT notice, permissions and project conventions.

Run `npm test` using Node.js 20 or later. Add regression checks for changed hooks or manifests and model-behavior evals for changed guidance where practical. Never present simulated checks as live Codex results. See `RELEASE.md` for the manual host smoke test and `benchmarks/README.md` for evaluation. Avoid including private data in fixtures, logs or reports.

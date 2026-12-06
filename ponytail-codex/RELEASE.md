# Release checklist

This is a GitHub-distributed community plugin, not an approved listing in the OpenAI public directory.

1. Verify manifest and package versions, source URL, attribution, MIT license and changelog. Run `npm test`. Review the diff, including hidden directories. Check all CI jobs after pushing to a test branch.
2. For local testing, clone this repository, temporarily replace the marketplace entry's source with `{"source":"local","path":"./"}`, and add that local repository root as a marketplace. Use the desktop Plugins Directory to install, or CLI commands if available. Do not commit the temporary marketplace change.
3. On a supported Codex installation with Node.js on PATH, review and trust only the two bundled hooks. Start a fresh thread. Confirm session activation, `ponytail mode lite`, `ponytail mode off`, `ponytail mode full`, and the default preference. Restart/resume to check isolation and persistence. Invoke all six skills through the picker or supported namespace; verify review/audit/debt are read-only. Untrust hooks and confirm the explicit skills still work. Test with a path containing spaces and on Windows if supporting Windows.
4. Run representative model evaluations with a pinned model/settings; check correctness, security and usage separately. Do not claim measured gains until evidence exists. Record failures and limitations.
5. Restore the remote marketplace configuration, commit, push to the independent public repository, wait for CI to pass, tag `v1.0.0` and publish a GitHub release. Install from the published marketplace in a clean client and repeat the smoke test. Do not publish with unverified critical failures. Enable private vulnerability reporting in repository settings and consider branch protection.

Local tests validate package shape and simulated hook behavior only. They do not certify Codex runtime integration, model behavior, or quota reduction. Marketplace follows `main`; review updates before trusting changed hooks.

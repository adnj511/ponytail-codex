# Ponytail Codex v1.0.0

Independent Codex-focused derivative of [Ponytail](https://github.com/DietrichGebert/ponytail) 5.3.3 (source archive commit `ebd8654c2c627f721eb8f9c0d1bd4090a29f9e10`). Original author Dietrich Gebert; original MIT license retained. Not affiliated with OpenAI or the upstream author.

A compact default session policy and on-demand skill references adapt the workflow to task risk across software, research, data/AI, documents, design, infrastructure and other domains. Correctness, user requirements, security, reliability and accessibility take priority over saving usage. No automatic full-repo scan, network calls, telemetry, dependency installation, publishing or background worker. No guarantee of lower account usage.

## Install

Use a current Codex installation and Node.js 20+ (on PATH in the hook execution environment). Add the public GitHub marketplace:

```sh
codex plugin marketplace add adnj511/ponytail-codex
codex plugin add ponytail-codex@ponytail-codex
```

The marketplace follows the documented Git-source layout and tracks `main`. If your CLI does not expose `plugin add`, use the Codex desktop Plugins Directory to select the Ponytail Codex marketplace and install it. Check `codex plugin --help` for commands available in your version. Review the plugin's hooks in `/hooks` and trust only the reviewed definitions. Restart/open a new thread. If the host does not expose hooks, use the skill explicitly or copy the individual skill directories to your supported Codex skills location. Do not enable the original Ponytail simultaneously: duplicated guidance can waste context and conflict. To test an unpublished checkout, add the repository root as a local marketplace only after changing the marketplace source entry to a local path (`"source": "local", "path": "./"`); do not commit this temporary change. See `RELEASE.md`. No credentials are required by this package. See [official packaging documentation](https://developers.openai.com/plugins/build/plugins) and [skills documentation](https://developers.openai.com/plugins/concepts/skills).

## Use

- Default `full` mode: adaptive FAST/BALANCED/DEEP/CRITICAL workflows based on task risk. These are instruction-level workflows, not model/effort settings.
- Standalone `/ponytail lite|full|ultra|off`, `/ponytail default full`, `stop ponytail`. If slash commands are intercepted, send `ponytail mode lite`, `ponytail mode default full`, etc. as plain messages. Hooks process exact standalone commands only; ordinary prompts emit no additional context. Mode state is scoped to the hook session ID when the host provides writable plugin data. If unavailable, the hook reports that persistence is unavailable. `PONYTAIL_DEFAULT_MODE` overrides the saved default for new sessions. Explicit skill invocations remain available even when automatic guidance is off. Off is a model instruction, not a hard disable or security boundary. To fully disable the plugin, disable it in Codex settings and start a new thread.
- Codex explicit invocation: `$ponytail-codex:ponytail`, `$ponytail-codex:ponytail-review`, `$ponytail-codex:ponytail-audit`, `$ponytail-codex:ponytail-debt`, `$ponytail-codex:ponytail-gain`, `$ponytail-codex:ponytail-help`. If the UI uses a different namespace or slash command routing, select the skill from its picker or refer to it by name. Audit is opt-in and can consume more usage.

## Verification

`npm test` executes package/manifest and simulated hook tests using Node's built-in test runner. No dependencies required. These checks do not substitute for an actual Codex installation or model behavior eval. No measured token/usage results are claimed. See `benchmarks/README.md` for a comparison plan. The CI matrix is configured for Windows, macOS and Linux; hosted CI results are not bundled.

## Credits and changes from upstream

Created from [Ponytail by Dietrich Gebert](https://github.com/DietrichGebert/ponytail). See [CREDITS.md](CREDITS.md) and [LICENSE](LICENSE). The independent project uses its own neutral icon. See [SECURITY.md](SECURITY.md) for reporting and [PRIVACY.md](PRIVACY.md) for local data behavior.

Preserved the core minimal complete solution philosophy, intensity modes, read-only review/audit/debt skills and benchmark transparency. Replaced cross-host hooks with small Codex-only hooks, removed other host adapters, Claude band/dashboard and automatic repository mapping, removed foreign publishing pipelines and benchmark runners. Existing global upstream mode state is intentionally not migrated; this project uses its own plugin data. Session mode files contain only the mode, indexed by hashed session ID; no transcripts or prompts are stored. Old mode files can be removed manually from plugin data when no sessions need them.

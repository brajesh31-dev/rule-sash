# Verification and deployment

Run npm test at the root with Node 20+; the native test runner requires no outside package. Eight tests cover the ordered universe, known baseline counts and removal metric, fully covered and blank samples, all 1,296 individual ternary pattern/state checks, all 209,952 two-rule/output/state checks against an independent bitmask oracle plus every rule removal effect, immutable edit transitions and bounded history, invalid rules/actions and six-rule cap, and the exact canonical link/CSP/private package. The full URL is compared literally after extracting the single expected canonical attribute; dots in hostnames are not interpreted as wildcards.

Run node --check for the model, adapter and test source files. Source is written as readable multiline JavaScript, not a minified bundle.

The actual-browser fixture requires an approved existing Chrome-family executable and pinned test-only playwright@1.62.1. In a permitted environment install it without package scripts or a browser installer, set CHROMIUM_PATH to the existing executable and run npm run test:browser. The fixture serves only the site folder at /rule-sash/ through loopback and an ephemeral port. Missing executable is a failure, not a request to download one.

Eight journeys use widths 1280/768/390/320, each with standard and reduced motion. They assert real initial rule metrics and sixteen cases, conflict filter, keyboard case selection, exact trace, removal and undo, changed outcome and restored select focus, empty filtered result, reset, clean and blank presets, keyboard add, editing a Boolean condition, undo, agreeing duplicate and conflict, rule cap, undo from cap and no document overflow. Unexpected uncaught page errors fail ordinary journeys. Another journey intercepts a malformed catalogue response, verifies retry and recovery, then checks an actual HTTP 404. The recorded hosted verification is below; local model/static verification remains distinct from actual browser execution.

Pinned Pages runs model and browser checks before the static artifact upload. A separate deployment job is limited to the necessary Pages and identity permissions. A separate CodeQL workflow scans JS/TS and Actions. Full commit SHA pins are used. The artifact includes only public static site assets; no secret, account, package submission, license/release grant or backend.

Troubleshooting: serve over HTTP, not a local file URL. If loading fails, check catalogue.json and Retry. If the filter is empty, select All 16; global counts remain unchanged. A consistent overlap is not a conflict. A removed outcome-redundant rule may change status counts without changing label sets. Reset discards edit history; the app does not persist state. Do not enter real records or adapt this demonstration to actual policy, safety or access-control decisions.


## Recorded hosted baseline and live checks

The exact [source baseline dee24b3](https://github.com/brajesh31-dev/rule-sash/commit/dee24b3e480ffd7655d6206ce0f4b392813d3775) passed [Pages run 52339150188](https://github.com/brajesh31-dev/rule-sash/actions/runs/52339150188), including the native model/static test suite and actual-browser journeys described above, and [CodeQL run 52339150093](https://github.com/brajesh31-dev/rule-sash/actions/runs/52339150093). The model suite covers the 1,296 individual ternary pattern/state and 209,952 two-rule/output/state oracle checks, in addition to the removal comparisons and transition tests. Direct checks of all ten deployable static paths matched their exact expected bytes; an unknown route returned the custom HTTP 404.

The following independent direct live interaction checks were recorded. The four counts always follow order single matches / consistent overlaps / conflicts / unmatched states.

| Action | Observed result |
|---|---|
| Open initial Tangled swatches | 8 / 2 / 4 / 2; R3 outcome-redundant |
| Remove R3 | 10 / 0 / 4 / 2 |
| Undo removal | 8 / 2 / 4 / 2 |
| Change R2 rack to Indigo | 8 / 6 / 0 / 2 |
| Filter consistent overlap, select Swatch 11 | R1 and R3 match Indigo; R2 does not match (Dot) |
| Choose Two clear racks | 16 / 0 / 0 / 0 |

At the recorded security check, the CodeQL, malware, Dependabot and secret-scanning open alert lists were all zero. The repository was also observed with main-only branch configuration, zero open pull requests and issues, sixteen topics, Discussions, configured site and Pages Actions, branch cleanup, malware and dependency protections, secret/push protection and private vulnerability reporting.

These results describe the exact tested code baseline and observed public interface, not a guarantee of permanent alert or configuration status, exhaustive accessibility testing, policy correctness, security certification or actual decision-system fitness. No software distribution license, release, package registry or event participation is asserted. This documentation-only update preserves runtime, artwork, catalogue, tests and workflows byte-for-byte.

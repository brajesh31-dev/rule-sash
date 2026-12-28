# Rule Sash

![Indigo and ochre geometric woven sampler](site/sash.svg)

**A local logic laboratory with a fictional cloth rulebook.** Build small unordered rules, check all sixteen possible four-feature patterns and see exactly which patterns have no result, one match, repeated agreement or contradictory output. Edit a rule, remove it, undo a change and inspect the matching conditions. This is a finite educational model, not an automated decision system.

## Start the sample

Node 20+ runs the native model tests. The browser runtime requires no package, account or remote service. Serve the static folder over ordinary local HTTP.

```sh
npm test
python3 -m http.server 8080 --directory site
```

Open http://localhost:8080/. Direct file URLs are unsupported because the bundled catalogue is fetched over HTTP. The prepared actual-browser gate uses an existing Chrome-family executable; see [testing](docs/TESTING.md).

## Read the practice set

The invented swatches have four independent binary features: Stripe, Dot, Border and Raised. For an exercise every combination is possible, so there are exactly sixteen. The two output labels are fictional Indigo rack and Ochre rack; they have no actual inventory or human significance.

Each rule uses a conjunction of required features. Yes requires that feature present, No requires it absent, and Any ignores it. For a given swatch, all rules are considered, irrespective of order. Matching multiple rules with the same output is consistent overlap; matching both output labels is a conflict. No matching rule is a gap. The model never arbitrarily resolves a conflict or fills a gap.

The starting Tangled swatches set has four rules:

| Rule | Stripe | Dot | Border | Raised | Output |
|---|---|---|---|---|---|
| R1 | Yes | Any | Any | Any | Indigo |
| R2 | Any | Yes | Any | Any | Ochre |
| R3 | Yes | No | Yes | Any | Indigo |
| R4 | No | No | Yes | Any | Ochre |

The receipt contains eight single matches, two consistent overlaps, four conflicts and two gaps. Open the Conflict filter and select Swatch 13 (binary 1100). R1 and R2 both match and assign different rack labels. R3 specifically requires no dot, so it does not match. The trace lists every rule and its reason for missing a case.

### Edit, remove, undo

1. Select a Yes/No/Any condition or output menu. Counts and the case sampler update immediately; keyboard focus returns to the edited control.
2. Remove R3. It matches two cases, but both already have the Indigo label through R1. Its removal changes no assigned output set: two overlaps become single matches, with conflict and gap counts unchanged. Undo restores the rulebook. This is individual outcome redundancy, not a proof that all individually redundant rules can be removed together.
3. Change R2's output to Indigo. The four contradictions become agreeing overlaps. Filtering to Conflict now yields an explicit no-cases state rather than leaving stale results.
4. Switch to Two clear racks for a full-coverage, nonoverlapping pair, or Blank rulebook to see all sixteen gaps. Add a rule; an all-Any Indigo rule initially matches every case. Add a second identical rule for sixteen overlaps, then change its output to Ochre for sixteen conflicts.
5. The six-rule limit keeps editing and analysis bounded. Undo maintains up to twenty-four previous edit snapshots; Reset returns to the current named practice set, clearing undo history and filter. A new practice set is a fresh rulebook.

The global counts always describe all sixteen states, even when the visible sampler is filtered. A selected case uses a programmatic pressed state and a textual trace. The sampler visualizes features using four distinct pattern cues, but each case also gives a complete accessible label.

## Logic, not policy

```text
four binary features → 16 defined states
                            |
                    all matching rules
                    /       |        \
              no match   one label   two labels
                   |         |           |
                  gap  single/overlap  conflict
                            |
                  explicit per-case trace
                            |
              compare all outcomes after rule removal
```

An output-preserving removal means each case's set of labels stays exactly equal, not that the number of matching rules remains equal. The algorithm is exhaustive only within this finite fictional universe. It is not a classifier trained from data, formal verification of arbitrary programs, policy interpretation, eligibility evaluation, access control or actual inventory decision.

Inspired by the broad education and critical-thinking challenge in the official [ACM womENcourage 2025 hackathon](https://womencourage.acm.org/2025/index.php/join-the-hackathon/) brief. The project is independently authored and not a participant, entry, result, award or affiliated product. No event datasets, software, logos or participant material are incorporated. See [provenance](docs/PROVENANCE.md).

## Verified source preview

The [live rulebook](https://brajesh31-dev.github.io/rule-sash/) was checked at the exact [source baseline dee24b3](https://github.com/brajesh31-dev/rule-sash/commit/dee24b3e480ffd7655d6206ce0f4b392813d3775). [Pages verification](https://github.com/brajesh31-dev/rule-sash/actions/runs/52339150188) and [CodeQL](https://github.com/brajesh31-dev/rule-sash/actions/runs/52339150093) passed. All ten direct static paths matched the expected deployed bytes, and an unknown route returned the custom HTTP 404.

Actual live interaction recorded the default distribution of eight single matches, two consistent overlaps, four conflicts and two unmatched cases; R3 was identified as outcome-redundant. Removing R3 changed the distribution to 10/0/4/2, and Undo restored 8/2/4/2. Changing R2 to Indigo changed it to 8/6/0/2. Filtering consistent overlaps and selecting Swatch 11 displayed R1 and R3 matching Indigo and R2 failing Dot. The Two clear racks preset produced 16/0/0/0.

The recorded security review found zero open CodeQL, malware, Dependabot or secret-scanning alerts. These are verified point-in-time checks, not a comprehensive security or real decision-system certification. See [testing and verification](docs/TESTING.md) for details.

## Documentation and maintenance

- [Finite logic model and examples](docs/MODEL.md)
- [Fictional data and source provenance](docs/PROVENANCE.md)
- [Accessibility and keyboard interaction](docs/ACCESSIBILITY.md)
- [Verification and deployment](docs/TESTING.md)
- [Security and privacy](SECURITY.md)
- [Contributing](CONTRIBUTING.md)
- [Support](SUPPORT.md)
- [Rights notice](NOTICE.md)

No runtime dependencies, storage, personal data, arbitrary executable conditions, uploads, account or backend. Refresh clears local state. Source preview only; no separate reuse license, release or package-registry action is included.

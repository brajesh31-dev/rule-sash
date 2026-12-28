# Finite rulebook semantics

The universe is the Cartesian product of four independent Boolean features. For this invented exercise, every combination of Stripe, Dot, Border and Raised exists by construction. The sixteen states have IDs 0–15, using feature bits from most significant (Stripe) to least significant (Raised). Displayed swatch names use ID plus one. This numbering is not a sample ranking, weight, priority or physical property measurement.

## Matching and labels

A rule is an ID, an ordered vector of four values drawn from Any, Yes and No, and one output selected from Indigo or Ochre. Any matches either Boolean value. Yes and No match true and false respectively. The rule matches only when all four conditions match. Rules do not have priorities, stop conditions or fallback values. No input is evaluated as code.

For a state, collect the IDs of **all** matching rules, then obtain the set of their labels in a fixed display order. Assign one mutually exclusive status:

- Gap: no rule matches, so the output set is empty.
- Single: one rule matches and assigns one label.
- Overlap: multiple rules match, but all assign the same label.
- Conflict: both labels occur, regardless of how many matches there are.

Thus the four status counts sum to sixteen. Conflict is an explicit set of two possible labels, not an automatically selected output. Overlap is not inherently contradictory. The visual sampler and textual trace are derived from the same analysis object, and filtered cases are a subset of it. Filtering does not alter the global count.

## Rule metrics and removal

For each rule, collect the cases in which it matches. Hits is the size of that collection. Unique matches is the number of those cases where exactly one rule matches; conflicts is the number of matching cases that have both labels. To evaluate removal, calculate each case's output set in the original rulebook and after removing that one rule. Compare the sets literally in their fixed order. A rule is outcome-redundant when all sixteen sets are unchanged.

An outcome-redundant rule might still contribute to match count, explanation, overlap or editing history. The app does not promise that any set of individually removable rules can be deleted simultaneously. For example, two identical universal Indigo rules are each redundant individually; deleting both would create sixteen gaps. After each edit, redundancy is recomputed from the current rulebook.

## Baseline proof by elementary counting

R1 assigns Indigo to the eight striped patterns. R2 assigns Ochre to the eight dotted patterns. Four have both features, hence four conflicts. There are four striped but nondotted patterns. R3 requires Stripe, not Dot and Border, selecting two of those four; their existing Indigo output remains the same. Of the four patterns with neither Stripe nor Dot, R4 requires Border and assigns Ochre to two. The other two are gaps. The total distribution is 8 single, 2 overlap, 4 conflict, 2 gap.

Swatch 13 (displayed name 13, model ID 12, binary 1100) has Stripe and Dot, not Border or Raised. R1 and R2 match and assign both labels. R3 fails Dot and Border, and R4 fails Stripe, Dot and Border. Removing R3 turns both same-label overlaps into singles, so the distribution becomes 10/0/4/2. Its output sets are unchanged. Assigning Indigo to R2 in the original set instead turns all four conflicts into agreeing overlaps, leaving 8/6/0/2.

## Edit state

Initial state clones its practice set without preserving references to the catalogue. Add inserts an all-Any Indigo rule with the first unused numerical rule ID. Remove deletes exactly its identified rule. A condition or output edit changes one field, validated against its finite enumeration. A no-op returns unchanged state and does not consume history. Every real edit retains a clone of the prior rules, with a cap of 24 snapshots. Undo restores the latest snapshot. Reset and practice-set changes start fresh; the selected case and filter reset.

The model limits at most six rules and four conditions per rule. Invalid actions, unknown IDs, unknown values and duplicate IDs are rejected. The browser uses native finite choices so unsupported edits cannot normally be entered. The malformed catalogue path is handled separately.

## Independent oracle

The test oracle maps each ternary condition pattern to a required bitmask and value. A state matches when bitwise AND of the state ID and mask equals the required value. This is independent of the implementation's per-feature conjunction. The suite checks 81 patterns ×16 states =1,296 individual checks; 6,561 ordered pairs ×2 output relationships ×16 states =209,952 complete per-state checks, plus every rule's before/after output-set comparison. The two-output relationships are same or different; label order is fixed. Additional tests cover full coverage, empty rulebooks, redundant duplicates, history, validation and six-rule cap.

This finite algorithm is not evidence about real-world classification, arbitrary rules, uncertain or missing facts, policy correctness, predictive validity or security.

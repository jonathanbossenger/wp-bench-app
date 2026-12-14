# Test fixtures

## `results-sample.json`

A cut-down copy of a real wp-bench results file (`result_schema_version` 2.2, `scoring_version` 3.0) from a full `wp-core-v1` run of wp-bench commit `24ce243`.

- `metadata` is unchanged, so the file passes the submission eligibility rules (`reset_per_test`, `container_per_test`, no `continue_on_error`).
- 3 of the original 9 models are kept: `gpt-6.1-sol`, `gemini/gemini-4-argon`, `claude-sonnet-5-5`.
- Each model keeps 6 of its 350 `results[]`: two failures plus passes from different categories.
- Each model's `scores` block is **from the full run**, so it won't match what you'd compute from the 6 results kept here. Don't assert that scores can be recomputed from this file.

To test ineligible or incomplete runs, load this file in the test and change the field under test rather than adding near-duplicate fixtures.

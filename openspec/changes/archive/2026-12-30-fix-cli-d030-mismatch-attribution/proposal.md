# Proposal

## Why

Stage B showed that managed-source identity mismatch diagnostics identify the declaring catalog entry as the location. CLI-D030 requires the actual source location and a separate relationship context so readers can recognize when several entries are affected by the same source.

## What Changes

- Attribute each managed-source identity mismatch to the resolved source document and identify the declaring catalog entry as its context.
- Show both references on unsuppressed terminal details and retain both on suppressed JSON occurrences.

## Capabilities

### Modified Capabilities

- `assessment-reporting` — Specify observable attribution and visibility for managed-source identity mismatches under CLI-D030.

## Impact

The finding model, mismatch reporting, terminal renderer and regression tests change. The existing report schema already defines optional generic `location` and `context` properties. Report consumers that used the old mismatch location as the catalog entry should use `context.path`. Diagnostic definitions, policy and assessment rules remain governed by their existing requirements.

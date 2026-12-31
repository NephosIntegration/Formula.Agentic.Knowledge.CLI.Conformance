# Design

## Context

The forward assessment already resolves and authorizes the source path before comparing identities. The diagnostic pipeline carries a generic artifact reference as the location. The versioned report schema also accepts a generic artifact reference as optional context.

## Approach

Extend the internal finding with optional context. Construct the mismatch location from the resolved source using the existing safe base-relative path formatter. Use the established catalog entry reference as context. Existing path disclosure restrictions apply independently to both references.

Copy both references into the evaluated occurrence, where suppression still uses the diagnostic definition and effective policy. The terminal renderer can then present the same source and catalog paths from that occurrence. Source discovery, identity matching and reverse reconciliation keep their existing inputs.

## Compatibility

Report version `0.1.0-draft.1` already accepts this shape. Consumers reading a catalog entry from the old mismatch `location.path` should use `context.path`. Other findings stay on their existing attribution paths.

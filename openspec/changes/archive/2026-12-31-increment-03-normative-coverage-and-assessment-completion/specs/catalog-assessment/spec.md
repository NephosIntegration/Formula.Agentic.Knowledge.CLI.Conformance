# Catalog assessment delta

## ADDED Requirements

### Requirement: Source selection declaration

The CLI SHALL validate an optional `source.selection` under the applicable pinned canonical source schema for managed and unmanaged declarations. It SHALL treat valid selection text as opaque and SHALL NOT require passage verification for selected-base completion. It SHALL preserve independently applicable destination, identity and reverse-integrity assessment.

#### Scenario: SEL-001 Opaque managed and unmanaged selections

- **GIVEN** a valid local base contains a local managed source with a matching identity and an unmanaged declaration with no applicable source-identity check
- **AND** both declarations contain nonempty strings with source-specific selections
- **WHEN** the CLI assesses the base
- **THEN** the declarations pass the selection structure check and passage verification is disclosed as outside scope
- **AND** both terminal and JSON disclose the unverified passage scope once without a selection-interpretation evidence gap
- **AND** 03A preserves conservative incomplete reporting; the final completion target remains deferred to 03B
- **AND** it neither reads a body for the selection nor claims the passage was found

#### Scenario: SEL-002 Invalid selection structure

- **GIVEN** managed and unmanaged declarations contain an empty string, boolean, mapping or list in `source.selection`
- **WHEN** the CLI applies the pinned source schemas
- **THEN** it reports established catalog violations for those values
- **AND** a reliably assessable managed destination and identity still supply independent forward evidence
- **AND** an invalid managed relationship does not qualify as a reverse designation

#### Scenario: SEL-003 Opaque selection and independent source findings

- **GIVEN** one managed declaration has opaque selection text and an unavailable destination
- **AND** a different managed declaration has opaque selection text and a confirmed identity mismatch
- **WHEN** the CLI assesses the base
- **THEN** it retains the first destination's evidence gap and the second source's mismatch and catalog context
- **AND** source-selection interpretation creates no completion blocker

### Requirement: Evidence-scoped local relationship assessment

The CLI SHALL distinguish confirmed declaration violations, applicable local evidence it cannot establish and unrequested destination assessment. It SHALL assess applicable local relationship facts using the authorized selected catalog and manifest, and SHALL preserve explicit qualification and authorization requirements.

#### Scenario: CAT-013 External target declaration with established continuity

- **GIVEN** a reference has a valid qualified address for another base and the encoded unit identity matches its entry
- **WHEN** the CLI assesses the selected base with external destination retrieval outside scope
- **THEN** it establishes local declaration continuity and leaves destination verification outside the requested assessment
- **AND** it performs no external retrieval and does not block completion solely for that target

#### Scenario: CAT-014 Invalid local structure with independent relationship evidence

- **GIVEN** one address is malformed and the catalog still supplies reliable evidence for a separate advertised membership or managed relationship
- **WHEN** the CLI assesses both
- **THEN** it reports the malformed address and retains the independent local result

#### Scenario: CAT-015 Same-base address with a direct hint

- **GIVEN** a redirect declares a valid non-registry-qualified address naming the selected base and preserving the entry's unit identity
- **AND** the operator has not requested target resolution
- **WHEN** the CLI assesses the entry and any established local manifest-file hint
- **THEN** it checks continuity and the applicable declaration and locator rules
- **AND** a matching declaration does not establish destination verification or require a separate target-existence scan

#### Scenario: CAT-016 Unmanaged declaration has no managed identity obligation

- **GIVEN** a canonical unmanaged entry uses a provider-native location and omits the managed source ID
- **WHEN** the CLI assesses the declaration
- **THEN** it checks the unmanaged schema without guessing a local path or retrieving the resource
- **AND** it requires neither managed identity nor OKF representation at the destination

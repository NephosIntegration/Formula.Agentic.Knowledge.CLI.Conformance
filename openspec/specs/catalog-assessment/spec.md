# catalog-assessment Specification

## Purpose

Define bounded catalog discovery, selected-base membership, and locally determinable catalog relationships.

## Requirements

### Requirement: Bounded catalog discovery

The CLI SHALL resolve the supported manifest-relative catalog locator under pinned FAK §§5.1–5.2. It SHALL enumerate only exact eligible paths in authorized scope and inside the actual catalog root. It SHALL exclude known manifest and registry artifacts independently of catalog markers. It SHALL check resolved indirection before descent and stop on active-path cycles. It SHALL distinguish proven catalog absence or invalidity from inconclusive evidence and disclose incomplete discovery.

#### Scenario: CAT-001 Flat split and deep layouts

- **GIVEN** equivalent bases declare `.`, `catalog/` and `metadata/deep/catalog`, with a marked entry below each declared root
- **WHEN** the operator assesses each selected base
- **THEN** the entry is assessed in each layout and the layout itself causes no violation
- **AND** entries exclusively outside a declared split or deep catalog are excluded from catalog participation

#### Scenario: CAT-002 Exact filename eligibility and participation

- **GIVEN** eligible and excluded paths contain marked entries with distinguishable test findings, alongside an unmarked concept and an index link
- **WHEN** the CLI discovers the catalog
- **THEN** it assesses `entry.md`, `Index.md` and `Log.md` in scope independently of the host's case matching
- **AND** it excludes `entry.MD`, exact `index.md` and `log.md`, and dot-prefixed files and subtrees
- **AND** the unmarked concept and index link do not establish participation

#### Scenario: CAT-003 Absent catalog versus unavailable evidence

- **GIVEN** separate bases declare a missing directory, a regular file instead of a directory, a differently spelled route, and a route whose exact spelling or access cannot reliably be observed
- **WHEN** their catalog declarations are assessed
- **THEN** confirmed absence or a wrong destination kind is reported as an invalid catalog relationship
- **AND** a different spelling is not silently substituted
- **AND** inconclusive spelling or access leaves dependent work unconfirmed and does not trigger alternate base selection

#### Scenario: CAT-004 Indirection stays within eligible discovery

- **GIVEN** a catalog link or junction points to an eligible descendant, and other routes point outside the actual catalog, into a dot-prefixed subtree, to an unavailable target, or back onto the active descent path
- **WHEN** the CLI discovers the catalog
- **THEN** it can assess eligible in-scope content through the first route, subject to the same limits
- **AND** the excluded destinations are not admitted or read through discovery, cycles stop, and unavailable required evidence is disclosed
- **AND** the cycle alone does not cause a structural violation

### Requirement: Selected-base membership at independent boundaries

The CLI SHALL use reliable declaration, identity and boundary evidence to exclude established independent subtrees from selected-base inventory and validation. It SHALL omit child-conformance checks and child-internal findings. Unknown membership or actual catalog containment SHALL leave affected work unconfirmed. Physical nesting and a conventional filename are insufficient evidence of membership.

#### Scenario: CAT-005 Overlapping catalog and independent subtree

- **GIVEN** the selected catalog is `.` and includes routes into a reliably established independent root containing a malformed entry and another nested base
- **WHEN** the parent base is assessed
- **THEN** selected-base discovery stops at the independent boundary, including an alias into it
- **AND** no child entries or sources are assessed as parent members and no child-internal diagnostics are emitted

#### Scenario: CAT-006 Invalid or unmarked boundary declaration

- **GIVEN** one descendant declaration reliably establishes a distinct base and its boundary despite an unrelated invalid field, and another conventional `knowledge.md` is reliably unmarked
- **WHEN** the parent is assessed
- **THEN** the first subtree is excluded without child validation
- **AND** the second document supplies no boundary, leaving the CLI to use other reliable evidence

#### Scenario: CAT-007 Unavailable boundary or uncertain actual catalog containment

- **GIVEN** a plausible child marker is denied, malformed beyond reliable classification, or has ambiguous identity or root evidence
- **AND** a required declared catalog route cannot be established as actually contained in selected scope
- **WHEN** the parent is assessed
- **THEN** the CLI claims neither parent ownership nor verified child exclusion from the uncertain marker
- **AND** it leaves the dependent catalog work unconfirmed without traversing the unverified destination
- **AND** separately established boundaries and findings remain reportable

### Requirement: Participating catalog records and local relationships

The CLI SHALL assess eligible marked entries under pinned frontmatter, envelope and schema rules. It SHALL report established duplicate unit identities and local reference or redirect discontinuity. It SHALL check advertised local IDs for canonical or reference eligibility. It SHALL require sufficient evidence for absence and disclose gaps in dependent checks.

#### Scenario: CAT-008 Invalid marked entries and independent facts

- **GIVEN** a marked entry has the wrong native type and another entry has malformed relevant shape
- **AND** reliably observed entries elsewhere repeat a unit identity across roles using different descriptors
- **WHEN** entries are assessed
- **THEN** the marked violations and observed duplicate identity are reported independently
- **AND** a blocked relationship check stays unconfirmed

#### Scenario: CAT-009 Reference or redirect continuity without retrieval

- **GIVEN** a reference or redirect contains a valid qualified address whose once-decoded unit identity differs from the entry identity
- **WHEN** the declaration is assessed
- **THEN** the CLI reports the continuity violation without visiting the target

#### Scenario: CAT-010 Advertised eligibility survives unrelated unavailability

- **GIVEN** the manifest advertises one known eligible canonical or reference unit and a different unit only observed as a redirect
- **WHEN** the CLI inspects the catalog with and without a gap that could obscure an eligible entry for the second unit
- **THEN** the first local eligibility check is established in both runs even if its dependency is unavailable
- **AND** the second fails when absence is established and remains unconfirmed when the gap could supply an eligible entry

#### Scenario: CAT-011 A missing installed schema leaves independent facts available

- **GIVEN** an installed CLI can verify its catalog schema but cannot verify its manifest or managed-source schema
- **AND** a catalog designation and the inspected source provide reliably different source identities
- **WHEN** the CLI assesses the selected base
- **THEN** it discloses the schema availability gap and retains the independently established identity violation
- **AND** it does not fetch a replacement schema

#### Scenario: CAT-012 Established manifest and registry artifacts remain outside catalog assessment

- **GIVEN** the selected scope contains the manifest and an exact registry route with reliable registry-role metadata
- **AND** both carry a catalog marker, while unrelated eligible catalog records use the same basenames
- **WHEN** the CLI discovers the catalog
- **THEN** the established manifest and registry artifacts are excluded, including supported aliases to them
- **AND** the unrelated catalog records remain eligible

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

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

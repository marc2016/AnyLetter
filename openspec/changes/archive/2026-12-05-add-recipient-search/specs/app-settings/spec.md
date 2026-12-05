## ADDED Requirements

### Requirement: Online address search setting
The settings view SHALL contain a switch for the online recipient address search, off by default, with a hint that search text is sent to photon.komoot.io when enabled and that previous recipients are always suggested offline.

#### Scenario: User enables online address search
- **WHEN** the user turns on the online address search switch
- **THEN** the setting is stored locally and the recipient search includes online address suggestions

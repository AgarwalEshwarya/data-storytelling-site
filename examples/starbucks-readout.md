# Starbucks Q4 FY2024: A higher ticket only partly offset fewer U.S. comparable transactions
SUPPLIED DATA
Audience: Executive Leadership & Commercial Analytics
Question: What accounts for the change in Modeled U.S. comparable sales index?
Source: supplied://examples/starbucks/input.json
SHA-256: d20e9e305d2a0404c34eb3a3603be0653486d1d05fa0a0e45e4219907187bf0c

## Findings
- Modeled U.S. comparable sales index moved from 1,000 index points in Q4 FY2023 to 936 index points in Q4 FY2024.
- Comparable transactions index made the largest contribution by magnitude (-102 index points).

## Evidence Inventory
- **root-baseline**: 1000 index points (Illustrative comparison base set to 1,000; status: verified)
- **root-current**: 936 index points (1,000 × 0.90 × 1.04; status: verified)
- **root-delta**: -64 index points (root_current - root_baseline; status: verified)
- **contrib-comp_transactions**: -102 index points (shapley_factor_attribution(comp_transactions); status: verified)
- **contrib-average_ticket**: 38 index points (shapley_factor_attribution(average_ticket); status: verified)

## Causality & Methodological Boundaries
- The baseline of 1,000 is an illustrative scale. Applying the rounded transaction and ticket changes gives a modeled decline of 6.4%, distinct from the reported comparable sales figure.
- Companywide net revenue declined 3.2% to $9,074.0 million from $9,373.6 million. Companywide GAAP operating margin fell to 14.4% from 18.2%. These cover a broader population than U.S. comparable stores.
- Accounting identities are not causal models.
- Factor changes do not imply intervention efficacy without experimental design.

Review: numerical passed; visual not_checked; analytical needs_human_review

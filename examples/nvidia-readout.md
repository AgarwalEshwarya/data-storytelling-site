# NVIDIA Q2 FY2025: Prior Guidance Delivery and Hyper-Scale Concentration
SUPPLIED DATA
Audience: Executive Leadership & Commercial Analytics
Question: What accounts for the change in Total Revenue?
Source: https://www.sec.gov/ix?doc=/Archives/edgar/data/1045810/000104581024000084/nvda-20240728.htm
SHA-256: 676e7bb7452e8b636324ebbf700d11ca16ca804a07fba4a0022c7c6c30b485b5

## Findings
- Total Revenue moved from 13,507,000,000 to 30,040,000,000 (delta: 16,533,000,000 USD).
- Driver decomposition reveals underlying movements across factors.

## Evidence Inventory
- **root-baseline**: 13507000000 USD (root_baseline_value; status: verified)
- **root-current**: 30040000000 USD (root_current_value; status: verified)
- **root-delta**: 16533000000 USD (root_current - root_baseline; status: verified)
- **contrib-data_center**: 15949000000 USD (shapley_factor_attribution(data_center); status: verified)
- **contrib-gaming**: 394000000 USD (shapley_factor_attribution(gaming); status: verified)
- **contrib-professional_visualization**: 75000000 USD (shapley_factor_attribution(professional_visualization); status: verified)
- **contrib-automotive**: 93000000 USD (shapley_factor_attribution(automotive); status: verified)
- **contrib-oem_and_other**: 22000000 USD (shapley_factor_attribution(oem_and_other); status: verified)

## Causality & Methodological Boundaries
- Accounting identities are not causal models.
- Factor changes do not imply intervention efficacy without experimental design.

Review: numerical passed; visual not_checked; analytical needs_human_review

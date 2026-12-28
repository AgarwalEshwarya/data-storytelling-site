# Conversion change: mix and segment rates

SYNTHETIC EXAMPLE

Audience: Readers familiar with conversion rates

Question: How much of the aggregate conversion change reflects segment mix versus segment rates?

Decision: Determine what the aggregate change supports before selecting an intervention

Source: supplied://examples/showcases/subscription-funnel-mix/data.csv

Snapshot SHA-256: 8e9af70cee771992cef41079b318512e7382051f6fd07adf38ebcdfa8c39f6eb

Scope: 2026-01 versus 2026-02; Visitors partitioned by segment

Aggregate conversion moved from 5.6% in 2026-01 to 5.3% in 2026-02, a change of -0.3 pp.

Neither segment’s conversion rate changed. Enterprise: 8% to 8%; SelfServe: 5% to 5%.

Holding each segment’s earlier conversion rate fixed, changing the visitor mix accounts for -0.3 pp. Changes in segment rates account for 0 pp, weighted by the later visitor mix. Together, the change is -0.3 pp.

Arithmetic decomposition does not identify why the population or segment rates changed, or the impact of an intervention.

Hold funnel or product rollbacks on this headline alone—no segment’s own rate fell (mix -0.3 pp; within 0 pp). Check why Enterprise’s share of visitors fell from 20% to 10% and verify traffic sources and tracking comparability before intervening. Revisit if a segment’s own rate falls or acquisition cost worsens at comparable tracking. Arithmetic decomposition does not identify why the population or segment rates changed, or the impact of an intervention.

Review: numerical passed; visual not_checked; analytical needs_human_review

Caveats: Synthetic example; these are not company results. Decomposition is arithmetic and does not establish causality.

## Evidence

baseline.visitors: 100000 count; sum(visitors) where period=2026-01; status=verified

baseline.conversions: 5600 count; sum(conversions) where period=2026-01; status=verified

baseline.rate: 0.056 rate; sum(conversions) / sum(visitors); status=verified

comparison.visitors: 100000 count; sum(visitors) where period=2026-02; status=verified

comparison.conversions: 5300 count; sum(conversions) where period=2026-02; status=verified

comparison.rate: 0.053 rate; sum(conversions) / sum(visitors); status=verified

segment0.baseline.rate: 0.08 rate; conversions / visitors where period=2026-01 and segment="Enterprise"; status=verified

segment0.baseline.share: 0.2 share; segment visitors / period visitors where period=2026-01 and segment="Enterprise"; status=verified

segment0.comparison.rate: 0.08 rate; conversions / visitors where period=2026-02 and segment="Enterprise"; status=verified

segment0.comparison.share: 0.1 share; segment visitors / period visitors where period=2026-02 and segment="Enterprise"; status=verified

segment0.mix: -0.008 rate_change; (comparison share - baseline share) * baseline rate; status=verified

segment0.within: 0 rate_change; comparison share * (comparison rate - baseline rate); status=verified

segment1.baseline.rate: 0.05 rate; conversions / visitors where period=2026-01 and segment="SelfServe"; status=verified

segment1.baseline.share: 0.8 share; segment visitors / period visitors where period=2026-01 and segment="SelfServe"; status=verified

segment1.comparison.rate: 0.05 rate; conversions / visitors where period=2026-02 and segment="SelfServe"; status=verified

segment1.comparison.share: 0.9 share; segment visitors / period visitors where period=2026-02 and segment="SelfServe"; status=verified

segment1.mix: 0.004999999999999999 rate_change; (comparison share - baseline share) * baseline rate; status=verified

segment1.within: 0 rate_change; comparison share * (comparison rate - baseline rate); status=verified

change.rate: -0.0030000000000000027 rate_change; comparison rate - baseline rate; status=verified

change.relative: -0.05357142857142862 relative_change; (comparison rate - baseline rate) / baseline rate; status=verified

change.mix: -0.003000000000000001 rate_change; sum(segment mix contributions); status=verified

change.within: 0 rate_change; sum(segment within contributions); status=verified

change.residual: -1.734723475976807e-18 rate_change; observed change - mix contribution - within contribution; status=verified

evidence.limit: Arithmetic decomposition does not identify why the population or segment rates changed, or the impact of an intervention. text; No causal design supplied; status=verified

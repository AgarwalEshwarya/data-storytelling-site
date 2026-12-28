# Storyboard: Conversion fell even though both segment rates held steady

SYNTHETIC EXAMPLE

Audience: Product and Growth Analytics Leadership

Question: How did conversion drop from 5.6% to 5.3% when neither segment’s conversion rate changed?

Decision: Direct analytics investigation to acquisition channel mix rather than onboarding checkout redesign

## 0–8s: Overall conversion fell -0.3 pp

Question: How did overall conversion change between January and February?

Aggregate conversion moved from 5.6% in 2026-01 to 5.3% in 2026-02, a change of -0.3 pp.

Visual: composed (annotated_hero); evidence: baseline.rate, comparison.rate, change.rate, baseline.visitors

Narration: Aggregate conversion moved from 5.6% in 2026-01 to 5.3% in 2026-02, a change of -0.3 pp.

Alternative: Aggregate conversion moved from 5.6% in 2026-01 to 5.3% in 2026-02, a change of -0.3 pp.

Caveats: Synthetic example; these are not company results. Decomposition is arithmetic and does not establish causality.

## 8–16s: Both segment conversion rates held steady

Question: Did conversion deteriorate within the observed segments?

Neither segment’s conversion rate changed: Enterprise remained at 8% and Self-serve remained at 5%.

Visual: segments; evidence: segment0.baseline.rate, segment0.comparison.rate, segment1.baseline.rate, segment1.comparison.rate

Narration: Neither segment’s conversion rate changed: Enterprise remained at 8% and Self-serve remained at 5%.

Alternative: Neither segment’s conversion rate changed: Enterprise remained at 8% and Self-serve remained at 5%.

Caveats: Synthetic example; these are not company results. Decomposition is arithmetic and does not establish causality.

## 16–24s: The lower-rate segment became a larger share

Question: What reconciles the aggregate drop with flat segment rates?

Self-serve visitors expanded from 80% to 90% of total traffic, shifting weight into the lower-converting 5% segment.

Visual: composed (hero_with_panel); evidence: segment0.baseline.share, segment0.comparison.share, segment1.baseline.share, segment1.comparison.share, segment1.baseline.rate, segment0.baseline.rate, segment0.comparison.rate, segment1.comparison.rate

Narration: Holding each segment’s earlier conversion rate fixed, changing the visitor mix accounts for -0.3 pp. Changes in segment rates account for 0 pp, weighted by the later visitor mix. Together, the change is -0.3 pp.

Segment conversion: Enterprise: 8% to 8%; Self-serve: 5% to 5%.

Alternative: Holding each segment’s earlier conversion rate fixed, changing the visitor mix accounts for -0.3 pp. Changes in segment rates account for 0 pp, weighted by the later visitor mix. Together, the change is -0.3 pp.

Caveats: Synthetic example; these are not company results. Decomposition is arithmetic and does not establish causality.

## 24–32s: Mix shift accounts for the full -0.3 pp decline

Question: How much did each component contribute to the change?

Holding each segment’s earlier conversion rate fixed, changing the visitor mix accounts for -0.3 pp. Changes in segment rates account for 0 pp, weighted by the later visitor mix. Together, the change is -0.3 pp.

Visual: scorecard; evidence: change.mix, change.within, change.rate

Narration: Holding each segment’s earlier conversion rate fixed, changing the visitor mix accounts for -0.3 pp. Changes in segment rates account for 0 pp, weighted by the later visitor mix. Together, the change is -0.3 pp.

Alternative: Holding each segment’s earlier conversion rate fixed, changing the visitor mix accounts for -0.3 pp. Changes in segment rates account for 0 pp, weighted by the later visitor mix. Together, the change is -0.3 pp.

Caveats: Synthetic example; these are not company results. Decomposition is arithmetic and does not establish causality.

## 32–40s: Investigate mix drivers before choosing an intervention

Question: What action does this evidence support?

Arithmetic explanation is established: the visitor mix shifted toward self-serve. The underlying cause of the traffic shift and the impact of checkout interventions remain unobserved.

Visual: limitation; evidence: evidence.limit

Narration: Investigate acquisition channels, eligibility rules, and marketing context before choosing an intervention. Arithmetic decomposition does not identify why the population or segment rates changed, or the impact of an intervention.

Alternative: Investigate acquisition channels, eligibility rules, and marketing context before choosing an intervention. Arithmetic decomposition does not identify why the population or segment rates changed, or the impact of an intervention.

Caveats: Synthetic example; these are not company results. Decomposition is arithmetic and does not establish causality. Arithmetic decomposition does not establish causality or intervention impact.

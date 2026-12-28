# Chart Atlas

## Start with the decision

Name the audience, question, population, unit, comparison and time window. Check completeness and whether components are additive. A matching header is the first test. The meaning of each measure determines whether the chart is appropriate.

| Reader’s task | Start here | Check before drawing |
|---|---|---|
| Compare categories | Ranked bars, Cleveland dot plot, Pareto chart | Use a common unit and one row per category. Use a forest plot when the uncertainty matters. |
| Track a trend | Multi-line chart, Small multiples, Indexed lines | Order periods explicitly. Preserve missing observations and avoid connecting across gaps. |
| Explain a change | Waterfall, Dumbbell chart, Slope chart | Use pairs for matched groups. Use a waterfall only for additive contributions that reconcile. |
| Show the mix | 100% stacked columns, Stacked area, Marimekko, Donut, Waffle chart | Define the whole. Keep parts exclusive and exhaustive. Prefer stacked shares for mix over time. |
| Check variation | Histogram, Box plot, Violin plot, Cumulative distribution | Use raw observations. Compare quantiles before choosing a smoothing method. |
| Find a relationship | Scatterplot, Density contours, Connected scatterplot | Check that x and y describe the same observation. Associations alone cannot establish cause. |
| Trace a flow | Sankey, Directed chord, Arc diagram | Use source and destination pairs with the same unit. Total links may count a person more than once. |
| Explore a hierarchy | Treemap, Sunburst, Tidy tree | Choose a unique parent for each item. Use a tree for structure and treemap for quantity. |
| Spot patterns | Heatmap, Calendar heatmap, Bubble matrix | Blank cells are unknown. Check the grain and comparability of every row and column. |
| Map places | Choropleth, Proportional symbol map, Spike map | Use percentages for filled regions and symbols for totals. Verify codes and coordinate order. |

## Match the audience

For executives, lead with the decision and one quantified finding. Prefer position and direct labels for close comparisons. For analysts, retain the denominator, range, source rows and limitations. For presenters, introduce the reading order before the conclusion. An unfamiliar chart earns its place when it reveals something a simpler alternative obscures.

## Input and output

Use plain decimal numbers and one header row. Supply 1–500 rows, with narrower limits for some views. Keep ordered series chronological. The first appearance of each period defines its order. A complete zero and an unknown observation have different meanings. For the CSV format of any view run node atlas.mjs sample ID. A compatible schema does not guarantee comparable units or sound interpretation.

## Rank

### Ranked bars (bar)

Which channel brings the most orders? Sort a handful of comparable categories by magnitude.

Compare bar ends on a common zero baseline. Do not sort an ordered sequence such as funnel stages.

Columns required are label, value. Compare with Cleveland dot plot if its input conditions hold.

### Cleveland dot plot (dot-plot)

Which channels are almost tied? Compare closely spaced values on one position scale.

Read horizontal position. Each row represents one category. A difference smaller than measurement error is not a reliable rank.

Columns required are label, value. Compare with Ranked bars if its input conditions hold.

### Diverging bars (diverging-bar)

Which teams beat or missed plan? Show signed gaps around a meaningful zero.

Orange extends below zero and green extends above it. Avoid centring raw totals on an arbitrary average.

Columns required are label, value. Compare with Waterfall if its input conditions hold.

### Pareto chart (pareto)

Where do most orders come from? Find the smallest set accounting for most of a nonnegative total.

The bars rank amounts on the left axis. The orange line accumulates share on the right. Do not add overlapping populations or percentages.

Columns required are label, value. Compare with Ranked bars if its input conditions hold.

### Forest plot (interval)

Which estimates are most precise? Display comparable point estimates and supplied uncertainty bounds.

Each dot is an estimate and the line spans its lower and upper limits. Overlapping intervals alone are not a test of a difference. State how bounds were calculated.

Columns required are label, low, value, high. Compare with Cleveland dot plot after adapting the fields.

## Change

### Waterfall (waterfall)

What drove the net change? Reconcile mutually exclusive signed contributions in business order.

Each step starts at the previous endpoint. The dark bar is the net sum. Use only additive amounts in the same unit. The opening balance is zero.

Columns required are label, value. Compare with Diverging bars if its input conditions hold.

### Slope chart (slope)

Which markets changed direction after launch? Follow a small set of matched groups between two comparable snapshots.

Each connector links the same group. Its direction shows the sign of the change. Crossings can obscure groups. Two observations cannot establish a trend or a cause.

Columns required are label, before, after. Compare with Dumbbell chart if its input conditions hold.

### Dumbbell chart (dumbbell)

Where is the widest before-and-after gap? Compare paired values in the same units across several named groups.

Read positions on the common scale. The distance between the dots is the absolute gap. A short gap may be within uncertainty. This view does not establish statistical significance.

Columns required are label, before, after. Compare with Diverging change bars if its input conditions hold.

### Grouped bars (grouped-bar)

How large were regional sales in each period? Compare two absolute quantities per group using a shared zero baseline.

Bar lengths show signed levels measured from zero, with a pair for each market. Small differences are hard to compare when totals are large. Use a change chart.

Columns required are label, before, after. Compare with Dumbbell chart if its input conditions hold.

### Diverging change bars (change-bars)

Where did sales rise or fall most? Compare absolute changes in a common unit, centred on zero.

After minus before. Negative changes extend left and positive changes right. The chart hides starting levels. Differences in rates are points rather than relative changes.

Columns required are label, before, after. Compare with Grouped bars if its input conditions hold.

### Connected scatterplot (connected-scatter)

How did spend and sales move together over time? Follow two continuous measures for one entity. Supply observations in chronological order.

Each point pairs X and Y for one period. Arrows trace the sequence from start to end. Crossing paths can hide sequence. A loop does not imply causation. Reshape to series for a time view.

Columns required are period, x, y. Compare with Multi-line chart after adapting the fields.

## Composition

### Donut (donut)

How is the order mix split? Show a few distinct parts of one total while keeping the total visible.

Arc length encodes share of the total shown in the middle. Avoid many tiny slices or comparing similar shares.

Columns required are label, value. Compare with Ranked bars if its input conditions hold.

### Waffle chart (waffle)

How many orders in every hundred come from each channel? Give a rounded, human-scale picture of a composition.

Each tile is one percentage point, apportioned by largest remainder. Tiny shares can disappear after rounding. Use bars for precision.

Columns required are label, value. Compare with Donut if its input conditions hold.

### Radial bars (radial-bar)

How large are categories in a repeating cycle? Emphasise a cycle such as days of the week in natural order.

Compare wedge areas from the inner baseline in clockwise order. Circular positions are harder to rank. Do not imply a cycle for nominal labels.

Columns required are label, value. Compare with Ranked bars if its input conditions hold.

### Marimekko (mosaic)

Which channel combines scale with a strong annual mix? Compare total size and internal composition together for a small cross-tabulation.

Width is column total. Height is share within the column. Area is the amount. Do not use rates or overlapping categories. Thin columns obscure differences.

Columns required are row, column, value. Compare with Heatmap if its input conditions hold.

## Distribution

### Histogram (histogram)

Where do response times cluster? Count raw observations inside equal-width intervals. Groups are pooled.

Horizontal position is the observed value. Bar height counts observations. Do not feed in pre-aggregated means. Bin width affects apparent peaks.

Columns required are group, value. Compare with Cumulative distribution if its input conditions hold.

### Box plot (box-plot)

Which platforms have the widest spread? Compare medians, quartiles and unusual observations by group.

Boxes span the middle half. Whiskers stop at observed values inside 1.5 IQR fences. A box can hide several peaks. Do not treat flagged points as mistakes.

Columns required are group, value. Compare with Violin plot if its input conditions hold.

### Violin plot (violin)

Are there two distinct clusters within a group? Compare smoothed distribution shapes for sufficiently populated groups.

Width reflects relative density on a shared scale. Each dot marks the median. Avoid tiny groups. Smoothing can invent or obscure peaks.

Columns required are group, value. Compare with Box plot if its input conditions hold.

### Ridgeline plot (ridgeline)

How does the typical wait shift across channels? Compare the shape and location of several distributions in natural order.

Each ridge is a smoothed distribution. The horizontal scale is shared. Keep the same units and bandwidth. Density is not sample size.

Columns required are group, value. Compare with Violin plot if its input conditions hold.

### Cumulative distribution (ecdf)

What fraction of visits meet a threshold? Read percentiles or threshold attainment without bins.

At any x, height is the fraction at or below that value within the group. A curve hides individual timing and does not show uncertainty.

Columns required are group, value. Compare with Histogram if its input conditions hold.

### Strip plot (strip)

Which groups have extreme individual observations? Keep individual cases visible when samples are modest.

Read each dot horizontally within its row. Vertical offsets separate cases. Vertical jitter has no numerical meaning. Overplotting can hide repeats.

Columns required are group, value. Compare with Box plot if its input conditions hold.

## Relationship

### Scatterplot (scatter)

Do two measures move together across markets? Explore association between two numeric measures on the same units of observation.

Each point is one labelled observation with x horizontal and y vertical. Do not infer cause or ignore subgroup effects.

Columns required are label, x, y. Compare with Density contours if its input conditions hold.

### Bubble chart (bubble)

Which large markets combine reach with high conversion? Add a positive measure of scale to a two-variable comparison.

Centre gives x and y. Circle area represents size. Overlapping areas obscure small cases. Check the underlying values.

Columns required are label, x, y, size. Compare with Scatterplot after adapting the fields.

### Density contours (density)

Where are combinations of measures most common? Find dense regions when individual points overlap.

Darker nested contours indicate greater estimated density in screen space. Contours depend on bandwidth. These are not confidence intervals.

Columns required are label, x, y. Compare with Scatterplot if its input conditions hold.

### Binned scatterplot (binned-scatter)

Which combination of measures is most frequent? Show counts in a regular grid instead of overlapping points.

Darker tiles contain more observations. Empty cells contain none. Results depend on the bin boundaries and grid resolution.

Columns required are label, x, y. Compare with Scatterplot if its input conditions hold.

### Scatterplot matrix (scatter-matrix)

How do reach, response and size relate in pairs? Screen all three numeric pairs before selecting one comparison.

Columns supply x and rows supply y. Diagonals label each measure. A pairwise pattern may disappear after controlling for the third measure.

Columns required are label, x, y, size. Compare with Bubble chart if its input conditions hold.

## Geography

### Proportional symbol map (bubble-map)

Where are most orders placed? Show positive totals at coordinates while retaining geographic context.

Area scales with value at each longitude and latitude. Overlapping symbols hide places. Use ranked bars when geography is incidental.

Columns required are label, lon, lat, value. Compare with Spike map if its input conditions hold.

### Spike map (spike-map)

Which cities stand out on a crowded map? Show positive totals on point locations with narrow marks.

The tip rises from the supplied location by a height proportional to value. Avoid very dense or polar clusters. Compare height from each local base.

Columns required are label, lon, lat, value. Compare with Proportional symbol map if its input conditions hold.

### Choropleth (choropleth)

Where is adoption highest as a percentage? Compare percentages with consistent denominators by numeric ISO country code.

Colour runs from 0% to 100%. Grey means missing. Boundaries are illustrative. Never use raw totals. Large land areas can dominate visually. Use country-level data only.

Columns required are code, value. Compare with Ranked bars after adapting the fields.

## Hierarchy

### Treemap (treemap)

Which products account for most usage? Compare many positive parts within a small set of groups.

Rectangle area represents the leaf amount. Color groups related items. Avoid overlapping categories or tiny differences that require a common baseline.

Columns required are group, label, value. Compare with Icicle if its input conditions hold.

### Sunburst (sunburst)

Which branches make up the largest share of activity? Show nested shares while preserving the path from the whole to the item.

Start at the center. Angular span represents share of the total, with each outer arc inside its parent span. Avoid comparing areas across rings. Outer rings have more space.

Columns required are group, label, value. Compare with Icicle if its input conditions hold.

### Icicle (icicle)

How is the total divided, first by group and then by item? Compare nested shares on a common horizontal scale.

Read downward from the total. Width encodes amount at every level. Avoid mixing counts with rates or counting the same item twice.

Columns required are group, label, value. Compare with Treemap if its input conditions hold.

### Circle packing (circle-pack)

Where are the largest individual products concentrated? Give dominant items visual prominence within groups.

Only filled leaf areas encode amounts. Outlines enclose the parent groups. Avoid estimating group totals from outer circles. Packing introduces gaps.

Columns required are group, label, value. Compare with Treemap if its input conditions hold.

### Tidy tree (tree)

Which product belongs to which family? Explain structure, ownership or category membership.

Trace a path from the total through each group to its items. Inspect a node for its sum. Avoid using branch length or node size to compare amounts.

Columns required are group, label, value. Compare with Icicle if its input conditions hold.

### Radial cluster (radial-cluster)

How do product families branch out from the catalog? Fan out a broad hierarchy with leaves at one radius.

Follow the colored branches from the root. Node placement shows membership, not magnitude. Avoid inferring quantitative distance or relationships from neighboring leaf positions.

Columns required are group, label, value. Compare with Tidy tree if its input conditions hold.

## Flow

### Sankey (sankey)

Which parts of the product send users to practice? Compare a single transition between two stages measured in the same unit.

Read from left to right. Link thickness is the amount sent. Node height sums the adjoining links. Avoid treating repeated events as unique users or inferring journeys across multiple steps.

Columns required are source, target, value. Compare with Adjacency matrix if its input conditions hold.

### Directed chord (chord)

Which destinations exchange the most traffic? Show exchanges among a small set of peers with both incoming and outgoing links.

Follow a ribbon from its colored source to its pointed destination. Outer arcs sum arrivals and departures. Avoid dense flows or precise ranking. Each transfer contributes to both endpoint totals.

Columns required are source, target, value. Compare with Sankey if its input conditions hold.

### Arc diagram (arc-diagram)

Where do visitors skip steps or move back? Show connections across a meaningful node order. Order rows so nodes first appear in sequence.

Top arcs move right, bottom arcs move left. Width encodes amount. Color marks the origin. Avoid treating longer arcs as heavier flows or assigning meaning to arbitrary order.

Columns required are source, target, value. Compare with Adjacency matrix if its input conditions hold.

### Force network (force-network)

Which product areas are tightly connected? Look for linked neighborhoods when direction is secondary.

Line thickness adds both directions. Each circle is a node. The layout is exploratory. Avoid reading physical distance as affinity or treating node positions as stable across updates.

Columns required are source, target, value. Compare with Directed chord if its input conditions hold.

### Adjacency matrix (adjacency)

Where are transitions concentrated across every pair? Compare many directed links without crossings.

Rows send to columns. Darker cells represent larger link values. Avoid interpreting blank cells as measured zeros. Omitted links may be unknown.

Columns required are source, target, value. Compare with Sankey if its input conditions hold.

## Matrix

### Heatmap (heatmap)

Which days and time slots see peak activity? Look for clusters in a rectangular table of non-negative values. Keep like units across cells.

Read row and column labels in input order. Darker cells mean higher values. Avoid mixing denominators or treating missing cells as zero.

Columns required are row, column, value. Compare with Bubble matrix if its input conditions hold.

### Bubble matrix (bubble-matrix)

Where is demand concentrated by day and time slot? Highlight the largest intersections while retaining the full grid.

Circle area represents value. An empty ring marks zero. A blank position has no observation. Avoid comparing nearly equal quantities by area.

Columns required are row, column, value. Compare with Heatmap if its input conditions hold.

### Calendar heatmap (calendar)

Which weekdays repeatedly bring more signups? Inspect daily seasonality and holidays within one calendar year.

Weeks run left to right from Monday. Darker rectangles mean larger daily values. Avoid averaging across incomplete weeks or treating missing days as quiet days.

Columns required are date, value. Compare with Radial calendar if its input conditions hold.

### Radial calendar (radial-calendar)

Where do peaks occur in the annual cycle? Find bursts and seasonal cycles in a complete year of positive daily values.

Start on January 1 at the top. Read clockwise. Bar length from the inner ring encodes value. Color changes monthly. Avoid precise comparisons across the circle. Check the table to distinguish zero and missing days.

Columns required are date, value. Compare with Calendar heatmap if its input conditions hold.

## Time

### Multi-line chart (multi-line)

Which acquisition channels accelerated? Compare a few metrics in the same units at regular intervals. Order rows from earliest to latest.

Each line follows one channel. Height gives its value at each period. Many crossing lines hide the pattern. Split them into panels.

Columns required are period, series, value. Compare with Small multiples if its input conditions hold.

### Area chart (area)

When did total order volume peak? Emphasize the size of one total over equally spaced periods. Groups must be disjoint and additive.

The top edge gives the sum across series for each period. Fill runs down to zero. Never sum rates, overlapping audiences or stock balances across groups without checking additivity.

Columns required are period, series, value. Compare with Stacked area if its input conditions hold.

### Stacked area (stacked-area)

Did the source of growth shift? Show additive volumes and the total together for disjoint categories over ordered periods.

The thickness of each band gives its value. The outer edge shows the total. Changing baselines obscure small differences within upper layers. Do not stack rates.

Columns required are period, series, value. Compare with 100% stacked columns if its input conditions hold.

### Streamgraph (streamgraph)

When did each channel have its moment? Show broad waves in nonnegative, additive volumes over equally spaced periods.

Follow the thickness of a ribbon. Its vertical position has no quantitative meaning. The moving baseline makes exact values hard to compare. Avoid for targets and accounting.

Columns required are period, series, value. Compare with Stacked area if its input conditions hold.

### Small multiples (small-multiples)

Which channels follow a different pattern? Separate overlapping series while preserving equal scales and common time intervals.

Compare heights across aligned panels using the common scale. Each line has its own zero baseline. Different units or vastly different magnitudes may call for indices first.

Columns required are period, series, value. Compare with Indexed lines if its input conditions hold.

### Bump chart (bump)

Who took the lead in weekly orders? Track ordinal position among a stable set of competitors over ordered periods.

Rank one is highest. A crossing means the order changed between observations. Ranks hide the size of gaps. Resolve ties explicitly before using this view.

Columns required are period, series, value. Compare with Multi-line chart if its input conditions hold.

### Horizon chart (horizon)

Where did sustained demand spikes occur? Scan many nonnegative series with a shared scale and evenly spaced observations.

Three equal bands fold onto one strip. Darker fills indicate higher bands. Inspect points for values. Folded bands require explanation. For precise readings prefer small multiples.

Columns required are period, series, value. Compare with Small multiples if its input conditions hold.

### Indexed lines (indexed-lines)

Which channel grew fastest from its own starting point? Compare relative growth from a meaningful common period, with strictly positive starting values.

All series start at 100. An index of 120 means a 20% increase from that series’ start. Tiny or anomalous starting values can exaggerate growth. Show absolute levels alongside.

Columns required are period, series, value. Compare with Multi-line chart if its input conditions hold.

### Stacked columns (stacked-columns)

How did weekly order totals break down? Show totals and their nonnegative, mutually exclusive contributions for discrete periods.

Column height gives the total. Segment height gives its contribution. Do not stack overlapping populations or percentages with separate denominators.

Columns required are period, series, value. Compare with 100% stacked columns if its input conditions hold.

### 100% stacked columns (percent-stacked)

How did our channel mix change? Compare shares of a complete, disjoint total even when the overall volume changes.

Each column represents 100% of its period. Segment height is the series value divided by that total. Equal heights hide changes in total volume. A period with zero total has no shares.

Columns required are period, series, value. Compare with Stacked columns if its input conditions hold.

## Provenance

Synthetic examples. Original implementations informed by the [Observable D3 gallery](https://observablehq.com/@d3/gallery). D3 7.9.0 is bundled locally under the licence in D3-LICENSE.txt. Map geometry is public-domain Natural Earth 1:110m via [Vega datasets v2.9.0](https://github.com/vega/vega-datasets/blob/v2.9.0/data/world-110m.json). Simplified borders are illustrative and some territories are absent.

# Visual storytelling

Open investigate.html to try the airline editorial example or three other investigations, field.html for the original cases, index.html for synthetic practice or atlas.html for the technique library. These pages work offline. In the main skill use the stories directory. In the companion ZIP open the stories folder inside chart-atlas. The public case observations are sourced. Decision prompts and experiments are illustrative.

## On deadline

Choose a story by the error a reader might make. All three use public records. The newsroom situations and dialogue are fictional. The opening shows an incomplete account on purpose. Make a call, change the comparison, inspect the Chart Atlas view and source records, then pick a headline. Try a private draft before comparing it with the editor’s version. The reader gives specific feedback on the supplied choices. It does not grade free text.

| Reader’s question | Assignment | Evidence and chart |
| --- | --- | --- |
| Can we name a winner from the display? | [Paris, 2024](practice.html?case=finish) | Compare the last hundredth to the timing sheet. A dot plot shows the full field at official precision. |
| Does an adjustment settle a forecast miss? | [Netflix, 2022](practice.html?case=netflix) | Keep the original forecast fixed while excluding a suspension. Diverging bars emphasize zero. Dots emphasize distances. |
| Does an overall rate describe each group? | [Berkeley, 1973](practice.html?case=berkeley) | Compare observed and common application weights. Paired dots compare departments. Check the counts behind each rate. |

From the stories directory, give the HTML to participants and keep the Markdown for the facilitator. The self-contained reader works offline. Only the source links need internet. Choices and drafts stay in page memory. Save illustrated story produces a script-free handout containing reviewed copy and the evidence. No form is submitted.

```sh
node story.mjs practice finish --out paris.html
node story.mjs practice netflix --out business.html
node story.mjs practice berkeley --out campus.md
node story.mjs compare theatre --out retention.html
```

For a business follow-up, [run the theatre](compare.html?case=theatre). Check the second month. Test a count on each side of the decision and examine how the minimum changes with the threshold. For a custom CSV select a nonzero follow-up and a positive threshold, with a known first rate and missing second count. The conditional target assumes the second group should be at least that many percentage points higher. The data stay unchanged. A hypothetical count never enters a saved result. Use an explicit decline rule if lower is the goal. The reader only calculates the higher-rate target.

The [checkout](index.html?story=mix), [podcast](index.html?story=pool) and [printing](index.html?story=compound) drills are synthetic. Choose the workshop treatment to begin with a prediction. Reuse the method with supported evidence, keeping the assumptions and stakes specific to the reader.

## Story structure map

Open [the same evidence through different openings](synthesis.html). The director chooses an entry point automatically. **Why this order?** shows the editorial rationale, a navigable scene sequence and a related Atlas technique. Switching the opening preserves both charts, the underlying numbers, the account, the strongest objection and the decision. These are five-scene paths through the synthesis reader. The eight structure identifiers follow the full toolkit's vocabulary. The portable output uses its own storyboard schema.

| Reader need | Style | What changes | When to avoid it |
| --- | --- | --- | --- |
| Find an exception | [investigation](synthesis.html?style=investigation) | Start with the overview. Drill into one carrier before deciding. | Groups differ in meaning or coverage |
| Understand the stakes | [human](synthesis.html?style=human) | Open the repair timeline, then widen to the full population. | No sourced experience or permission |
| Make a call in a meeting | [strategy](synthesis.html?style=strategy) | Give the recommendation and reversal test, then invite objections. | The audience needs to commit to an estimate first |
| Surface an assumption | [challenge](synthesis.html?style=challenge) | Ask the reader to predict the device rate before revealing its denominator. | A reveal would trivialise harm or delay a critical warning |
| Understand a shift | [change](synthesis.html?style=change) | Set the baseline, compare periods and explain the implication. | The windows cannot be compared |
| Consider acting or waiting | [options](synthesis.html?case=refunds&style=options) | Put two courses of action side by side, then examine costs and constraints. | The data have no bearing on the proposed action |
| Learn a calculation | [mechanism](synthesis.html?style=mechanism) | Hold a rate fixed, work the numerator and base, then show limits. | There is no supported rate |
| Test an explanation | [synthesis](synthesis.html?style=synthesis) | Pair evidence with its strongest objection, then resolve or qualify it. | Claims rely on an unverified source |
| Decide what to monitor | [monitor](synthesis.html?case=refunds&style=monitor) | State the next test first and inspect unresolved risks. | A specific urgent action is already clear |

Automatic selection prioritizes a hold or contextual finding. A workshop can use prediction. Executives and readouts get an answer first. Analysts get the diagnostic opening. For a general audience an attributed account can lead. Otherwise the decision and evidence shape guide selection. The human path is a second treatment of the evidence and contradiction structure. A forced style never changes the disposition.

```sh
node story.mjs synthesize flight --style human --out traveler.html
node story.mjs synthesize flight --delivery meeting --out meeting.storyboard.md
node story.mjs synthesize refunds --style challenge --out workshop.html
node story.mjs synthesize custom --brief decision.json --audience analyst --out inspection.json
```

Use `--audience auto|executive|analyst|team|public`, `--delivery auto|meeting|readout|workshop|article` or an explicit style from the table. With `.storyboard.md` the output is a portable scene plan. A normal `.md` adds the detailed evidence appendix. JSON includes the selected structure, rationale, references and gate calculations. Browser HTML freezes the current chart choices and scene order. Node HTML remains interactive.

### Test the decision

[Try the synthetic refunds case](synthesis.html?case=refunds). Move the May reopening count from 72 to 48. May now passes both tests. April still misses the speed target. A second qualifying month is needed. Saved evidence retains the observations.

For a custom brief set an optional top-level `"targets": [9000, 400]`. These are **basis points**, 90% and 4% respectively, in signal order. The browser takes percentages. Use two rates with matching periods, explicit higher or lower goals and complete, consecutive observations. The rule compares integer counts to each boundary before rounding. It checks the supplied periods. The author verifies continuity, maturity and the legitimacy of the rule. Meeting every target cannot overturn an unresolved concern. If adding a rule to the delivery sample below, use its actual 90% and 1% thresholds, or `[9000, 100]`.

## Narrative synthesis

[Follow an accessibility decision](synthesis.html). Compare two annual rates, select individual carriers, follow a traveler’s repair timeline, and weigh the case for closing a hypothetical review. To try your own case open **Try two CSVs**. Paste CSV text with standard headers. A sample weekend delivery pilot is available in an empty form. Browser computation stays in memory. Markdown and JSON include the mapped evidence and account. Save a script-free HTML brief with your selected charts or use the CLI for interactive portable HTML.

From this directory, using Node 22 or newer, run

```sh
node story.mjs synthesize flight --out accessibility.html
node story.mjs synthesize custom --brief decision.json --out review.json
node story.mjs synthesize custom --brief decision.json --out decision.md
node story.mjs synthesize custom --brief decision.json --out decision.html
```

Use a trusted local brief. Paths are relative to that JSON file. Existing outputs are protected. Here is a complete **synthetic** example.

```json
{
  "question": "Should we expand weekend delivery?",
  "proposal": "Extend the pilot to all depots.",
  "relationship": "overlap",
  "signals": [
    {"file":"pilot.csv","metric":"On-time deliveries","unit":"orders","focus":"rate","goal":"higher","source":"Illustrative pilot log","synthetic":true},
    {"file":"survey.csv","metric":"Damage reports","unit":"orders","focus":"rate","goal":"lower","source":"Illustrative support log","synthetic":true}
  ],
  "objection": "Could volume alone explain the extra damage reports?",
  "test": "Reconsider when damage returns to 10 or fewer per 1,000 orders while 90% arrive on time."
}
```

Save as `pilot.csv`

```csv
period,count,base
April,820,1000
May,1080,1200
```

Save as `survey.csv`

```csv
period,count,base
April,10,1000
May,24,1200
```

At the April rate the larger May volume implies 12 reports. The observed 24 change the decision even as on-time performance improves. This is arithmetic, without a causal inference.

- Each signal needs a metric, unit, source and CSV. The first period is the reference. Supply the same period labels in the same order for directional synthesis. Use the investigation options below. Optional per-signal JSON fields include `kind`, `mapping` (ordered header array), `ordered` (required true for lag), `value`, `focus`, `minimum` (explicit focus), `synthetic` and `question`. A goal of `higher` or `lower` refers to the selected measure. The default `observe` supplies context. Confirm the selected measure, especially with automatic ranking.
- Set relationship to `overlap`, `distinct` or `unknown`. Identical mapped rows, unmatched periods, mixed synthetic and real records or uncertain coverage prevent a joint directional reading. Check the windows and populations yourself. Names alone cannot prove equivalence. Matched segmented rates use exact group labels. Confirm that they refer to comparable groups. Opposite directions and unfavorable changes are separate tests.
- Optional `account` requires plain text fields `text` (paraphrase), `source` (attribution and date), `scope` (coverage and limits) and `role` (`context`, `support` or `challenge`). Use only permitted, de-identified material. A challenge can stop a favorable proposal. An illustration cannot erase a conflict. Missing accounts stay missing.
- Treat the objection and reversal test as author inputs. The rules compare directions and check counts against volume. They do not understand arbitrary objections or score testimony. The host editor must address unresolved objections, verify the proposed action and evaluate the reversal test against additional evidence. Review the output before sharing.

## Editorial intelligence

Try [the airline investigation](investigate.html?case=flight). Decide whether to plan staffing, review service or explain the change. Each choice updates the opening finding, evidence, counterpoint, chart and next check. Open **Why this headline?** to inspect alternatives. Click a carrier to see how its workload and incidence compare. The three-step scenario swaps the carrier mix first and updates individual rates second.

Choose **Use your CSV** to bring the same reasoning to your data. The first period in the file is the reference. For segmented comparisons supply `period,segment,count,base`, one row per group in each period, 2–30 matched groups, whole counts from zero through a positive whole base. Ensure the groups are mutually exclusive and cover the population. Different-sized groups are weighted by their actual bases. Inputs such as `year,channel,conversions,visitors` are recognised automatically. Map ambiguous headers explicitly. The synthetic exercise below has rising conversion within both channels and falling conversion overall.

```csv
period,segment,conversions,visitors
Jan,Web,81,90
Jan,App,1,10
Feb,Web,10,10
Feb,App,18,90
```

```sh
node story.mjs investigate flight --audience team --out discussion.html
node story.mjs investigate flight --focus workload --minimum 100000 --out decision.md
node story.mjs investigate custom --kind segmented --data orders.csv --question "Why did conversion fall?" --synthetic --out review.json
node story.mjs investigate custom --data orders.csv --focus mix --value 100 --audience executive --synthetic --out conversion.html
```

The last two commands assume the synthetic exercise above. For your own data, keep its real provenance, source scope, units and synthetic status. JSON records the decision, candidates, rationale, controls, graph and limitations. It may include mapped values and labels. HTML from the CLI works offline. Browser HTML is a static brief with the selected chart. Compare all outputs to the source records before sharing.

| Focus | Question | Absolute minimum, if supplied | Evidence treatment |
|---|---|---|---|
| workload | How many cases changed? | Cases | Waterfall of volume and rate effects |
| rate | How often did it happen? | Rate change per selected base | Ranked bars and dot plot |
| mix | Could changing shares explain the result? | Mix contribution per selected base | Freeze first-period rates and use second-period shares |
| within | How much came from rate changes inside groups? | Within contribution per selected base | Apply new rates after changing shares |
| mean, median, tail | What changed at the centre or at a chosen percentile? | Measurement units | Mean comparisons, middle values or percentile coverage |
| timing | Do paired values move together? | Absolute Pearson r | Matched scatterplot at the specified offset |
| peaks | How far apart were the maxima? | Intervals | Compare original timing, flag tied maxima |

Choose `--focus auto` or omit it to use the decision question. The local rules recognise common English cues. Review them for negation, ambiguous or unfamiliar language. The host agent interprets context and can override the proposed focus. A user-selected minimum requires a specific focus. Use --value to set the rate scale, percentile or delay. The scenario view, chart and group detail are alternative ways of reading the same data.

The executive view opens with the finding and exception. The investigation opens with the comparison. A team discussion hides the evidence until the group predicts or reveals the result. A prediction never changes the configured test. The UI can switch among the three. A tie retains both leads. A hold records why the selected question cannot support a directional recommendation. Sources, method and competing readings remain available. The software cannot verify business definitions, estimate intervention effects or establish statistical significance from these descriptive comparisons.

## Investigate a decision

Open [the reader](investigate.html) or run the examples below from this directory. Start by asking which figure would change the decision. Invite the reader to choose before showing the outcome. The chart comes after the comparison.

| Decision | Story | What could mislead | What to show | How to check |
|---|---|---|---|---|
| Can we make a nine-in-ten promise? | pit · Monza | A faster average could hide slower visits near the limit. | Put the mean and a preselected percentile on two timing lanes. | Compare paired summary values in a dumbbell or grouped bars. Use raw observations for strip, box or cumulative plots. |
| Do we need more people or a service review? | bags · SkyWest | The number of mishandled bags rises as more bags fly. | Flip the baggage tags from counts to a common base. | Reconcile the volume and rate components in a waterfall or diverging bars. Changing the rate scale cannot change risk. |
| Which month suits an outdoor event? | sun · Edinburgh | Two seasonal peaks can be mistaken for evidence of a physical delay. | Move the month pairs and track how many are lost. | Compare scatter and binned views. Review the same starting periods at zero delay, check the seasonal context and state what the data cannot establish. |

```sh
node story.mjs investigate pit --value 90 --out stops.html
node story.mjs investigate bags --value 1000 --out baggage.md
node story.mjs investigate sun --value 1 --out weather.html
node story.mjs investigate custom --kind rate --data events.csv --map '["year","errors","shipments"]' --metric Errors --unit shipments --question "Do we need more reviewers?" --source "Dispatch register" --out dispatch.html
node story.mjs investigate custom --kind distribution --data waits.csv --value 95 --metric Wait --unit minutes --out waiting.md
node story.mjs investigate custom --kind lag --data series.csv --ordered --value 1 --metric Enquiries --unit Orders --out pipeline.html
```

| Kind | Ordered fields for --map | Requirements | --value |
|---|---|---|---|
| distribution | period, value | Exactly two groups in first-seen order. 10–250 individual readings each. | Whole percentile 50–99, default 90. Monza has seven published presets. |
| rate | period, count, base | Two distinct rows in comparison order. Integer counts from zero through the positive eligible total. | 100, 1000 (default), 10000 or 1000000 |
| lag | period, x, y | 6–120 consecutive, equally spaced rows with unique labels in order. Confirm with --ordered. | Whole intervals from 0 (default) through 12, leaving at least four pairs. |

Supply a CSV with distinct headers, up to 24 columns, 500 records and 250,000 characters. Numeric inputs are nonnegative, up to one billion, with up to nine decimal places and 15 significant digits. Leave out thousands separators and measurement symbols. Label both measures explicitly when the headers lack context. Omit --kind and --map only for an unambiguous supported schema. Automatic matching checks shape and numbers. It cannot establish that a population is comparable or the outcome is meaningful. Always verify the mapping. Mark exercises with --synthetic. Missing values, blank rows and duplicate assignments are rejected.

The browser exports a static HTML brief with the selected chart or a Markdown brief. CLI HTML is interactive and self-contained. Both include the mapped evidence, method, decision and limits. Review the output before sharing. The supplied question and source are reader annotations. A local CSV never inherits a public citation. Published examples use linked sources and summary tables. The Monza download contains derived summaries only.

## Which case to use

| Question | Case | Atlas choices | What the reader tests |
|---|---|---|---|
| When should a shrinking business close? | dvd · Netflix | Multi-line or small multiples, then percentage columns or lines | Move a historical cutoff. Reported contribution after it cannot estimate closure savings. |
| Could a different voting rule change the winner? | euro · Eurovision 2024 | Dumbbell or grouped bars, then waterfall or diverging bars | Reweight the two point pools, holding the votes fixed. |
| Should a traffic decline trigger a rollback? | eclipse · Cloudflare | Time and magnitude compared with dot plots and ranked bars | Count peaks at or above a threshold. The release is fictional. |

Run `node story.mjs case euro --out final.html` here for a portable interactive story or `node story.mjs case euro --out final.md` for the default decision brief. Substitute dvd or eclipse as needed. Both contain sources. Existing files are protected. No input dataset is accepted in case mode.

In the reader, choose an initial answer, try an assumption, then download the brief to include those selections. The CSV contains the original observations and any labelled derived columns. Opening a chart in the gallery passes a public case identifier and view, never uploaded rows. One-file reports embed D3 and retain both chart options locally. The complete gallery is available in the ZIP.

## Follow-up and retention

Open compare.html and choose St. Mary’s, MIT, Practice or Use your CSV. Switching between the latest observations and an equal window shows how follow-up affects a conclusion. Each cap represents one student in the public examples. The custom and practice views show rounded shares on 100 tiles. The evidence table contains the actual counts.

| Question | Command from this folder |
|---|---|
| Can a newer class look worse simply because its window is shorter? | `node story.mjs compare mary --out mary.html` |
| Would a different deadline change the conclusion? | `node story.mjs compare mit --age 4 --threshold 1 --out mit.md` |
| How should I handle unknown month two? | `node story.mjs compare sample --age 2 --out practice.html` |
| Can I check my own retention figures? | `node story.mjs compare custom --data groups.csv --unit Month --metric Retained --age 1 --threshold 2 --out brief.md` |

Use exactly two groups. The first label in the file is the reference. Supply the exact header below, whole elapsed ages from 0 through 120, one row per observed group and age, and an unchanged positive integer base up to 100 million per group. Counts must be integers between zero and the base. A blank or absent observation is unknown. Leave off thousands separators. Use one line per row. Quote names with commas. The limit is 242 rows and 65,536 characters, with a 64 KB file limit in the browser.

Synthetic example

```csv
cohort,age,base,count
January,0,100,100
January,1,100,60
January,2,100,40
February,0,100,100
February,1,100,65
February,2,100,
```

The shared first month gives 65% minus 60%, a five percentage point difference. Month two has no supported comparison. With no specified age the latest shared positive age wins, even if a bigger gap exists elsewhere. Age zero is available by explicit choice only. Day, Week, Month, Quarter, Year and Period are supported. Use a common follow-up unit and an identical outcome definition. Changing eligibility or time at risk needs separate analysis.

A gap equal to the threshold qualifies. Public examples and practice default to one percentage point. Custom data defaults to zero, which reports direction without assuming a business cutoff. A threshold is a decision rule. No significance test or treatment effect is inferred.

The browser saves a static HTML brief with the selected chart and a Markdown note with counts. The command line can also generate a portable interactive HTML story. These files contain the underlying rows. Review before sharing. Use the main toolkit for canonical Story format exports.

## Editorial direction

Before selecting a visual, identify the decision, a plausible misunderstanding, the strongest supported explanation and what could overturn it. If the user has no dataset and requests a conceptual explanation, identify all assumptions and make the example explicitly hypothetical. Never silently substitute a demo for an unsupported file.

Privately compare three treatments. Match the audience and the occasion without requiring the user to manage the direction.

| Situation | Treatment | Structure | Suitable artefact |
|---|---|---|---|
| Decision meeting, board or ELT | Executive brief | Lead with the decision and limitation. Supply the mechanism and underlying checks. | Decision memo or brief |
| A surprising observation | Investigation | Pose the contradiction, invite a prediction, compare the evidence, isolate a driver, test it and decide. | Interactive HTML or illustrated readout |
| Teaching or facilitation | Workshop | Ask for a prediction, run a controlled experiment, explain the result and discuss the limits. | Interactive exercise and presenter storyboard |

Look up a technique using the catalogue. Use the original design lesson, explain why it helps the reader and preserve its safeguard. Treat inspiration links as design references only. The catalogue has 32 guidance entries. Nine link to live scenes. For other techniques create a supported storyboard, or explain which rendering is missing. Do not imply those entries have executable renderers.

## Run locally with Node 22+

Run from the folder containing story.mjs with fresh output paths.

```sh
node story.mjs techniques "Gapminder"
node story.mjs sample --out sample.csv
node story.mjs render mix --data sample.csv --synthetic --brief "Executive decision" --out conversion.html
node story.mjs storyboard mix --data sample.csv --synthetic --out presenter.md
node story.mjs brief mix --data sample.csv --synthetic --out memo.md
node story.mjs render pool --example --brief "Teaching workshop" --out flows.html
node story.mjs render compound --example --out growth.html
```

The full toolkit also accepts these arguments after `node scripts/run.mjs visual` from its skill root. The local router uses brief keywords, with workshop taking precedence over leadership, then defaults to investigation. The host agent should judge the actual intent. Use --style executive, --style investigation or --style workshop to resolve ambiguity. No model is called during playback.

## Guardrails

Mix accepts exactly four rows with period,segment,visitors,conversions. Use two comparable periods in order of first appearance, two exhaustive non-overlapping segments, a consistent conversion definition and nonnegative whole counts. Omit --synthetic only for real data. Ensure the story can be read at displayed precision. Different group sizes do not establish that individual visitors switched groups. The counts cannot identify causality. Use the full toolkit for more complex evidence and other analysis routes.

Pool and compound are fixed teaching examples with a single adjustable assumption. The interaction is a scenario. The decision memo and storyboard return to the base case. Browser illustrated HTML is a static sequence including the selected scenario when present. CLI HTML remains interactive. Outputs include the underlying data and may be sensitive. Check them before sharing. This renderer is separate from canonical Story 0.5.0 validation and multimedia exports.

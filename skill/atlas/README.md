# Chart Atlas

## Interactive stories in the standalone download

Open stories/investigate.html for a US airline investigation with competing headlines, a segmented CSV reader, Monza pit visits, SkyWest baggage and Edinburgh weather. Test your own CSV with the same comparisons. Use stories/README.md to choose columns, check assumptions and export an interactive story.

Open stories/field.html for Netflix, Eurovision and the 2024 eclipse. Each case uses two interactive charts, alternate views and a sourced decision brief. Open stories/index.html for three synthetic exercises or stories/atlas.html for storytelling techniques. See stories/README.md for supported inputs, audience selection and offline outputs. The main toolkit keeps the stories folder alongside the atlas folder.

Open stories/compare.html to explore two graduation cases or compare your own retention CSV at the same elapsed time. Choose a minimum difference, inspect the underlying counts and download a decision brief.

## Try it

Unzip the folder and open index.html in a modern browser. No account, server or model is needed. Choose a question or a chart. Use the same-data selector to switch views. In Build story, supply a question, units and an optional decision, then save a self-contained HTML brief or SVG. The brief contains the plotted data. Treat it as confidential when working with confidential data.

## Install the companion skill

From the extracted chart-atlas folder, run one command with Node.js 22 or later. Replace the last argument with an existing project folder.

```sh
node install.mjs codex /path/to/project
```

Use claude or antigravity in place of codex for those agents. Project locations are .agents/skills, .claude/skills and .gemini/skills respectively. The installer copies the files into a new chart-atlas directory. It leaves existing installations untouched. Open the project and ask your agent to use Chart Atlas. If your host does not discover it automatically, point it to the installed SKILL.md. To remove it, remove only that chart-atlas folder. The full data-storytelling skill already includes this atlas.

## Make an offline chart

```sh
node atlas.mjs sample sankey --out transitions.csv
node atlas.mjs suggest "Trace a flow" --data transitions.csv
node atlas.mjs render sankey --data transitions.csv --synthetic --out transitions.html
```

Open guide.html for an interactive decision map. See guide.md for 54 choices, their required columns and the limits of each. Use node atlas.mjs --help for more options. The command-line HTML includes a compatible-view selector. Browser downloads capture the selected chart with its source table. The decision text is author-supplied. Check interpretations before sharing.

## Automate a monthly readout

Use one row per period and metric with period,metric,value,unit,direction as headers. Use YYYY-MM, plain decimals, and higher, lower or neutral for direction. Supply comparable closed months only. Percentages use 5.3 for 5.3%. Run the following after updating the input.

```sh
node review.mjs report monthly.csv --audience analyst --out monthly-review.md
node review.mjs critique monthly.csv monthly-review.md
```

Use a fresh output name each month. An existing local scheduler can run the report after the monthly data refresh. No scheduled task is installed. The critique screens English-language drafts using rules and needs analyst review.

## Credits

The Observable D3 gallery informed chart selection. The chart implementations and examples here are original to this toolkit. D3 v7.9.0 is bundled under its included licence. Geometry is the Natural Earth public-domain 1:110m world from Vega datasets v2.9.0. The maps omit some territories. Use them for illustrative analysis only.

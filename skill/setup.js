const prompt = 'Use the data-storytelling skill to explain why overall conversion fell from January to February. Use the synthetic data in data.csv and the decision in brief.md. Show the segment rates and the effect of the changing visitor mix in percentage points. Build an interactive HTML story for the operations team and flag what the data can’t tell us.';

function agent(name, flag, folder) {
  return {
    name,
    commands: `npm ci &&
npm run pack:local &&
npm run story -- setup --agent ${flag} --target ../story-demo &&
cp -n examples/mix-shift/data.csv examples/mix-shift/brief.md ../story-demo/`,
    note: `Open ../story-demo in ${name}. If the skill doesn’t appear, ask ${name} to read ${folder}/skills/data-storytelling/SKILL.md.`,
    prompt,
  };
}

export const setups = [
  agent('Claude Code', 'claude', '.claude'),
  agent('Codex', 'agents', '.agents'),
  agent('Antigravity', 'antigravity', '.gemini'),
  {
    name: 'Studio',
    commands: 'npm ci && npm run build && npm run studio',
    note: 'Open the local URL printed in your terminal. Keep the terminal running while you work.',
    prompt: 'Load examples/mix-shift/data.csv and preview the four synthetic rows. Compare January and February conversion rates for each segment before you look at the overall change.',
  },
];

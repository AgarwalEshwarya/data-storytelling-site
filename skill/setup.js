const prompt = 'Use the data-storytelling skill to inspect my CSV (public or synthetic data only), verify denominators and time periods, choose the right narrative structure, and build an evidence-backed decision brief with clear caveats. For a simple lookup, answer concisely in plain text.';

const skillZip = 'data-storytelling-skill-0.1.0-alpha.10.zip';

function zipAgent(name, folder) {
  return {
    name,
    commands: `# After downloading ${skillZip} into ~/Downloads:
mkdir -p ${folder}/skills
unzip -o ~/Downloads/${skillZip} -d ${folder}/skills/
# Optional zero-install check (Node.js 22+, no npm install needed):
node ${folder}/skills/data-storytelling/stories/story.mjs --help`,
    note: `Installs the full lean skill directly into ${folder}/skills/data-storytelling/ — no repository access or API key needed. If ${name} does not auto-load it on the first prompt, ask it to read ${folder}/skills/data-storytelling/SKILL.md.`,
    prompt,
  };
}

export const setups = [
  zipAgent('Claude Code', '.claude'),
  zipAgent('Codex', '.agents'),
  zipAgent('Antigravity', '.gemini'),
  {
    name: 'Claude.ai / ChatGPT',
    commands: `1. Click "Download skill" to save ${skillZip}
2. Unzip it to find data-storytelling/
3. Upload SKILL.md and references/*.md into a Project or Custom Skill
4. Use public or synthetic data only while in private alpha`,
    note: 'Web chats cannot run the local Node CLI, so they apply the skill’s analytical rules, simple-lookup rule, narrative structures, and caveat discipline directly in conversation.',
    prompt: 'Follow the uploaded data-storytelling SKILL.md to inspect this public/synthetic CSV, verify the definitions and denominators, and write a concise decision brief that states what the data cannot prove.',
  },
];

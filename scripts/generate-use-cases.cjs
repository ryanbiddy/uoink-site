// Shared product facts come from llms.txt. Validate the example calls against the synced registry.
const fs = require('node:fs');
const assert = require('node:assert/strict');
const source = fs.readFileSync('public/llms.txt', 'utf8');
const registry = JSON.parse(fs.readFileSync('public/mcp/manifest.json', 'utf8'));
function extract(pattern) {
  const match = source.match(pattern);
  assert(match, `Use-case source changed; review llms.txt selector: ${pattern}`);
  return match[1].replaceAll('`', '').trim();
}
const facts = {
  opening: extract(/^- (Let your AI search the library and cite timestamps\.)$/m),
  youtube: extract(/^- (Capture YouTube videos[^\n]+)$/m),
  podcasts: extract(/^- Save (?:X posts|articles)[^\n]*? (Paste an Apple Podcasts episode link[^\n]+)$/m),
  storage: extract(/^- (Keep everything on your disk[^\n]+)$/m),
  search: extract(/^- Search modes: [^\n]*? (Quote a passage only when passage_verified is true\.[^\n]+)$/m),
  // The platform line: Windows support and the Mac preview status.
  platform: extract(/^(Windows [^.]+\.)/m),
};
// These examples are instructions with explicit placeholders, never invented results.
const flow = [
  { name: 'search_clips', arguments: { query: 'YOUR_TOPIC' } },
  { name: 'get_evidence_card', arguments: { video_id: 'VIDEO_ID_FROM_SEARCH' } },
];
const searchCard = { name: 'get_library_item', arguments: flow[1].arguments };
for (const call of [...flow, searchCard]) {
  const tool = registry.tools.find(tool => tool.name === call.name);
  assert(tool?.transports.includes('stdio'), `Missing MCP tool: ${call.name}`);
  for (const [key, value] of Object.entries(call.arguments)) {
    assert.equal(tool.inputSchema.properties[key]?.type, typeof value, `${call.name}.${key}`);
  }
  for (const key of tool.inputSchema.required || []) assert(key in call.arguments, `${call.name} requires ${key}`);
}
assert(source.includes('Claude Desktop, Claude Code'), 'Review Claude connection instructions');
const pages = [
  { slug: 'youtube-transcript-mcp-server', title: 'YouTube Transcript MCP for Claude, Cursor and Codex', sourceFact: facts.youtube,
    description: 'Connect Claude Code, Cursor or Codex to Uoink. Get one YouTube transcript with timestamps or search across the videos you’ve saved.',
    intro: 'Start with a YouTube link if you know the video. If you only remember a phrase, search the transcripts on your computer to find the video and the moment.',
    guide: 'get-transcript', guideText: 'Get a transcript from one YouTube link',
    setup: 'Save a YouTube video in Uoink. Run uoink connect claude-code, uoink connect cursor or uoink connect codex. Follow the printed steps for your client.',
    prompt: 'Search my saved YouTube transcripts for YOUR_TOPIC. Show the titles and timestamps. Once I choose a video, get its evidence card and show me the passage that matched.' },
  { slug: 'cite-youtube-timestamps-in-claude', title: 'Cite YouTube timestamps in Claude', sourceFact: facts.youtube,
    description: 'Ask Claude to find a line in a saved YouTube transcript. Check the words against the video and cite the title, timestamp and source link.',
    intro: 'Ask Claude for the speaker’s words, the video title and a link to the clip. Open the link and listen before you put the quote in a draft.',
    guide: 'claude-desktop-integration', guideText: 'Connect Claude Desktop to Uoink',
    setup: 'Save the video in Uoink and connect Claude Desktop or Claude Code. In a new chat, check that Claude can see the search_clips tool.',
    prompt: 'Find what the speaker said about YOUR_TOPIC. Give me the title, time and source link for each match. Quote only verified transcript text. Tell me if you found only a title match.' },
  { slug: 'search-podcasts-with-ai', title: 'Search podcasts with AI', sourceFact: facts.podcasts,
    description: 'Find a conversation in your saved podcast transcripts. Search by phrase, narrow the results to one episode and check the words against the audio.',
    intro: 'Remember a phrase but forgot which episode it came from? Search your transcribed episodes, then use the show, episode title and time to check the conversation.',
    guide: 'podcast-feeds', guideText: 'Add a podcast and transcribe episodes',
    setup: 'Open the episode in Uoink and check that you can read its transcript. Connect your AI to Uoink. To search just one episode, pass its video_id to search_clips.',
    prompt: 'Search my saved podcast transcripts for YOUR_TOPIC. List the show, episode title and time for each match. When I choose an episode, show me the surrounding words and flag any gaps.' },
].map(page => ({ ...page, route: `/use-cases/${page.slug}` }));
const output = JSON.stringify({ facts, flow, searchCard, pages }, null, 2) + '\n';
const destination = 'app/content/use-cases.generated.json';
if (!fs.existsSync(destination) || fs.readFileSync(destination, 'utf8') !== output) fs.writeFileSync(destination, output);
console.log(`use-cases: generated ${pages.length} pages from llms.txt; validated three registry calls`);

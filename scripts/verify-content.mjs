import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve('src/data/topics');
const difficulties = ['beginner', 'intermediate', 'advanced', 'expert'];
const types = ['conceptual', 'coding', 'scenario'];
const languages = ['csharp', 'typescript', 'tsx', 'javascript', 'sql', 'json', 'bash', 'text', 'yaml', 'http', 'xml', 'css'];
const topicIds = [
  'dotnet',
  'react',
  'angular',
  'system-design',
  'microservices',
  'databases',
  'messaging',
  'cloud-devops',
  'security',
  'ai',
  'interviews',
];

const minimums = {
  dotnet: 90,
  react: 85,
  angular: 85,
  'system-design': 45,
  microservices: 48,
  databases: 45,
  messaging: 36,
  'cloud-devops': 40,
  security: 36,
  ai: 55,
  interviews: 60,
};

const phrases = [
  'What type of MCP did you build',
  'GitHub Copilot and Cursor',
  'Azure DevOps via MCP',
  'code freeze',
  'no fixed release date',
  '7 out of 10',
  'synchronous vs asynchronous',
  'microservice A call microservice B',
  'How does HttpClient work',
  'microservice A to B to C',
  'half-open',
  'What is a race condition',
  'microservices architecture versus a monolithic',
  '200ms',
  'AI tools do you use',
  'writing code or implementing features with agents',
  'BRD',
  '70 external systems',
  'Code Mode',
  'keeping up',
  'what do you own',
  'GxP',
  'publisher confirms',
  'zero-downtime',
  'SFTP',
  '.NET Framework and .NET Core',
  '45-component',
  'mid-randomization',
  'cannot attach a debugger',
  'regulated code',
  'without locking production',
  'mentoring',
];

const banned = ['as an ai', 'great question', 'lorem ipsum', 'todo:', 'placeholder question'];

const files = (await readdir(root)).filter((file) => file.endsWith('.json'));
const questions = [];
const errors = [];

for (const file of files) {
  const raw = await readFile(path.join(root, file), 'utf8');
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch (error) {
    errors.push(`${file} is not valid JSON (${error.message})`);
    continue;
  }
  if (!Array.isArray(parsed)) {
    errors.push(`${file} must be a JSON array`);
    continue;
  }
  parsed.forEach((question, index) => questions.push({ ...question, __file: file, __index: index }));
}

const ids = new Set();
const prompts = new Set();
const byTopic = Object.fromEntries(topicIds.map((id) => [id, []]));

for (const question of questions) {
  const where = `${question.__file}[${question.__index}] ${question.id ?? '(missing id)'}`;
  if (!question.id || ids.has(question.id)) errors.push(`${where} has a missing or duplicate id`);
  if (question.id) ids.add(question.id);
  if (!topicIds.includes(question.topicId)) errors.push(`${where} has unknown topicId`);
  else byTopic[question.topicId].push(question);
  if (!question.title || question.title.length < 8 || question.title.length > 110) errors.push(`${where} title length`);
  if (!question.prompt || question.prompt.length < 20) errors.push(`${where} prompt too short`);
  const promptKey = String(question.prompt ?? '').toLowerCase().replace(/\s+/g, ' ').trim();
  if (prompts.has(promptKey)) errors.push(`${where} duplicate prompt`);
  prompts.add(promptKey);
  if (!difficulties.includes(question.difficulty)) errors.push(`${where} bad difficulty`);
  if (!types.includes(question.type)) errors.push(`${where} bad type`);
  if (!Array.isArray(question.tags) || question.tags.length < 2 || question.tags.length > 8) errors.push(`${where} tags`);
  else if (question.tags.some((tag) => !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(tag))) errors.push(`${where} tag format`);
  if (!question.spokenAnswer || question.spokenAnswer.length < 280) errors.push(`${where} spokenAnswer short`);
  if (!question.explanation || question.explanation.length < 650) errors.push(`${where} explanation short`);
  if (!Array.isArray(question.followUps) || question.followUps.length < 3) errors.push(`${where} followUps`);
  else if (question.followUps.some((item) => !String(item).includes(' — ') || item.length < 30)) {
    errors.push(`${where} followUps need an em dash answer`);
  }
  if (question.type === 'coding' && (!question.code || question.code.length < 30)) errors.push(`${where} coding needs code`);
  if (question.code && !languages.includes(question.codeLanguage)) errors.push(`${where} codeLanguage`);
  if (question.type === 'scenario') {
    for (const label of ['Clarify:', 'Hypotheses:', 'Diagnostics:', 'Fix:', 'Prevention:']) {
      if (!String(question.explanation).includes(label)) errors.push(`${where} scenario missing ${label}`);
    }
  }
  if (question.type === 'coding') {
    const explanation = String(question.explanation);
    if (!['Output:', 'Bug:', 'Approach:'].some((label) => explanation.includes(label))) {
      errors.push(`${where} coding explanation needs Output, Bug, or Approach`);
    }
  }
  const blob = `${question.spokenAnswer}\n${question.explanation}`.toLowerCase();
  for (const phrase of banned) {
    if (blob.includes(phrase)) errors.push(`${where} contains banned phrase ${phrase}`);
  }
}

for (const [topicId, minimum] of Object.entries(minimums)) {
  const rows = byTopic[topicId] ?? [];
  if (rows.length < minimum) errors.push(`${topicId} has ${rows.length}, need ${minimum}`);
  for (const difficulty of difficulties) {
    const floor = topicId === 'interviews' || topicId === 'ai' ? 4 : rows.length >= 80 ? 8 : 3;
    const count = rows.filter((question) => question.difficulty === difficulty).length;
    if (count < floor) errors.push(`${topicId} ${difficulty} has ${count}, need ${floor}`);
  }
  const scenarios = rows.filter((question) => question.type === 'scenario').length;
  const scenarioFloor = ['dotnet', 'react', 'angular'].includes(topicId) ? 16 : topicId === 'ai' ? 12 : topicId === 'interviews' ? 15 : 8;
  if (scenarios < scenarioFloor) errors.push(`${topicId} scenarios ${scenarios}, need ${scenarioFloor}`);
  const codingFloor = ['dotnet', 'react', 'angular'].includes(topicId) ? 12 : topicId === 'system-design' ? 4 : topicId === 'interviews' ? 4 : 6;
  const coding = rows.filter((question) => question.type === 'coding').length;
  if (coding < codingFloor) errors.push(`${topicId} coding ${coding}, need ${codingFloor}`);
}

if (questions.length < 600) errors.push(`total ${questions.length}, need 600`);
const real = questions.filter((question) => question.realInterview);
if (real.length < 32) errors.push(`realInterview count ${real.length}, need 32`);
const interviewText = questions
  .filter((question) => question.topicId === 'interviews')
  .map((question) => question.prompt)
  .join('\n');
for (const phrase of phrases) {
  if (!interviewText.includes(phrase)) errors.push(`missing real-interview phrase: ${phrase}`);
}

const summary = {
  total: questions.length,
  byTopic: Object.fromEntries(topicIds.map((id) => [id, byTopic[id].length])),
  byDifficulty: Object.fromEntries(difficulties.map((level) => [level, questions.filter((q) => q.difficulty === level).length])),
  byType: Object.fromEntries(types.map((type) => [type, questions.filter((q) => q.type === type).length])),
  realInterviews: real.length,
};

console.log(JSON.stringify(summary, null, 2));
if (errors.length) {
  console.error(`\n${errors.length} content errors:`);
  for (const error of errors.slice(0, 40)) console.error(`- ${error}`);
  process.exit(1);
}

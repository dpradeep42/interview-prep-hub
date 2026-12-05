import type { Topic } from '../types';

export const topics: Topic[] = [
  {
    id: 'dotnet',
    title: 'C# / .NET & ASP.NET Core',
    short: '.NET',
    blurb:
      'Language internals, DI lifetimes, middleware, async, EF Core, GC, and how you diagnose a slow API.',
    hue: '#0f766e',
    group: 'Core',
  },
  {
    id: 'react',
    title: 'React',
    short: 'React',
    blurb:
      'Hooks, rendering, state, Next.js, performance, and testing the way a senior frontend interview expects.',
    hue: '#1d4ed8',
    group: 'Core',
  },
  {
    id: 'angular',
    title: 'Angular',
    short: 'Angular',
    blurb:
      'Change detection, signals, RxJS, standalone APIs, forms, and the bugs that show up in real apps.',
    hue: '#be123c',
    group: 'Core',
  },
  {
    id: 'system-design',
    title: 'System design',
    short: 'Design',
    blurb:
      'Capacity, consistency, caching, multi-tenant healthcare constraints, and designs you can defend out loud.',
    hue: '#6d28d9',
    group: 'Architecture',
  },
  {
    id: 'microservices',
    title: 'Microservices & resilience',
    short: 'Services',
    blurb:
      'Sync versus async, HttpClient, Polly, circuit breakers, timeouts, bulkheads, and distributed tracing.',
    hue: '#c2410c',
    group: 'Architecture',
  },
  {
    id: 'messaging',
    title: 'Messaging',
    short: 'Messaging',
    blurb:
      'RabbitMQ and Kafka, publisher confirms, outbox and inbox, idempotency, and poison messages.',
    hue: '#047857',
    group: 'Architecture',
  },
  {
    id: 'databases',
    title: 'SQL Server & databases',
    short: 'Data',
    blurb:
      'Indexing, locking, deadlocks, Query Store, and changing a large table while production stays up.',
    hue: '#a16207',
    group: 'Platforms',
  },
  {
    id: 'cloud-devops',
    title: 'Cloud & DevOps',
    short: 'Cloud',
    blurb:
      'Azure and AWS, pipelines, zero-downtime releases, blue-green deploys, and release evidence.',
    hue: '#0369a1',
    group: 'Platforms',
  },
  {
    id: 'security',
    title: 'Security',
    short: 'Security',
    blurb:
      'OAuth and OIDC, JWT validation, cookies versus tokens, and the controls a regulated API actually needs.',
    hue: '#9f1239',
    group: 'Platforms',
  },
  {
    id: 'ai',
    title: 'AI engineering',
    short: 'AI',
    blurb:
      'LLMs, RAG, agents, MCP, Code Mode, token cost, and using AI on regulated code without leaking it.',
    hue: '#7c3aed',
    group: 'Practice',
  },
  {
    id: 'interviews',
    title: 'Asked in real interviews',
    short: 'Real interviews',
    blurb:
      'Questions from a 3 Dec 2026 senior interview, earlier prompts from the same prep, and close variants.',
    hue: '#b45309',
    group: 'Practice',
  },
];

export const topicById = new Map(topics.map((topic) => [topic.id, topic]));

export const difficultyOrder = ['beginner', 'intermediate', 'advanced', 'expert'] as const;

export const difficultyLabel: Record<string, string> = {
  beginner: 'Beginner',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
  expert: 'Expert',
};

export const typeLabel: Record<string, string> = {
  conceptual: 'Conceptual',
  coding: 'Coding',
  scenario: 'Scenario',
};

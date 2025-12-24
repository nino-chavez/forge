#!/usr/bin/env npx tsx
/**
 * Forge Documentation Generator
 *
 * Generates HTML documentation from Markdown source files.
 * - Each MD file gets its own HTML file
 * - INDEX.html links to all generated HTML files
 * - MD files remain readable on GitHub
 *
 * Usage: npx tsx scripts/generate-docs.ts
 *
 * Output:
 *   /projects/forge/
 *   ├── INDEX.html          (main navigation page)
 *   ├── docs/
 *   │   ├── overview.html   (from README.md)
 *   │   ├── scope.html      (from SCOPE.md)
 *   │   ├── decisions.html  (from DECISIONS.md)
 *   │   ├── progress.html   (from PROGRESS.md)
 *   │   ├── learnings.html  (from LEARNINGS.md)
 *   │   └── research/
 *   │       ├── thesis.html
 *   │       ├── stack-comparison.html
 *   │       ├── red-team.html
 *   │       ├── opportunities.html
 *   │       └── agentic-standard.html
 */

import { marked } from 'marked';
import * as fs from 'fs/promises';
import * as path from 'path';

// Dark theme CSS matching research/INDEX.html
const generateCSS = () => `
:root {
    --bg-primary: #0d0a14;
    --bg-secondary: #1a1625;
    --bg-tertiary: #252033;
    --text-primary: #f9fafb;
    --text-secondary: #9ca3af;
    --text-muted: #6b7280;
    --accent-purple: #a78bfa;
    --accent-orange: #f97316;
    --accent-green: #34d399;
    --accent-cyan: #00D4D7;
    --accent-blue: #60a5fa;
    --accent-red: #f87171;
    --accent-yellow: #fbbf24;
    --border-color: #2d2640;
}

* { margin: 0; padding: 0; box-sizing: border-box; }

body {
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
    background: var(--bg-primary);
    color: var(--text-primary);
    line-height: 1.6;
}

.layout { display: flex; min-height: 100vh; }

/* Sidebar */
.sidebar {
    width: 280px;
    background: var(--bg-secondary);
    border-right: 1px solid var(--border-color);
    position: fixed;
    height: 100vh;
    overflow-y: auto;
    padding: 24px 0;
}

.sidebar-header {
    padding: 0 24px 24px;
    border-bottom: 1px solid var(--border-color);
}

.sidebar-header h1 {
    font-size: 15px;
    font-weight: 600;
    color: var(--accent-purple);
    margin-bottom: 4px;
}

.sidebar-header a {
    color: var(--accent-purple);
    text-decoration: none;
}

.sidebar-header a:hover {
    text-decoration: underline;
}

.sidebar-header .doc-type {
    font-size: 11px;
    color: var(--text-muted);
    text-transform: uppercase;
    letter-spacing: 0.5px;
}

.nav-section {
    padding: 16px 0;
    border-bottom: 1px solid var(--border-color);
}

.nav-section:last-child { border-bottom: none; }

.nav-section-title {
    font-size: 11px;
    font-weight: 600;
    color: var(--text-muted);
    text-transform: uppercase;
    letter-spacing: 0.5px;
    padding: 0 24px 8px;
}

.nav-link {
    display: block;
    padding: 8px 24px;
    color: var(--text-secondary);
    text-decoration: none;
    font-size: 13px;
    transition: all 0.15s ease;
}

.nav-link:hover {
    color: var(--text-primary);
    background: rgba(167, 139, 250, 0.05);
}

.nav-link.active {
    color: var(--accent-purple);
    background: rgba(167, 139, 250, 0.1);
    border-right: 2px solid var(--accent-purple);
}

/* Main Content */
.main-content {
    flex: 1;
    margin-left: 280px;
    padding: 48px 64px;
    max-width: 1000px;
}

.doc-header {
    margin-bottom: 48px;
    padding-bottom: 32px;
    border-bottom: 1px solid var(--border-color);
}

.classification {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    background: rgba(167, 139, 250, 0.1);
    color: var(--accent-purple);
    padding: 6px 12px;
    border-radius: 6px;
    font-size: 12px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    margin-bottom: 16px;
}

.doc-header h1 {
    font-size: 36px;
    font-weight: 700;
    line-height: 1.2;
    margin-bottom: 12px;
}

.doc-subtitle {
    font-size: 18px;
    color: var(--text-secondary);
    margin-bottom: 24px;
}

.doc-meta {
    display: flex;
    gap: 24px;
    flex-wrap: wrap;
}

.meta-item {
    font-size: 13px;
    color: var(--text-muted);
}

.meta-item strong { color: var(--text-secondary); }

.meta-item a {
    color: var(--accent-purple);
    text-decoration: none;
}

.meta-item a:hover {
    text-decoration: underline;
}

/* Sections */
section { margin-bottom: 48px; }

h1 {
    font-size: 28px;
    font-weight: 700;
    color: var(--text-primary);
    margin-bottom: 24px;
}

h2 {
    font-size: 22px;
    font-weight: 600;
    color: var(--accent-purple);
    margin-bottom: 24px;
    padding-top: 16px;
    border-top: 1px solid var(--border-color);
}

h3 {
    font-size: 18px;
    font-weight: 600;
    color: var(--text-primary);
    margin: 24px 0 16px;
}

h4 {
    font-size: 15px;
    font-weight: 600;
    color: var(--text-secondary);
    margin: 20px 0 12px;
}

p {
    color: var(--text-secondary);
    margin-bottom: 16px;
}

/* Data Tables */
.data-table {
    width: 100%;
    border-collapse: collapse;
    margin-bottom: 24px;
    font-size: 14px;
}

.data-table th {
    text-align: left;
    padding: 12px 16px;
    background: var(--bg-secondary);
    color: var(--text-secondary);
    font-weight: 600;
    border-bottom: 1px solid var(--border-color);
}

.data-table td {
    padding: 12px 16px;
    border-bottom: 1px solid var(--border-color);
    color: var(--text-secondary);
}

.data-table tr:hover td {
    background: rgba(167, 139, 250, 0.03);
}

.data-table code {
    background: var(--bg-tertiary);
    padding: 2px 6px;
    border-radius: 4px;
    font-family: 'IBM Plex Mono', monospace;
    font-size: 13px;
    color: var(--accent-purple);
}

/* Code blocks */
pre {
    padding: 16px;
    overflow-x: auto;
    font-family: 'IBM Plex Mono', monospace;
    font-size: 13px;
    line-height: 1.6;
    color: var(--text-secondary);
    background: var(--bg-secondary);
    border: 1px solid var(--border-color);
    border-radius: 8px;
    margin-bottom: 24px;
}

pre code { background: none; padding: 0; }

/* Inline code */
code {
    background: var(--bg-tertiary);
    padding: 2px 6px;
    border-radius: 4px;
    font-family: 'IBM Plex Mono', monospace;
    font-size: 13px;
    color: var(--accent-purple);
}

/* Lists */
ul {
    list-style: none;
    margin-bottom: 16px;
}

ul li {
    padding-left: 20px;
    position: relative;
    color: var(--text-secondary);
    margin-bottom: 8px;
}

ul li::before {
    content: '';
    position: absolute;
    left: 0;
    top: 10px;
    width: 6px;
    height: 6px;
    background: var(--accent-purple);
    border-radius: 50%;
}

ol {
    margin-bottom: 16px;
    padding-left: 24px;
    color: var(--text-secondary);
}

ol li {
    margin-bottom: 8px;
}

/* Blockquote */
blockquote {
    border-left: 3px solid var(--accent-purple);
    padding-left: 20px;
    margin: 20px 0;
    font-style: italic;
    color: var(--text-secondary);
}

/* Links */
a {
    color: var(--accent-purple);
    text-decoration: none;
}

a:hover {
    text-decoration: underline;
}

/* HR */
hr {
    border: none;
    border-top: 1px solid var(--border-color);
    margin: 32px 0;
}

/* Index page specific */
.doc-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 24px;
    margin-bottom: 48px;
}

.doc-card {
    background: var(--bg-secondary);
    border: 1px solid var(--border-color);
    border-radius: 12px;
    padding: 24px;
    transition: all 0.15s ease;
}

.doc-card:hover {
    border-color: var(--accent-purple);
    transform: translateY(-2px);
}

.doc-card h3 {
    margin: 0 0 8px;
    color: var(--text-primary);
}

.doc-card p {
    margin: 0 0 16px;
    font-size: 14px;
}

.doc-card .links {
    display: flex;
    gap: 16px;
    font-size: 13px;
}

.doc-card .links a {
    display: inline-flex;
    align-items: center;
    gap: 4px;
}

.section-title {
    font-size: 14px;
    font-weight: 600;
    color: var(--text-muted);
    text-transform: uppercase;
    letter-spacing: 0.5px;
    margin-bottom: 16px;
}

/* Responsive */
@media (max-width: 1024px) {
    .sidebar { display: none; }
    .main-content { margin-left: 0; padding: 32px 24px; }
}

@media print {
    .sidebar { display: none; }
    .main-content { margin-left: 0; }
}
`;

interface DocFile {
  id: string;
  title: string;
  description: string;
  content: string;
  sourcePath: string;
  htmlPath: string;
  section: 'project' | 'research';
}

async function readDocFiles(): Promise<DocFile[]> {
  const baseDir = path.resolve(import.meta.dirname, '..');
  const docs: DocFile[] = [];

  // Project docs
  const projectDocs = [
    { file: 'README.md', id: 'overview', desc: 'Project overview and thesis' },
    { file: 'ONE-PAGER.md', id: 'one-pager', desc: 'Everything you need to know in 60 seconds' },
    { file: 'EXECUTIVE-SUMMARY.md', id: 'executive-summary', desc: 'Comprehensive summary - read this first' },
    { file: 'ARCHITECTURE.md', id: 'architecture', desc: 'Full technical architecture (Go + HTMX + Svelte islands)' },
    { file: 'RALLY-HQ.md', id: 'rally-hq', desc: 'Proof-of-concept app specification' },
    { file: 'SCOPE.md', id: 'scope', desc: 'What we\'re building, what we\'re not' },
    { file: 'DECISIONS.md', id: 'decisions', desc: 'Stack choices and rationale' },
    { file: 'DECISION-LOG.md', id: 'decision-log', desc: 'Chronological record of decisions' },
    { file: 'PROGRESS.md', id: 'progress', desc: 'What\'s done, what\'s next' },
    { file: 'LEARNINGS.md', id: 'learnings', desc: 'What worked, what didn\'t, why' },
    { file: 'AUDIT.md', id: 'audit', desc: 'Engineering audit findings and recommendations' },
    { file: '12-FACTOR-AGENTS.md', id: '12-factor-agents', desc: '12 principles for production-ready AI agents' },
    { file: 'TOOL-DESIGN.md', id: 'tool-design', desc: 'Context-aware tool creation patterns' },
    { file: 'BUILD-TIME-AGENTS.md', id: 'build-time-agents', desc: 'Patterns for AI-assisted development' },
    { file: 'RUNTIME-AGENTS.md', id: 'runtime-agents', desc: 'Patterns for AI features in running apps' },
    { file: 'AI-INTEGRATION-LEVELS.md', id: 'ai-integration-levels', desc: 'Decision framework for AI integration depth' },
  ];

  for (const { file, id, desc } of projectDocs) {
    const filePath = path.join(baseDir, file);
    try {
      const content = await fs.readFile(filePath, 'utf-8');
      const title = extractTitle(content) || file.replace('.md', '');
      docs.push({
        id,
        title,
        description: desc,
        content,
        sourcePath: file,
        htmlPath: `docs/${id}.html`,
        section: 'project'
      });
    } catch (e) {
      console.warn(`Skipping ${file}: not found`);
    }
  }

  // Research docs
  const researchDocs = [
    { file: 'CONTEXT-ENGINEERING-ANALYSIS.md', id: 'context-engineering', desc: 'Context engineering patterns adoption analysis' },
    { file: 'CONTEXT-ENGINEERING-IMPLEMENTATION.md', id: 'context-implementation', desc: 'Implementation summary for context engineering' },
    { file: 'AI-NATIVE-WEB-THESIS.md', id: 'thesis', desc: 'Why React is wrong for agentic coding' },
    { file: 'STACK-COMPARISON.md', id: 'stack-comparison', desc: 'Decision matrices for stack choices' },
    { file: 'RED-TEAM-ANALYSIS.md', id: 'red-team', desc: 'Layer-by-layer gap analysis' },
    { file: 'OPPORTUNITIES.md', id: 'opportunities', desc: 'Four buildable opportunities' },
    { file: 'AGENTIC-WEB-STANDARD.md', id: 'agentic-standard', desc: 'Original specification-first approach' },
    { file: 'FRAMEWORK-COMPARISON.md', id: 'framework-comparison', desc: 'Assessment vs Rails, Spring Boot, LAMP, Django' },
  ];

  for (const { file, id, desc } of researchDocs) {
    const filePath = path.join(baseDir, 'research', file);
    try {
      const content = await fs.readFile(filePath, 'utf-8');
      const title = extractTitle(content) || file.replace('.md', '');
      docs.push({
        id,
        title,
        description: desc,
        content,
        sourcePath: `research/${file}`,
        htmlPath: `docs/research/${id}.html`,
        section: 'research'
      });
    } catch (e) {
      console.warn(`Skipping research/${file}: not found`);
    }
  }

  return docs;
}

function extractTitle(content: string): string {
  const match = content.match(/^#\s+(.+)$/m);
  return match ? match[1] : '';
}

function generateNav(docs: DocFile[], currentDoc?: DocFile): string {
  const projectDocs = docs.filter(d => d.section === 'project');
  const researchDocs = docs.filter(d => d.section === 'research');

  // Calculate relative path prefix based on current doc location
  const prefix = currentDoc?.section === 'research' ? '../../' : currentDoc ? '../' : '';
  const docsPrefix = currentDoc?.section === 'research' ? '../' : currentDoc ? '' : 'docs/';
  const researchPrefix = currentDoc?.section === 'research' ? '' : currentDoc ? 'research/' : 'docs/research/';

  return `
    <nav class="sidebar">
        <div class="sidebar-header">
            <h1><a href="${prefix}INDEX.html">Forge</a></h1>
            <div class="doc-type">Documentation</div>
        </div>

        <div class="nav-section">
            <div class="nav-section-title">Project</div>
            ${projectDocs.map(d => `
                <a href="${docsPrefix}${d.id}.html" class="nav-link${currentDoc?.id === d.id ? ' active' : ''}">${d.title}</a>
            `).join('')}
        </div>

        <div class="nav-section">
            <div class="nav-section-title">Research (Archived)</div>
            ${researchDocs.map(d => `
                <a href="${researchPrefix}${d.id}.html" class="nav-link${currentDoc?.id === d.id ? ' active' : ''}">${d.title}</a>
            `).join('')}
        </div>
    </nav>
  `;
}

async function convertMarkdownToHTML(content: string, docId?: string): Promise<string> {
  // Use default marked without custom renderers that break tables
  // The CSS will style the tables appropriately
  marked.setOptions({ gfm: true, breaks: false });

  let html = await marked(content);

  // Post-process to add data-table class to tables
  html = html.replace(/<table>/g, '<table class="data-table">');

  // For the overview page (README.md), rewrite .md links to .html
  if (docId === 'overview') {
    // Rewrite project doc links: ./SCOPE.md -> scope.html
    html = html.replace(/href="\.\/ONE-PAGER\.md"/g, 'href="one-pager.html"');
    html = html.replace(/href="\.\/EXECUTIVE-SUMMARY\.md"/g, 'href="executive-summary.html"');
    html = html.replace(/href="\.\/ARCHITECTURE\.md"/g, 'href="architecture.html"');
    html = html.replace(/href="\.\/RALLY-HQ\.md"/g, 'href="rally-hq.html"');
    html = html.replace(/href="\.\/SCOPE\.md"/g, 'href="scope.html"');
    html = html.replace(/href="\.\/DECISIONS\.md"/g, 'href="decisions.html"');
    html = html.replace(/href="\.\/DECISION-LOG\.md"/g, 'href="decision-log.html"');
    html = html.replace(/href="\.\/PROGRESS\.md"/g, 'href="progress.html"');
    html = html.replace(/href="\.\/LEARNINGS\.md"/g, 'href="learnings.html"');
    html = html.replace(/href="\.\/AUDIT\.md"/g, 'href="audit.html"');
    html = html.replace(/href="\.\/12-FACTOR-AGENTS\.md"/g, 'href="12-factor-agents.html"');
    html = html.replace(/href="\.\/TOOL-DESIGN\.md"/g, 'href="tool-design.html"');
    html = html.replace(/href="\.\/BUILD-TIME-AGENTS\.md"/g, 'href="build-time-agents.html"');
    html = html.replace(/href="\.\/RUNTIME-AGENTS\.md"/g, 'href="runtime-agents.html"');
    html = html.replace(/href="\.\/AI-INTEGRATION-LEVELS\.md"/g, 'href="ai-integration-levels.html"');
    // Research links
    html = html.replace(/href="\.\/research\/CONTEXT-ENGINEERING-ANALYSIS\.md"/g, 'href="research/context-engineering.html"');
    html = html.replace(/href="\.\/research\/CONTEXT-ENGINEERING-IMPLEMENTATION\.md"/g, 'href="research/context-implementation.html"');
    // Rewrite research folder link to thesis (first research doc)
    html = html.replace(/href="\.\/research\/"/g, 'href="research/thesis.html"');
    // Rewrite research README link (both with and without ./)
    html = html.replace(/href="\.\/research\/README\.md"/g, 'href="research/thesis.html"');
    html = html.replace(/href="research\/README\.md"/g, 'href="research/thesis.html"');
    // Rewrite research doc links
    html = html.replace(/href="\.\/research\/AI-NATIVE-WEB-THESIS\.md"/g, 'href="research/thesis.html"');
    html = html.replace(/href="\.\/research\/RED-TEAM-ANALYSIS\.md"/g, 'href="research/red-team.html"');
    html = html.replace(/href="\.\/research\/STACK-COMPARISON\.md"/g, 'href="research/stack-comparison.html"');
    html = html.replace(/href="\.\/research\/OPPORTUNITIES\.md"/g, 'href="research/opportunities.html"');
    html = html.replace(/href="\.\/research\/AGENTIC-WEB-STANDARD\.md"/g, 'href="research/agentic-standard.html"');
  }

  return html;
}

function escapeHtml(text: string): string {
  const map: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;',
  };
  return text.replace(/[&<>"']/g, (m) => map[m]);
}

function generateDocPage(doc: DocFile, docs: DocFile[], htmlContent: string): string {
  const nav = generateNav(docs, doc);
  const now = new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const mdPath = doc.section === 'research' ? `../../research/${doc.sourcePath.split('/')[1]}` : `../${doc.sourcePath}`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${doc.title} | Forge</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
    <style>${generateCSS()}</style>
</head>
<body>
    <div class="layout">
        ${nav}

        <main class="main-content">
            <div class="doc-header">
                <span class="classification">${doc.section === 'research' ? 'Research Archive' : 'Project Doc'}</span>
                <h1>${doc.title}</h1>
                <p class="doc-subtitle">${doc.description}</p>
                <div class="doc-meta">
                    <span class="meta-item"><strong>Updated:</strong> ${now}</span>
                    <span class="meta-item"><strong>Source:</strong> <a href="${mdPath}">${doc.sourcePath}</a></span>
                </div>
            </div>

            <article>
                ${htmlContent}
            </article>
        </main>
    </div>
</body>
</html>`;
}

function generateIndexPage(docs: DocFile[]): string {
  const now = new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Forge | Opinionated Toolchain for Agent-Built Apps</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
    <style>
        ${generateCSS()}
        ${generateIndexCSS()}
    </style>
</head>
<body>
    <div class="layout">
        ${generateNav(docs)}

        <main class="main-content index-content">
            <!-- Hero Section -->
            <section class="hero-section">
                <span class="phase-indicator">Foundation Phase</span>
                <h1>Forge</h1>
                <p class="tagline">An opinionated toolchain for building applications with coding agents</p>

                <div class="hero-code">
                    <pre><code>forge new rally-hq          <span class="comment"># scaffolds a deployable app</span>
forge feature "user auth"   <span class="comment"># AI generates from spec</span>
forge test                  <span class="comment"># verifies correctness</span>
forge deploy                <span class="comment"># ships to production</span></code></pre>
                </div>
            </section>

            <!-- Quick Context -->
            <section class="context-section">
                <div class="context-grid">
                    <div class="context-card problem">
                        <div class="context-icon">!</div>
                        <div class="context-content">
                            <h3>The Problem</h3>
                            <p>React-era patterns exceed AI's reasoning capacity. 45% of AI-generated code has security vulnerabilities. Senior engineers are burning out on "vibe coded" spaghetti.</p>
                        </div>
                    </div>
                    <div class="context-card solution">
                        <div class="context-icon">→</div>
                        <div class="context-content">
                            <h3>The Approach</h3>
                            <p>Not a new framework. An opinionated <em>workflow</em> on top of proven tools. Build rally-hq first, extract patterns that work, then automate them.</p>
                        </div>
                    </div>
                </div>
            </section>

            <!-- Quick Start -->
            <section class="start-section">
                <h2>Quick Start</h2>
                <p class="section-intro">Pick your reading level.</p>

                <div class="journey-path">
                    <a href="docs/one-pager.html" class="journey-step highlight">
                        <span class="step-number">⚡</span>
                        <div class="step-content">
                            <h3>One-Pager</h3>
                            <p>Everything in 60 seconds</p>
                        </div>
                        <span class="step-arrow">→</span>
                    </a>
                    <a href="docs/executive-summary.html" class="journey-step highlight">
                        <span class="step-number">📋</span>
                        <div class="step-content">
                            <h3>Executive Summary</h3>
                            <p>Comprehensive overview (5 minutes)</p>
                        </div>
                        <span class="step-arrow">→</span>
                    </a>
                    <a href="docs/overview.html" class="journey-step">
                        <span class="step-number">📖</span>
                        <div class="step-content">
                            <h3>Full README</h3>
                            <p>Complete project documentation</p>
                        </div>
                        <span class="step-arrow">→</span>
                    </a>
                </div>
            </section>

            <!-- Deep Dive -->
            <section class="start-section">
                <h2>Deep Dive</h2>
                <p class="section-intro">Technical documentation in reading order.</p>

                <div class="journey-path">
                    <a href="docs/architecture.html" class="journey-step">
                        <span class="step-number">1</span>
                        <div class="step-content">
                            <h3>Architecture</h3>
                            <p>Go + HTMX + Svelte islands technical design</p>
                        </div>
                        <span class="step-arrow">→</span>
                    </a>
                    <a href="docs/rally-hq.html" class="journey-step">
                        <span class="step-number">2</span>
                        <div class="step-content">
                            <h3>rally-hq</h3>
                            <p>The proof-of-concept app specification</p>
                        </div>
                        <span class="step-arrow">→</span>
                    </a>
                    <a href="docs/decisions.html" class="journey-step">
                        <span class="step-number">3</span>
                        <div class="step-content">
                            <h3>Decisions</h3>
                            <p>Stack choices and rationale</p>
                        </div>
                        <span class="step-arrow">→</span>
                    </a>
                    <a href="docs/12-factor-agents.html" class="journey-step">
                        <span class="step-number">4</span>
                        <div class="step-content">
                            <h3>12-Factor Agents</h3>
                            <p>Principles for production-ready AI agents</p>
                        </div>
                        <span class="step-arrow">→</span>
                    </a>
                </div>
            </section>

            <!-- Current Status -->
            <section class="status-section">
                <h2>Current Status</h2>
                <div class="status-grid">
                    <a href="docs/progress.html" class="status-card">
                        <div class="status-header">
                            <span class="status-label">Progress</span>
                            <span class="status-badge active">Active</span>
                        </div>
                        <p>What's done, what's in progress, what's next. Updated as we build.</p>
                    </a>
                    <a href="docs/learnings.html" class="status-card">
                        <div class="status-header">
                            <span class="status-label">Learnings</span>
                            <span class="status-badge">Living Doc</span>
                        </div>
                        <p>What worked, what didn't, why. The source material for the eventual doctrine.</p>
                    </a>
                    <a href="docs/audit.html" class="status-card">
                        <div class="status-header">
                            <span class="status-label">Engineering Audit</span>
                            <span class="status-badge">Complete</span>
                        </div>
                        <p>Independent audit of research, methodology, and execution plan.</p>
                    </a>
                    <a href="docs/decision-log.html" class="status-card">
                        <div class="status-header">
                            <span class="status-label">Decision Log</span>
                            <span class="status-badge">Append-Only</span>
                        </div>
                        <p>Chronological record of all decisions with context and rationale.</p>
                    </a>
                </div>
            </section>

            <!-- Six Conventions -->
            <section class="conventions-section">
                <h2>Six Conventions</h2>
                <p class="section-intro">The patterns that make AI-generated code reliable.</p>

                <div class="conventions-grid">
                    <div class="convention">
                        <span class="convention-num">1</span>
                        <h4>Finite Component Registry</h4>
                        <p>AI selects from components, doesn't invent them</p>
                    </div>
                    <div class="convention">
                        <span class="convention-num">2</span>
                        <h4>Server-First State</h4>
                        <p>No client state management to confuse the AI</p>
                    </div>
                    <div class="convention">
                        <span class="convention-num">3</span>
                        <h4>Typed Primitives</h4>
                        <p>All functions have Zod schemas AI can reason about</p>
                    </div>
                    <div class="convention">
                        <span class="convention-num">4</span>
                        <h4>Workflow State Machines</h4>
                        <p>Explicit states, not implicit control flow</p>
                    </div>
                    <div class="convention">
                        <span class="convention-num">5</span>
                        <h4>Property-Based Tests</h4>
                        <p>Tests derived from types automatically</p>
                    </div>
                    <div class="convention">
                        <span class="convention-num">6</span>
                        <h4>File-Based Discovery</h4>
                        <p>Structure is in filesystem, not config</p>
                    </div>
                </div>
            </section>

            <!-- Research Archive -->
            <section class="research-section">
                <h2>Research Archive</h2>
                <p class="section-intro">Background research from December 2025 that led to Forge. Reference material, not active docs.</p>

                <div class="research-list">
                    <a href="docs/research/thesis.html" class="research-item">
                        <span class="research-title">The AI-Native Web Framework Thesis</span>
                        <span class="research-desc">Why React is wrong for agentic coding</span>
                    </a>
                    <a href="docs/research/stack-comparison.html" class="research-item">
                        <span class="research-title">Stack Comparison Matrix</span>
                        <span class="research-desc">Decision matrices for framework choices</span>
                    </a>
                    <a href="docs/research/red-team.html" class="research-item">
                        <span class="research-title">Red Team Analysis</span>
                        <span class="research-desc">Layer-by-layer gap analysis of AI-native stacks</span>
                    </a>
                    <a href="docs/research/opportunities.html" class="research-item">
                        <span class="research-title">Opportunities</span>
                        <span class="research-desc">Four buildable opportunities identified</span>
                    </a>
                    <a href="docs/research/agentic-standard.html" class="research-item">
                        <span class="research-title">The Agentic Web Standard</span>
                        <span class="research-desc">Original specification-first approach (later revised)</span>
                    </a>
                </div>
            </section>

            <!-- Footer -->
            <footer class="index-footer">
                <p>Last updated: ${now} · <a href="README.md">View on GitHub</a></p>
            </footer>
        </main>
    </div>
</body>
</html>`;
}

function generateIndexCSS(): string {
  return `
/* Index Page Specific Styles */
.index-content {
    max-width: 900px;
}

/* Hero */
.hero-section {
    text-align: center;
    padding: 48px 0 64px;
    border-bottom: 1px solid var(--border-color);
    margin-bottom: 48px;
}

.phase-indicator {
    display: inline-block;
    background: rgba(52, 211, 153, 0.1);
    color: var(--accent-green);
    padding: 6px 16px;
    border-radius: 20px;
    font-size: 12px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    margin-bottom: 24px;
}

.hero-section h1 {
    font-size: 56px;
    font-weight: 700;
    margin-bottom: 16px;
    background: linear-gradient(135deg, var(--text-primary) 0%, var(--accent-purple) 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
}

.tagline {
    font-size: 20px;
    color: var(--text-secondary);
    margin-bottom: 32px;
}

.hero-code {
    background: var(--bg-secondary);
    border: 1px solid var(--border-color);
    border-radius: 12px;
    padding: 24px 32px;
    text-align: left;
    display: inline-block;
}

.hero-code pre {
    margin: 0;
    padding: 0;
    background: transparent;
    border: none;
}

.hero-code code {
    background: transparent;
    padding: 0;
    font-size: 14px;
    line-height: 1.8;
}

.hero-code .comment {
    color: var(--text-muted);
}

/* Context Section */
.context-section {
    margin-bottom: 48px;
}

.context-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 24px;
}

.context-card {
    display: flex;
    gap: 16px;
    padding: 24px;
    background: var(--bg-secondary);
    border: 1px solid var(--border-color);
    border-radius: 12px;
}

.context-card.problem {
    border-left: 3px solid var(--accent-orange);
}

.context-card.solution {
    border-left: 3px solid var(--accent-green);
}

.context-icon {
    width: 32px;
    height: 32px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 8px;
    font-weight: 700;
    flex-shrink: 0;
}

.context-card.problem .context-icon {
    background: rgba(249, 115, 22, 0.1);
    color: var(--accent-orange);
}

.context-card.solution .context-icon {
    background: rgba(52, 211, 153, 0.1);
    color: var(--accent-green);
}

.context-content h3 {
    margin: 0 0 8px;
    font-size: 16px;
}

.context-content p {
    margin: 0;
    font-size: 14px;
    line-height: 1.6;
}

/* Start Here / Journey */
.start-section {
    margin-bottom: 48px;
}

.section-intro {
    color: var(--text-muted);
    margin-bottom: 24px;
}

.journey-path {
    display: flex;
    flex-direction: column;
    gap: 12px;
}

.journey-step {
    display: flex;
    align-items: center;
    gap: 16px;
    padding: 20px 24px;
    background: var(--bg-secondary);
    border: 1px solid var(--border-color);
    border-radius: 12px;
    text-decoration: none;
    transition: all 0.15s ease;
}

.journey-step:hover {
    border-color: var(--accent-purple);
    transform: translateX(4px);
}

.journey-step.highlight {
    background: rgba(167, 139, 250, 0.05);
    border-color: var(--accent-purple);
}

.journey-step.highlight:hover {
    background: rgba(167, 139, 250, 0.08);
}

.step-number {
    width: 36px;
    height: 36px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: rgba(167, 139, 250, 0.1);
    color: var(--accent-purple);
    border-radius: 10px;
    font-weight: 700;
    font-size: 16px;
    flex-shrink: 0;
}

.step-content {
    flex: 1;
}

.step-content h3 {
    margin: 0 0 4px;
    font-size: 16px;
    color: var(--text-primary);
}

.step-content p {
    margin: 0;
    font-size: 14px;
    color: var(--text-secondary);
}

.step-arrow {
    color: var(--text-muted);
    font-size: 20px;
}

.journey-step:hover .step-arrow {
    color: var(--accent-purple);
}

/* Status Section */
.status-section {
    margin-bottom: 48px;
}

.status-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 24px;
}

.status-card {
    padding: 24px;
    background: var(--bg-secondary);
    border: 1px solid var(--border-color);
    border-radius: 12px;
    text-decoration: none;
    transition: all 0.15s ease;
}

.status-card:hover {
    border-color: var(--accent-purple);
}

.status-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px;
}

.status-label {
    font-size: 18px;
    font-weight: 600;
    color: var(--text-primary);
}

.status-badge {
    font-size: 11px;
    font-weight: 600;
    padding: 4px 10px;
    border-radius: 12px;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    background: rgba(107, 114, 128, 0.1);
    color: var(--text-muted);
}

.status-badge.active {
    background: rgba(52, 211, 153, 0.1);
    color: var(--accent-green);
}

.status-card p {
    margin: 0;
    font-size: 14px;
    color: var(--text-secondary);
}

/* Conventions Section */
.conventions-section {
    margin-bottom: 48px;
}

.conventions-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 16px;
}

.convention {
    padding: 20px;
    background: var(--bg-secondary);
    border: 1px solid var(--border-color);
    border-radius: 12px;
}

.convention-num {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 28px;
    height: 28px;
    background: rgba(167, 139, 250, 0.1);
    color: var(--accent-purple);
    border-radius: 8px;
    font-weight: 700;
    font-size: 13px;
    margin-bottom: 12px;
}

.convention h4 {
    margin: 0 0 8px;
    font-size: 14px;
    font-weight: 600;
    color: var(--text-primary);
}

.convention p {
    margin: 0;
    font-size: 13px;
    color: var(--text-secondary);
    line-height: 1.5;
}

/* Research Section */
.research-section {
    margin-bottom: 48px;
}

.research-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
}

.research-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 16px 20px;
    background: var(--bg-secondary);
    border: 1px solid var(--border-color);
    border-radius: 8px;
    text-decoration: none;
    transition: all 0.15s ease;
}

.research-item:hover {
    border-color: var(--accent-purple);
    background: rgba(167, 139, 250, 0.03);
}

.research-title {
    font-size: 14px;
    font-weight: 500;
    color: var(--text-primary);
}

.research-desc {
    font-size: 13px;
    color: var(--text-muted);
}

/* Footer */
.index-footer {
    padding-top: 32px;
    border-top: 1px solid var(--border-color);
    text-align: center;
}

.index-footer p {
    font-size: 13px;
    color: var(--text-muted);
}

/* Responsive */
@media (max-width: 768px) {
    .context-grid,
    .status-grid {
        grid-template-columns: 1fr;
    }

    .conventions-grid {
        grid-template-columns: 1fr 1fr;
    }

    .hero-section h1 {
        font-size: 40px;
    }

    .research-item {
        flex-direction: column;
        align-items: flex-start;
        gap: 4px;
    }
}

@media (max-width: 480px) {
    .conventions-grid {
        grid-template-columns: 1fr;
    }
}
`;
}

async function main() {
  const baseDir = path.resolve(import.meta.dirname, '..');

  console.log('Reading markdown files...');
  const docs = await readDocFiles();
  console.log(`Found ${docs.length} documents`);

  // Create output directories
  await fs.mkdir(path.join(baseDir, 'docs'), { recursive: true });
  await fs.mkdir(path.join(baseDir, 'docs', 'research'), { recursive: true });

  // Generate individual doc pages
  console.log('Generating HTML pages...');
  for (const doc of docs) {
    const htmlContent = await convertMarkdownToHTML(doc.content, doc.id);
    const html = generateDocPage(doc, docs, htmlContent);
    const outputPath = path.join(baseDir, doc.htmlPath);
    await fs.writeFile(outputPath, html, 'utf-8');
    console.log(`  ${doc.htmlPath}`);
  }

  // Generate index page
  const indexHtml = generateIndexPage(docs);
  await fs.writeFile(path.join(baseDir, 'INDEX.html'), indexHtml, 'utf-8');
  console.log('  INDEX.html');

  console.log('Done!');
}

main().catch(console.error);

import type { NewTemplate } from '../schema/templates';

// ============================================================
// Template Seed Data — 8 MVP Templates
// htmlTemplate is a minimal Handlebars-compatible HTML string.
// In production these are replaced with full Puppeteer-rendered
// HTML from the templates/ directory.
// ============================================================

export const TEMPLATE_SEEDS: NewTemplate[] = [
  {
    id: 'T01',
    name: 'Minimal Classic',
    styleTags: ['minimal', 'clean', 'ats-friendly', 'single-column'],
    targetPersonas: ['student', 'entry-level', 'career-switcher'],
    tier: 'free',
    thumbnailUrl:
      'https://cdn.resumeapp.com/templates/thumbnails/t01-minimal-classic.webp',
    htmlTemplate: `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: 'DM Sans', Arial, sans-serif; font-size: 11pt; color: #1a1a1a; padding: 40px; }
  .name { font-size: 24pt; font-weight: 700; }
  .headline { font-size: 12pt; color: #555; margin-top: 4px; }
  .contact-row { font-size: 9pt; color: #555; margin-top: 8px; }
  hr { border: none; border-top: 1px solid #e0e0e0; margin: 16px 0; }
  .section-title { font-size: 10pt; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; color: #333; margin-bottom: 8px; }
  .entry { margin-bottom: 10px; }
  .entry-header { display: flex; justify-content: space-between; }
  .entry-title { font-weight: 600; }
  .entry-sub { color: #555; font-size: 10pt; }
  .entry-dates { color: #888; font-size: 9pt; }
  .description { font-size: 10pt; margin-top: 4px; line-height: 1.5; }
  .tags { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 4px; }
  .tag { background: #f0f0f0; padding: 2px 8px; border-radius: 4px; font-size: 9pt; }
</style>
</head>
<body>
  <div class="name">{{contact.fullName}}</div>
  <div class="headline">{{contact.headline}}</div>
  <div class="contact-row">{{contact.email}} · {{contact.phone}} · {{contact.location}} · {{contact.linkedinUrl}}</div>
  <hr>
  {{#if summary.text}}
  <div class="section-title">Summary</div>
  <p class="description">{{summary.text}}</p>
  <hr>
  {{/if}}
  {{#if experience.entries.length}}
  <div class="section-title">Experience</div>
  {{#each experience.entries}}
  <div class="entry">
    <div class="entry-header">
      <span class="entry-title">{{jobTitle}}</span>
      <span class="entry-dates">{{startDate}} – {{#if isPresent}}Present{{else}}{{endDate}}{{/if}}</span>
    </div>
    <div class="entry-sub">{{company}} · {{location}}</div>
    <div class="description">{{{description}}}</div>
  </div>
  {{/each}}
  <hr>
  {{/if}}
  {{#if education.entries.length}}
  <div class="section-title">Education</div>
  {{#each education.entries}}
  <div class="entry">
    <div class="entry-header">
      <span class="entry-title">{{degree}} in {{fieldOfStudy}}</span>
      <span class="entry-dates">{{graduationYear}}</span>
    </div>
    <div class="entry-sub">{{institution}}{{#if gpa}} · GPA: {{gpa}}{{/if}}</div>
  </div>
  {{/each}}
  <hr>
  {{/if}}
  {{#if skills.tags.length}}
  <div class="section-title">Skills</div>
  <div class="tags">{{#each skills.tags}}<span class="tag">{{this}}</span>{{/each}}</div>
  <hr>
  {{/if}}
  {{#if projects.entries.length}}
  <div class="section-title">Projects</div>
  {{#each projects.entries}}
  <div class="entry">
    <div class="entry-header">
      <span class="entry-title">{{name}}</span>
      <span class="entry-dates">{{date}}</span>
    </div>
    <div class="description">{{{description}}}</div>
    {{#if url}}<div class="entry-sub">{{url}}</div>{{/if}}
  </div>
  {{/each}}
  {{/if}}
</body>
</html>`,
    isActive: true,
    sortOrder: 1,
  },
  {
    id: 'T02',
    name: 'Modern Two-Column',
    styleTags: ['modern', 'two-column', 'ats-friendly', 'sidebar'],
    targetPersonas: ['software-engineer', 'data-scientist', 'mid-level'],
    tier: 'free',
    thumbnailUrl:
      'https://cdn.resumeapp.com/templates/thumbnails/t02-modern-two-column.webp',
    htmlTemplate: `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: 'DM Sans', Arial, sans-serif; font-size: 10.5pt; color: #1a1a1a; }
  .layout { display: grid; grid-template-columns: 260px 1fr; min-height: 100vh; }
  .sidebar { background: #1e293b; color: #f8fafc; padding: 32px 24px; }
  .main { padding: 32px 32px; }
  .name { font-size: 20pt; font-weight: 700; line-height: 1.2; }
  .headline { font-size: 10pt; color: #94a3b8; margin-top: 6px; }
  .sidebar-section { margin-top: 24px; }
  .sidebar-title { font-size: 9pt; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; color: #64748b; margin-bottom: 8px; }
  .sidebar-item { font-size: 9.5pt; margin-bottom: 4px; word-break: break-word; }
  .tag { display: inline-block; background: #334155; color: #cbd5e1; padding: 2px 8px; border-radius: 4px; margin: 2px; font-size: 9pt; }
  .section-title { font-size: 11pt; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; color: #1e293b; border-bottom: 2px solid #3b82f6; padding-bottom: 4px; margin-bottom: 12px; margin-top: 20px; }
  .entry { margin-bottom: 12px; }
  .entry-header { display: flex; justify-content: space-between; }
  .entry-title { font-weight: 600; font-size: 10.5pt; }
  .entry-sub { color: #64748b; font-size: 9.5pt; }
  .entry-dates { color: #94a3b8; font-size: 9pt; }
  .description { font-size: 9.5pt; margin-top: 4px; line-height: 1.5; }
</style>
</head>
<body>
<div class="layout">
  <div class="sidebar">
    <div class="name">{{contact.fullName}}</div>
    <div class="headline">{{contact.headline}}</div>
    <div class="sidebar-section">
      <div class="sidebar-title">Contact</div>
      <div class="sidebar-item">{{contact.email}}</div>
      <div class="sidebar-item">{{contact.phone}}</div>
      <div class="sidebar-item">{{contact.location}}</div>
      <div class="sidebar-item">{{contact.linkedinUrl}}</div>
    </div>
    {{#if skills.tags.length}}
    <div class="sidebar-section">
      <div class="sidebar-title">Skills</div>
      {{#each skills.tags}}<span class="tag">{{this}}</span>{{/each}}
    </div>
    {{/if}}
    {{#if education.entries.length}}
    <div class="sidebar-section">
      <div class="sidebar-title">Education</div>
      {{#each education.entries}}
      <div class="sidebar-item" style="font-weight:600">{{degree}}</div>
      <div class="sidebar-item" style="font-size:9pt">{{institution}}</div>
      <div class="sidebar-item" style="color:#94a3b8;font-size:9pt">{{graduationYear}}</div>
      {{/each}}
    </div>
    {{/if}}
  </div>
  <div class="main">
    {{#if summary.text}}
    <div class="section-title">Summary</div>
    <p class="description">{{summary.text}}</p>
    {{/if}}
    {{#if experience.entries.length}}
    <div class="section-title">Experience</div>
    {{#each experience.entries}}
    <div class="entry">
      <div class="entry-header">
        <span class="entry-title">{{jobTitle}}</span>
        <span class="entry-dates">{{startDate}} – {{#if isPresent}}Present{{else}}{{endDate}}{{/if}}</span>
      </div>
      <div class="entry-sub">{{company}} · {{location}}</div>
      <div class="description">{{{description}}}</div>
    </div>
    {{/each}}
    {{/if}}
    {{#if projects.entries.length}}
    <div class="section-title">Projects</div>
    {{#each projects.entries}}
    <div class="entry">
      <div class="entry-header">
        <span class="entry-title">{{name}}</span>
        <span class="entry-dates">{{date}}</span>
      </div>
      <div class="description">{{{description}}}</div>
    </div>
    {{/each}}
    {{/if}}
  </div>
</div>
</body>
</html>`,
    isActive: true,
    sortOrder: 2,
  },
  {
    id: 'T03',
    name: 'Bold Header',
    styleTags: ['bold', 'colorful', 'accent', 'single-column'],
    targetPersonas: ['product-manager', 'marketing', 'business'],
    tier: 'free',
    thumbnailUrl:
      'https://cdn.resumeapp.com/templates/thumbnails/t03-bold-header.webp',
    htmlTemplate: `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: 'DM Sans', Arial, sans-serif; font-size: 10.5pt; color: #111; }
  .header { background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%); color: white; padding: 32px 40px; }
  .name { font-size: 26pt; font-weight: 800; letter-spacing: -0.5px; }
  .headline { font-size: 12pt; opacity: 0.9; margin-top: 4px; }
  .contact-row { font-size: 9pt; opacity: 0.8; margin-top: 10px; }
  .body { padding: 28px 40px; }
  .section-title { font-size: 10pt; font-weight: 700; text-transform: uppercase; letter-spacing: 1.5px; color: #6366f1; margin: 16px 0 8px; }
  .divider { border: none; border-top: 2px solid #e5e7eb; margin-bottom: 16px; }
  .entry { margin-bottom: 10px; }
  .entry-header { display: flex; justify-content: space-between; align-items: baseline; }
  .entry-title { font-weight: 700; }
  .entry-sub { color: #6b7280; font-size: 9.5pt; }
  .entry-dates { color: #9ca3af; font-size: 9pt; }
  .description { font-size: 9.5pt; margin-top: 4px; line-height: 1.5; }
  .tags { display: flex; flex-wrap: wrap; gap: 6px; }
  .tag { background: #ede9fe; color: #5b21b6; padding: 2px 10px; border-radius: 12px; font-size: 9pt; }
</style>
</head>
<body>
  <div class="header">
    <div class="name">{{contact.fullName}}</div>
    <div class="headline">{{contact.headline}}</div>
    <div class="contact-row">{{contact.email}} · {{contact.phone}} · {{contact.location}} · {{contact.linkedinUrl}}</div>
  </div>
  <div class="body">
    {{#if summary.text}}
    <div class="section-title">Summary</div>
    <hr class="divider">
    <p class="description">{{summary.text}}</p>
    {{/if}}
    {{#if experience.entries.length}}
    <div class="section-title">Experience</div>
    <hr class="divider">
    {{#each experience.entries}}
    <div class="entry">
      <div class="entry-header">
        <span class="entry-title">{{jobTitle}} — {{company}}</span>
        <span class="entry-dates">{{startDate}} – {{#if isPresent}}Present{{else}}{{endDate}}{{/if}}</span>
      </div>
      <div class="entry-sub">{{location}}</div>
      <div class="description">{{{description}}}</div>
    </div>
    {{/each}}
    {{/if}}
    {{#if education.entries.length}}
    <div class="section-title">Education</div>
    <hr class="divider">
    {{#each education.entries}}
    <div class="entry">
      <div class="entry-header">
        <span class="entry-title">{{degree}} in {{fieldOfStudy}}</span>
        <span class="entry-dates">{{graduationYear}}</span>
      </div>
      <div class="entry-sub">{{institution}}{{#if gpa}} · GPA {{gpa}}{{/if}}</div>
    </div>
    {{/each}}
    {{/if}}
    {{#if skills.tags.length}}
    <div class="section-title">Skills</div>
    <hr class="divider">
    <div class="tags">{{#each skills.tags}}<span class="tag">{{this}}</span>{{/each}}</div>
    {{/if}}
    {{#if projects.entries.length}}
    <div class="section-title">Projects</div>
    <hr class="divider">
    {{#each projects.entries}}
    <div class="entry">
      <div class="entry-header">
        <span class="entry-title">{{name}}</span>
        <span class="entry-dates">{{date}}</span>
      </div>
      <div class="description">{{{description}}}</div>
    </div>
    {{/each}}
    {{/if}}
  </div>
</body>
</html>`,
    isActive: true,
    sortOrder: 3,
  },
  {
    id: 'T04',
    name: 'Executive',
    styleTags: ['executive', 'formal', 'traditional', 'elegant'],
    targetPersonas: ['senior-engineer', 'director', 'executive', 'senior-level'],
    tier: 'pro',
    thumbnailUrl:
      'https://cdn.resumeapp.com/templates/thumbnails/t04-executive.webp',
    htmlTemplate: `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: Georgia, 'Times New Roman', serif; font-size: 11pt; color: #1a1a1a; padding: 48px; max-width: 820px; margin: auto; }
  .name { font-size: 22pt; font-weight: 700; text-align: center; letter-spacing: 2px; text-transform: uppercase; }
  .headline { font-size: 11pt; text-align: center; color: #4a4a4a; margin-top: 6px; font-style: italic; }
  .contact-row { text-align: center; font-size: 9pt; color: #666; margin-top: 8px; }
  .divider-thick { border: none; border-top: 2px solid #1a1a1a; margin: 16px 0 4px; }
  .divider-thin { border: none; border-top: 1px solid #1a1a1a; margin: 0 0 16px; }
  .section-title { font-size: 10pt; font-weight: 700; text-transform: uppercase; letter-spacing: 2px; text-align: center; margin-bottom: 12px; }
  .entry { margin-bottom: 12px; }
  .entry-header { display: flex; justify-content: space-between; }
  .entry-title { font-weight: 700; font-size: 11pt; }
  .entry-sub { font-style: italic; color: #555; font-size: 10pt; }
  .entry-dates { font-size: 10pt; color: #555; }
  .description { font-size: 10pt; margin-top: 4px; line-height: 1.6; }
  .skills-list { font-size: 10pt; line-height: 1.8; }
</style>
</head>
<body>
  <div class="name">{{contact.fullName}}</div>
  <div class="headline">{{contact.headline}}</div>
  <div class="contact-row">{{contact.email}} | {{contact.phone}} | {{contact.location}} | {{contact.linkedinUrl}}</div>
  <div class="divider-thick"></div>
  <div class="divider-thin"></div>
  {{#if summary.text}}
  <div class="section-title">Executive Summary</div>
  <p class="description">{{summary.text}}</p>
  <div class="divider-thick"></div><div class="divider-thin"></div>
  {{/if}}
  {{#if experience.entries.length}}
  <div class="section-title">Professional Experience</div>
  {{#each experience.entries}}
  <div class="entry">
    <div class="entry-header">
      <span class="entry-title">{{jobTitle}}</span>
      <span class="entry-dates">{{startDate}} – {{#if isPresent}}Present{{else}}{{endDate}}{{/if}}</span>
    </div>
    <div class="entry-sub">{{company}}, {{location}}</div>
    <div class="description">{{{description}}}</div>
  </div>
  {{/each}}
  <div class="divider-thick"></div><div class="divider-thin"></div>
  {{/if}}
  {{#if education.entries.length}}
  <div class="section-title">Education</div>
  {{#each education.entries}}
  <div class="entry">
    <div class="entry-header">
      <span class="entry-title">{{degree}} in {{fieldOfStudy}}</span>
      <span class="entry-dates">{{graduationYear}}</span>
    </div>
    <div class="entry-sub">{{institution}}</div>
  </div>
  {{/each}}
  <div class="divider-thick"></div><div class="divider-thin"></div>
  {{/if}}
  {{#if skills.tags.length}}
  <div class="section-title">Core Competencies</div>
  <div class="skills-list">{{#each skills.tags}}{{this}}{{#unless @last}} · {{/unless}}{{/each}}</div>
  {{/if}}
</body>
</html>`,
    isActive: true,
    sortOrder: 4,
  },
  {
    id: 'T05',
    name: 'Creative Grid',
    styleTags: ['creative', 'grid', 'colorful', 'design-forward'],
    targetPersonas: ['designer', 'creative', 'ux-designer', 'artist'],
    tier: 'pro',
    thumbnailUrl:
      'https://cdn.resumeapp.com/templates/thumbnails/t05-creative-grid.webp',
    htmlTemplate: `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: 'DM Sans', Arial, sans-serif; font-size: 10pt; color: #111; background: #fff; }
  .header { display: grid; grid-template-columns: 1fr 1fr; background: #0f172a; color: white; padding: 36px; gap: 24px; }
  .name { font-size: 28pt; font-weight: 800; line-height: 1; }
  .headline { font-size: 11pt; color: #94a3b8; margin-top: 8px; }
  .contact-block { display: flex; flex-direction: column; justify-content: flex-end; gap: 4px; }
  .contact-item { font-size: 9pt; color: #cbd5e1; }
  .grid-body { display: grid; grid-template-columns: 1fr 1fr; gap: 0; }
  .col { padding: 28px 32px; }
  .col:first-child { border-right: 1px solid #e2e8f0; }
  .section-title { font-size: 9pt; font-weight: 800; text-transform: uppercase; letter-spacing: 2px; color: #6366f1; margin-bottom: 12px; margin-top: 20px; }
  .section-title:first-child { margin-top: 0; }
  .entry { margin-bottom: 14px; }
  .entry-title { font-weight: 700; font-size: 10.5pt; }
  .entry-sub { color: #64748b; font-size: 9.5pt; }
  .entry-dates { color: #94a3b8; font-size: 9pt; }
  .description { font-size: 9.5pt; margin-top: 4px; line-height: 1.5; }
  .tags { display: flex; flex-wrap: wrap; gap: 5px; }
  .tag { background: #e0e7ff; color: #3730a3; padding: 2px 8px; border-radius: 4px; font-size: 8.5pt; font-weight: 600; }
</style>
</head>
<body>
  <div class="header">
    <div>
      <div class="name">{{contact.fullName}}</div>
      <div class="headline">{{contact.headline}}</div>
    </div>
    <div class="contact-block">
      <div class="contact-item">{{contact.email}}</div>
      <div class="contact-item">{{contact.phone}}</div>
      <div class="contact-item">{{contact.location}}</div>
      <div class="contact-item">{{contact.linkedinUrl}}</div>
    </div>
  </div>
  <div class="grid-body">
    <div class="col">
      {{#if summary.text}}
      <div class="section-title">About</div>
      <p class="description">{{summary.text}}</p>
      {{/if}}
      {{#if experience.entries.length}}
      <div class="section-title">Experience</div>
      {{#each experience.entries}}
      <div class="entry">
        <div class="entry-title">{{jobTitle}}</div>
        <div class="entry-sub">{{company}} · <span class="entry-dates">{{startDate}}–{{#if isPresent}}Now{{else}}{{endDate}}{{/if}}</span></div>
        <div class="description">{{{description}}}</div>
      </div>
      {{/each}}
      {{/if}}
    </div>
    <div class="col">
      {{#if skills.tags.length}}
      <div class="section-title">Skills</div>
      <div class="tags">{{#each skills.tags}}<span class="tag">{{this}}</span>{{/each}}</div>
      {{/if}}
      {{#if education.entries.length}}
      <div class="section-title">Education</div>
      {{#each education.entries}}
      <div class="entry">
        <div class="entry-title">{{degree}}</div>
        <div class="entry-sub">{{institution}}</div>
        <div class="entry-dates">{{graduationYear}}</div>
      </div>
      {{/each}}
      {{/if}}
      {{#if projects.entries.length}}
      <div class="section-title">Projects</div>
      {{#each projects.entries}}
      <div class="entry">
        <div class="entry-title">{{name}}</div>
        <div class="description">{{{description}}}</div>
      </div>
      {{/each}}
      {{/if}}
    </div>
  </div>
</body>
</html>`,
    isActive: true,
    sortOrder: 5,
  },
  {
    id: 'T06',
    name: 'Compact Pro',
    styleTags: ['compact', 'dense', 'professional', 'ats-friendly'],
    targetPersonas: ['experienced', 'senior-level', 'technical'],
    tier: 'free',
    thumbnailUrl:
      'https://cdn.resumeapp.com/templates/thumbnails/t06-compact-pro.webp',
    htmlTemplate: `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: Arial, 'Helvetica Neue', sans-serif; font-size: 9.5pt; color: #111; padding: 28px 36px; }
  .name { font-size: 18pt; font-weight: 700; }
  .headline { font-size: 10pt; color: #555; }
  .contact-row { font-size: 8.5pt; color: #666; margin-top: 3px; }
  hr { border: none; border-top: 1.5px solid #222; margin: 8px 0; }
  .section-title { font-size: 9.5pt; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; }
  .entry { margin-bottom: 7px; }
  .entry-header { display: flex; justify-content: space-between; }
  .entry-title { font-weight: 700; }
  .entry-sub { color: #555; font-size: 9pt; }
  .entry-dates { font-size: 9pt; color: #666; }
  .description { font-size: 9pt; margin-top: 2px; line-height: 1.4; }
  .skills-inline { font-size: 9pt; }
</style>
</head>
<body>
  <div class="name">{{contact.fullName}}</div>
  <div class="headline">{{contact.headline}}</div>
  <div class="contact-row">{{contact.email}} | {{contact.phone}} | {{contact.location}} | {{contact.linkedinUrl}}</div>
  <hr>
  {{#if summary.text}}<p class="description" style="margin-bottom:6px">{{summary.text}}</p>{{/if}}
  {{#if experience.entries.length}}
  <div class="section-title">Experience</div>
  {{#each experience.entries}}
  <div class="entry">
    <div class="entry-header">
      <span class="entry-title">{{jobTitle}}, {{company}}</span>
      <span class="entry-dates">{{startDate}}–{{#if isPresent}}Present{{else}}{{endDate}}{{/if}}</span>
    </div>
    <div class="description">{{{description}}}</div>
  </div>
  {{/each}}
  {{/if}}
  {{#if education.entries.length}}
  <hr>
  <div class="section-title">Education</div>
  {{#each education.entries}}
  <div class="entry">
    <div class="entry-header">
      <span class="entry-title">{{degree}} in {{fieldOfStudy}}, {{institution}}</span>
      <span class="entry-dates">{{graduationYear}}</span>
    </div>
  </div>
  {{/each}}
  {{/if}}
  {{#if skills.tags.length}}
  <hr>
  <div class="section-title">Skills</div>
  <span class="skills-inline">{{#each skills.tags}}{{this}}{{#unless @last}} · {{/unless}}{{/each}}</span>
  {{/if}}
  {{#if projects.entries.length}}
  <hr>
  <div class="section-title">Projects</div>
  {{#each projects.entries}}
  <div class="entry">
    <div class="entry-header">
      <span class="entry-title">{{name}}</span>
      <span class="entry-dates">{{date}}</span>
    </div>
    <div class="description">{{{description}}}</div>
  </div>
  {{/each}}
  {{/if}}
</body>
</html>`,
    isActive: true,
    sortOrder: 6,
  },
  {
    id: 'T07',
    name: 'Soft Pastel',
    styleTags: ['soft', 'pastel', 'feminine', 'approachable', 'warm'],
    targetPersonas: ['healthcare', 'education', 'non-profit', 'entry-level'],
    tier: 'free',
    thumbnailUrl:
      'https://cdn.resumeapp.com/templates/thumbnails/t07-soft-pastel.webp',
    htmlTemplate: `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: 'DM Sans', Arial, sans-serif; font-size: 10.5pt; color: #2d2d2d; padding: 40px; }
  .header { background: #fdf2f8; border-radius: 12px; padding: 28px 32px; margin-bottom: 24px; border-left: 6px solid #ec4899; }
  .name { font-size: 22pt; font-weight: 700; color: #831843; }
  .headline { font-size: 11pt; color: #be185d; margin-top: 4px; }
  .contact-row { font-size: 9pt; color: #9d174d; margin-top: 8px; }
  .section-card { background: #fff; border-radius: 8px; border: 1px solid #fce7f3; padding: 20px; margin-bottom: 16px; }
  .section-title { font-size: 10pt; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; color: #ec4899; margin-bottom: 12px; }
  .entry { margin-bottom: 10px; }
  .entry-header { display: flex; justify-content: space-between; }
  .entry-title { font-weight: 600; }
  .entry-sub { color: #9d174d; font-size: 9.5pt; }
  .entry-dates { color: #f9a8d4; font-size: 9pt; }
  .description { font-size: 9.5pt; margin-top: 4px; line-height: 1.5; }
  .tags { display: flex; flex-wrap: wrap; gap: 6px; }
  .tag { background: #fce7f3; color: #be185d; padding: 3px 10px; border-radius: 12px; font-size: 9pt; }
</style>
</head>
<body>
  <div class="header">
    <div class="name">{{contact.fullName}}</div>
    <div class="headline">{{contact.headline}}</div>
    <div class="contact-row">{{contact.email}} · {{contact.phone}} · {{contact.location}} · {{contact.linkedinUrl}}</div>
  </div>
  {{#if summary.text}}
  <div class="section-card">
    <div class="section-title">About Me</div>
    <p class="description">{{summary.text}}</p>
  </div>
  {{/if}}
  {{#if experience.entries.length}}
  <div class="section-card">
    <div class="section-title">Experience</div>
    {{#each experience.entries}}
    <div class="entry">
      <div class="entry-header">
        <span class="entry-title">{{jobTitle}}</span>
        <span class="entry-dates">{{startDate}} – {{#if isPresent}}Present{{else}}{{endDate}}{{/if}}</span>
      </div>
      <div class="entry-sub">{{company}} · {{location}}</div>
      <div class="description">{{{description}}}</div>
    </div>
    {{/each}}
  </div>
  {{/if}}
  {{#if education.entries.length}}
  <div class="section-card">
    <div class="section-title">Education</div>
    {{#each education.entries}}
    <div class="entry">
      <div class="entry-header">
        <span class="entry-title">{{degree}} in {{fieldOfStudy}}</span>
        <span class="entry-dates">{{graduationYear}}</span>
      </div>
      <div class="entry-sub">{{institution}}</div>
    </div>
    {{/each}}
  </div>
  {{/if}}
  {{#if skills.tags.length}}
  <div class="section-card">
    <div class="section-title">Skills</div>
    <div class="tags">{{#each skills.tags}}<span class="tag">{{this}}</span>{{/each}}</div>
  </div>
  {{/if}}
</body>
</html>`,
    isActive: true,
    sortOrder: 7,
  },
  {
    id: 'T08',
    name: 'Portfolio Hybrid',
    styleTags: ['portfolio', 'hybrid', 'showcase', 'project-focused'],
    targetPersonas: ['designer', 'developer', 'freelancer', 'creative-tech'],
    tier: 'pro',
    thumbnailUrl:
      'https://cdn.resumeapp.com/templates/thumbnails/t08-portfolio-hybrid.webp',
    htmlTemplate: `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: 'DM Sans', Arial, sans-serif; font-size: 10.5pt; color: #111; }
  .top-bar { background: #111827; color: white; padding: 40px; display: flex; justify-content: space-between; align-items: flex-end; }
  .name { font-size: 30pt; font-weight: 800; }
  .headline { font-size: 11pt; color: #9ca3af; margin-top: 6px; }
  .contact-block { text-align: right; font-size: 9pt; color: #9ca3af; line-height: 1.8; }
  .content { padding: 36px 40px; }
  .two-col { display: grid; grid-template-columns: 2fr 1fr; gap: 40px; }
  .section-title { font-size: 11pt; font-weight: 700; text-transform: uppercase; letter-spacing: 1.5px; border-bottom: 3px solid #f59e0b; padding-bottom: 6px; margin-bottom: 16px; margin-top: 24px; }
  .section-title:first-child { margin-top: 0; }
  .project-card { border: 1px solid #e5e7eb; border-radius: 8px; padding: 14px; margin-bottom: 12px; }
  .project-name { font-weight: 700; font-size: 11pt; }
  .project-url { color: #f59e0b; font-size: 9pt; }
  .project-desc { font-size: 9.5pt; margin-top: 4px; line-height: 1.5; }
  .entry { margin-bottom: 10px; }
  .entry-header { display: flex; justify-content: space-between; }
  .entry-title { font-weight: 600; }
  .entry-sub { color: #6b7280; font-size: 9.5pt; }
  .entry-dates { font-size: 9pt; color: #9ca3af; }
  .description { font-size: 9.5pt; margin-top: 4px; line-height: 1.5; }
  .tags { display: flex; flex-wrap: wrap; gap: 5px; margin-top: 8px; }
  .tag { background: #fef3c7; color: #92400e; padding: 2px 8px; border-radius: 4px; font-size: 8.5pt; font-weight: 600; }
</style>
</head>
<body>
  <div class="top-bar">
    <div>
      <div class="name">{{contact.fullName}}</div>
      <div class="headline">{{contact.headline}}</div>
    </div>
    <div class="contact-block">
      <div>{{contact.email}}</div>
      <div>{{contact.phone}}</div>
      <div>{{contact.location}}</div>
      <div>{{contact.linkedinUrl}}</div>
    </div>
  </div>
  <div class="content">
    {{#if summary.text}}<p class="description" style="margin-bottom:24px">{{summary.text}}</p>{{/if}}
    <div class="two-col">
      <div>
        {{#if projects.entries.length}}
        <div class="section-title">Featured Projects</div>
        {{#each projects.entries}}
        <div class="project-card">
          <div class="project-name">{{name}}</div>
          {{#if url}}<div class="project-url">{{url}}</div>{{/if}}
          <div class="project-desc">{{{description}}}</div>
        </div>
        {{/each}}
        {{/if}}
        {{#if experience.entries.length}}
        <div class="section-title">Experience</div>
        {{#each experience.entries}}
        <div class="entry">
          <div class="entry-header">
            <span class="entry-title">{{jobTitle}} · {{company}}</span>
            <span class="entry-dates">{{startDate}}–{{#if isPresent}}Now{{else}}{{endDate}}{{/if}}</span>
          </div>
          <div class="description">{{{description}}}</div>
        </div>
        {{/each}}
        {{/if}}
      </div>
      <div>
        {{#if skills.tags.length}}
        <div class="section-title">Skills</div>
        <div class="tags">{{#each skills.tags}}<span class="tag">{{this}}</span>{{/each}}</div>
        {{/if}}
        {{#if education.entries.length}}
        <div class="section-title">Education</div>
        {{#each education.entries}}
        <div class="entry">
          <div class="entry-title">{{degree}}</div>
          <div class="entry-sub">{{institution}}</div>
          <div class="entry-dates">{{graduationYear}}</div>
        </div>
        {{/each}}
        {{/if}}
      </div>
    </div>
  </div>
</body>
</html>`,
    isActive: true,
    sortOrder: 8,
  },
];

// ============================================================
// seed/templates.data.ts — 8 MVP template seed data
// ============================================================

import type { NewTemplate } from '../schema';

/**
 * Minimal Handlebars-like HTML template placeholder.
 * In production, replace htmlTemplate with the full Handlebars/Mustache markup.
 * The {{...}} tokens are replaced by the Puppeteer renderer at export time.
 */
export const TEMPLATE_SEED_DATA: NewTemplate[] = [
  {
    id: 'T01',
    name: 'Minimal Classic',
    styleTags: ['minimal', 'clean', 'ats-friendly'],
    targetPersonas: ['student', 'entry-level', 'career-changer'],
    tier: 'free',
    thumbnailUrl: 'https://cdn.resumeapp.com/templates/thumbs/T01.webp',
    htmlTemplate: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <style>
    body { font-family: 'Helvetica Neue', Arial, sans-serif; margin: 0; padding: 40px; color: #222; font-size: 11pt; line-height: 1.5; }
    h1 { font-size: 22pt; margin: 0 0 4px; }
    .headline { color: #555; font-size: 11pt; margin-bottom: 4px; }
    .contact-row { font-size: 9pt; color: #777; margin-bottom: 24px; }
    h2 { font-size: 11pt; text-transform: uppercase; letter-spacing: 1px; border-bottom: 1px solid #ccc; padding-bottom: 2px; margin: 16px 0 8px; }
    .entry { margin-bottom: 10px; }
    .entry-header { display: flex; justify-content: space-between; font-weight: bold; }
    .entry-sub { color: #555; font-size: 10pt; }
    .tags { display: flex; flex-wrap: wrap; gap: 6px; }
    .tag { background: #f0f0f0; padding: 2px 8px; border-radius: 12px; font-size: 9pt; }
  </style>
</head>
<body>
  <h1>{{contact.fullName}}</h1>
  <div class="headline">{{contact.headline}}</div>
  <div class="contact-row">{{contact.email}} · {{contact.phone}} · {{contact.location}} · {{contact.linkedinUrl}}</div>

  {{#if summary.text}}
  <h2>Summary</h2>
  <p>{{summary.text}}</p>
  {{/if}}

  {{#if experience.entries.length}}
  <h2>Experience</h2>
  {{#each experience.entries}}
  <div class="entry">
    <div class="entry-header"><span>{{jobTitle}}</span><span>{{startDate}} – {{#if isPresent}}Present{{else}}{{endDate}}{{/if}}</span></div>
    <div class="entry-sub">{{company}} · {{location}}</div>
    <div>{{{description}}}</div>
  </div>
  {{/each}}
  {{/if}}

  {{#if education.entries.length}}
  <h2>Education</h2>
  {{#each education.entries}}
  <div class="entry">
    <div class="entry-header"><span>{{degree}} in {{fieldOfStudy}}</span><span>{{graduationYear}}</span></div>
    <div class="entry-sub">{{institution}}{{#if gpa}} · GPA: {{gpa}}{{/if}}{{#if honors}} · {{honors}}{{/if}}</div>
  </div>
  {{/each}}
  {{/if}}

  {{#if skills.tags.length}}
  <h2>Skills</h2>
  <div class="tags">{{#each skills.tags}}<span class="tag">{{this}}</span>{{/each}}</div>
  {{/if}}

  {{#if projects.entries.length}}
  <h2>Projects</h2>
  {{#each projects.entries}}
  <div class="entry">
    <div class="entry-header"><span>{{name}}</span><span>{{date}}</span></div>
    <div>{{{description}}}</div>
    {{#if url}}<div><a href="{{url}}">{{url}}</a></div>{{/if}}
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
    styleTags: ['modern', 'two-column', 'sidebar', 'ats-friendly'],
    targetPersonas: ['software-engineer', 'data-scientist', 'product-manager'],
    tier: 'free',
    thumbnailUrl: 'https://cdn.resumeapp.com/templates/thumbs/T02.webp',
    htmlTemplate: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: 'Inter', Arial, sans-serif; font-size: 10pt; color: #2d2d2d; display: flex; height: 100vh; }
    .sidebar { width: 32%; background: #1a1a2e; color: #eee; padding: 32px 20px; }
    .sidebar h1 { font-size: 18pt; color: #fff; margin-bottom: 4px; }
    .sidebar .headline { color: #a0a0c0; font-size: 10pt; margin-bottom: 16px; }
    .sidebar h2 { font-size: 9pt; text-transform: uppercase; letter-spacing: 1px; color: #7070a0; margin: 20px 0 8px; border-bottom: 1px solid #333; padding-bottom: 4px; }
    .sidebar p { font-size: 9pt; color: #ccc; line-height: 1.6; }
    .tag { display: inline-block; background: #2e2e50; color: #a0c4ff; padding: 3px 8px; border-radius: 12px; font-size: 8pt; margin: 2px 2px 2px 0; }
    .main { flex: 1; padding: 32px 28px; }
    .main h2 { font-size: 10pt; text-transform: uppercase; letter-spacing: 1px; color: #1a1a2e; border-bottom: 2px solid #1a1a2e; padding-bottom: 3px; margin: 20px 0 10px; }
    .entry { margin-bottom: 12px; }
    .entry-header { display: flex; justify-content: space-between; font-weight: 700; font-size: 10pt; }
    .entry-sub { color: #666; font-size: 9pt; margin-bottom: 3px; }
  </style>
</head>
<body>
  <div class="sidebar">
    <h1>{{contact.fullName}}</h1>
    <div class="headline">{{contact.headline}}</div>
    <h2>Contact</h2>
    <p>{{contact.email}}</p>
    <p>{{contact.phone}}</p>
    <p>{{contact.location}}</p>
    <p>{{contact.linkedinUrl}}</p>
    {{#if skills.tags.length}}
    <h2>Skills</h2>
    {{#each skills.tags}}<span class="tag">{{this}}</span>{{/each}}
    {{/if}}
    {{#if summary.text}}
    <h2>About</h2>
    <p>{{summary.text}}</p>
    {{/if}}
  </div>
  <div class="main">
    {{#if experience.entries.length}}
    <h2>Experience</h2>
    {{#each experience.entries}}
    <div class="entry">
      <div class="entry-header"><span>{{jobTitle}}</span><span>{{startDate}} – {{#if isPresent}}Present{{else}}{{endDate}}{{/if}}</span></div>
      <div class="entry-sub">{{company}} · {{location}}</div>
      <div>{{{description}}}</div>
    </div>
    {{/each}}
    {{/if}}
    {{#if education.entries.length}}
    <h2>Education</h2>
    {{#each education.entries}}
    <div class="entry">
      <div class="entry-header"><span>{{degree}} in {{fieldOfStudy}}</span><span>{{graduationYear}}</span></div>
      <div class="entry-sub">{{institution}}{{#if gpa}} · GPA: {{gpa}}{{/if}}</div>
    </div>
    {{/each}}
    {{/if}}
    {{#if projects.entries.length}}
    <h2>Projects</h2>
    {{#each projects.entries}}
    <div class="entry">
      <div class="entry-header"><span>{{name}}</span><span>{{date}}</span></div>
      <div>{{{description}}}</div>
    </div>
    {{/each}}
    {{/if}}
  </div>
</body>
</html>`,
    isActive: true,
    sortOrder: 2,
  },
  {
    id: 'T03',
    name: 'Bold Header',
    styleTags: ['bold', 'colorful', 'creative', 'eye-catching'],
    targetPersonas: ['designer', 'marketing', 'creative'],
    tier: 'free',
    thumbnailUrl: 'https://cdn.resumeapp.com/templates/thumbs/T03.webp',
    htmlTemplate: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <style>
    body { font-family: 'DM Sans', Arial, sans-serif; margin: 0; padding: 0; color: #222; font-size: 10pt; }
    .header { background: linear-gradient(135deg, #6c63ff, #3ecfcf); padding: 36px 40px; color: white; }
    .header h1 { font-size: 26pt; margin: 0 0 4px; }
    .header .headline { font-size: 12pt; opacity: 0.9; }
    .header .contact-row { margin-top: 10px; font-size: 9pt; opacity: 0.8; }
    .content { padding: 28px 40px; }
    h2 { font-size: 11pt; color: #6c63ff; text-transform: uppercase; letter-spacing: 1px; margin: 18px 0 8px; }
    .entry { margin-bottom: 12px; }
    .entry-header { font-weight: 700; }
    .entry-sub { color: #777; font-size: 9pt; }
    .tag { display: inline-block; background: #ede9ff; color: #6c63ff; padding: 3px 10px; border-radius: 12px; font-size: 9pt; margin: 2px; }
  </style>
</head>
<body>
  <div class="header">
    <h1>{{contact.fullName}}</h1>
    <div class="headline">{{contact.headline}}</div>
    <div class="contact-row">{{contact.email}} · {{contact.phone}} · {{contact.location}}</div>
  </div>
  <div class="content">
    {{#if summary.text}}<p>{{summary.text}}</p>{{/if}}
    {{#if experience.entries.length}}
    <h2>Experience</h2>
    {{#each experience.entries}}
    <div class="entry">
      <div class="entry-header">{{jobTitle}} @ {{company}}</div>
      <div class="entry-sub">{{startDate}} – {{#if isPresent}}Present{{else}}{{endDate}}{{/if}} · {{location}}</div>
      <div>{{{description}}}</div>
    </div>
    {{/each}}
    {{/if}}
    {{#if education.entries.length}}
    <h2>Education</h2>
    {{#each education.entries}}
    <div class="entry">
      <div class="entry-header">{{degree}} in {{fieldOfStudy}} — {{institution}}</div>
      <div class="entry-sub">Class of {{graduationYear}}{{#if gpa}} · GPA {{gpa}}{{/if}}</div>
    </div>
    {{/each}}
    {{/if}}
    {{#if skills.tags.length}}
    <h2>Skills</h2>
    {{#each skills.tags}}<span class="tag">{{this}}</span>{{/each}}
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
    styleTags: ['executive', 'formal', 'classic', 'serif'],
    targetPersonas: ['executive', 'manager', 'finance', 'legal'],
    tier: 'pro',
    thumbnailUrl: 'https://cdn.resumeapp.com/templates/thumbs/T04.webp',
    htmlTemplate: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <style>
    body { font-family: 'Georgia', Times, serif; margin: 0; padding: 48px 56px; color: #1a1a1a; font-size: 11pt; }
    .name { font-size: 28pt; font-weight: normal; letter-spacing: 2px; text-align: center; border-bottom: 2px solid #1a1a1a; padding-bottom: 12px; margin-bottom: 8px; }
    .contact-row { text-align: center; font-size: 9pt; color: #555; margin-bottom: 32px; }
    h2 { font-size: 11pt; text-transform: uppercase; letter-spacing: 2px; margin: 24px 0 8px; }
    .divider { border: none; border-top: 1px solid #aaa; margin: 0 0 12px; }
    .entry { margin-bottom: 14px; }
    .entry-header { display: flex; justify-content: space-between; font-weight: bold; }
    .entry-sub { color: #666; font-style: italic; font-size: 10pt; }
  </style>
</head>
<body>
  <div class="name">{{contact.fullName}}</div>
  <div class="contact-row">{{contact.email}} | {{contact.phone}} | {{contact.location}} | {{contact.linkedinUrl}}</div>
  {{#if summary.text}}<p style="text-align:center;color:#555;margin-bottom:24px;">{{summary.text}}</p>{{/if}}
  {{#if experience.entries.length}}
  <h2>Professional Experience</h2><hr class="divider"/>
  {{#each experience.entries}}
  <div class="entry">
    <div class="entry-header"><span>{{jobTitle}}</span><span>{{startDate}} – {{#if isPresent}}Present{{else}}{{endDate}}{{/if}}</span></div>
    <div class="entry-sub">{{company}} · {{location}}</div>
    <div style="margin-top:4px;">{{{description}}}</div>
  </div>
  {{/each}}
  {{/if}}
  {{#if education.entries.length}}
  <h2>Education</h2><hr class="divider"/>
  {{#each education.entries}}
  <div class="entry">
    <div class="entry-header"><span>{{degree}}, {{fieldOfStudy}}</span><span>{{graduationYear}}</span></div>
    <div class="entry-sub">{{institution}}{{#if honors}} — {{honors}}{{/if}}</div>
  </div>
  {{/each}}
  {{/if}}
  {{#if skills.tags.length}}
  <h2>Core Competencies</h2><hr class="divider"/>
  <p>{{skills.tags join ", "}}</p>
  {{/if}}
</body>
</html>`,
    isActive: true,
    sortOrder: 4,
  },
  {
    id: 'T05',
    name: 'Creative Grid',
    styleTags: ['creative', 'grid', 'visual', 'portfolio'],
    targetPersonas: ['designer', 'ux', 'artist', 'photographer'],
    tier: 'pro',
    thumbnailUrl: 'https://cdn.resumeapp.com/templates/thumbs/T05.webp',
    htmlTemplate: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <style>
    body { font-family: 'Helvetica Neue', Arial, sans-serif; margin: 0; padding: 0; background: #fafafa; }
    .hero { background: #ff6b6b; color: white; padding: 40px; display: grid; grid-template-columns: 1fr auto; gap: 20px; }
    .hero h1 { font-size: 24pt; margin: 0 0 6px; }
    .hero .headline { font-size: 12pt; opacity: 0.9; }
    .hero .contact { font-size: 9pt; opacity: 0.8; margin-top: 8px; line-height: 1.8; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 0; }
    .section { padding: 28px 32px; border-right: 1px solid #eee; border-bottom: 1px solid #eee; }
    .section:nth-child(even) { border-right: none; }
    h2 { font-size: 10pt; text-transform: uppercase; letter-spacing: 1.5px; color: #ff6b6b; margin: 0 0 12px; }
    .entry { margin-bottom: 10px; }
    .entry-title { font-weight: 700; font-size: 10pt; }
    .entry-sub { color: #888; font-size: 9pt; }
    .tag { display: inline-block; border: 1px solid #ff6b6b; color: #ff6b6b; padding: 2px 8px; border-radius: 12px; font-size: 8pt; margin: 2px; }
  </style>
</head>
<body>
  <div class="hero">
    <div>
      <h1>{{contact.fullName}}</h1>
      <div class="headline">{{contact.headline}}</div>
      <div class="contact">{{contact.email}}<br/>{{contact.phone}}<br/>{{contact.location}}</div>
    </div>
  </div>
  <div class="grid">
    {{#if experience.entries.length}}
    <div class="section"><h2>Experience</h2>
    {{#each experience.entries}}
    <div class="entry">
      <div class="entry-title">{{jobTitle}}</div>
      <div class="entry-sub">{{company}} · {{startDate}}–{{#if isPresent}}Now{{else}}{{endDate}}{{/if}}</div>
      <div style="font-size:9pt;margin-top:3px;">{{{description}}}</div>
    </div>
    {{/each}}</div>
    {{/if}}
    {{#if projects.entries.length}}
    <div class="section"><h2>Projects</h2>
    {{#each projects.entries}}
    <div class="entry">
      <div class="entry-title">{{name}}</div>
      <div style="font-size:9pt;">{{{description}}}</div>
    </div>
    {{/each}}</div>
    {{/if}}
    {{#if skills.tags.length}}
    <div class="section"><h2>Skills</h2>
    {{#each skills.tags}}<span class="tag">{{this}}</span>{{/each}}
    </div>
    {{/if}}
    {{#if education.entries.length}}
    <div class="section"><h2>Education</h2>
    {{#each education.entries}}
    <div class="entry">
      <div class="entry-title">{{degree}} — {{institution}}</div>
      <div class="entry-sub">{{graduationYear}}</div>
    </div>
    {{/each}}</div>
    {{/if}}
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
    targetPersonas: ['experienced', 'senior-engineer', 'consultant'],
    tier: 'pro',
    thumbnailUrl: 'https://cdn.resumeapp.com/templates/thumbs/T06.webp',
    htmlTemplate: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <style>
    body { font-family: 'Calibri', 'Segoe UI', Arial, sans-serif; margin: 0; padding: 28px 36px; font-size: 9.5pt; line-height: 1.4; color: #111; }
    .header { display: flex; justify-content: space-between; align-items: flex-end; border-bottom: 2px solid #0066cc; padding-bottom: 8px; margin-bottom: 12px; }
    .header h1 { font-size: 20pt; color: #0066cc; margin: 0; }
    .header .contact { text-align: right; font-size: 8.5pt; color: #444; line-height: 1.6; }
    h2 { font-size: 9.5pt; color: #0066cc; text-transform: uppercase; letter-spacing: 1px; margin: 12px 0 5px; }
    hr { border: none; border-top: 1px solid #0066cc; margin: 0 0 6px; }
    .entry { margin-bottom: 8px; }
    .row { display: flex; justify-content: space-between; }
    .bold { font-weight: 700; }
    .gray { color: #666; }
    .tags { display: flex; flex-wrap: wrap; gap: 4px; }
    .tag { background: #e8f0ff; color: #0066cc; padding: 1px 6px; border-radius: 4px; font-size: 8.5pt; }
  </style>
</head>
<body>
  <div class="header">
    <div><h1>{{contact.fullName}}</h1><div style="color:#555;font-size:10pt;">{{contact.headline}}</div></div>
    <div class="contact">{{contact.email}} · {{contact.phone}}<br/>{{contact.location}} · {{contact.linkedinUrl}}</div>
  </div>
  {{#if summary.text}}<p style="margin-bottom:10px;">{{summary.text}}</p>{{/if}}
  {{#if experience.entries.length}}<h2>Experience</h2><hr/>
  {{#each experience.entries}}
  <div class="entry">
    <div class="row"><span class="bold">{{jobTitle}}</span><span class="gray">{{startDate}} – {{#if isPresent}}Present{{else}}{{endDate}}{{/if}}</span></div>
    <div class="gray">{{company}} · {{location}}</div>
    <div style="margin-top:2px;">{{{description}}}</div>
  </div>{{/each}}{{/if}}
  {{#if education.entries.length}}<h2>Education</h2><hr/>
  {{#each education.entries}}
  <div class="entry">
    <div class="row"><span class="bold">{{degree}} in {{fieldOfStudy}}</span><span class="gray">{{graduationYear}}</span></div>
    <div class="gray">{{institution}}{{#if gpa}} · GPA {{gpa}}{{/if}}{{#if honors}} · {{honors}}{{/if}}</div>
  </div>{{/each}}{{/if}}
  {{#if skills.tags.length}}<h2>Skills</h2><hr/>
  <div class="tags">{{#each skills.tags}}<span class="tag">{{this}}</span>{{/each}}</div>{{/if}}
  {{#if projects.entries.length}}<h2>Projects</h2><hr/>
  {{#each projects.entries}}
  <div class="entry">
    <div class="row"><span class="bold">{{name}}</span><span class="gray">{{date}}</span></div>
    <div>{{{description}}}</div>
  </div>{{/each}}{{/if}}
</body>
</html>`,
    isActive: true,
    sortOrder: 6,
  },
  {
    id: 'T07',
    name: 'Soft Pastel',
    styleTags: ['pastel', 'soft', 'friendly', 'warm'],
    targetPersonas: ['teacher', 'nurse', 'social-worker', 'non-profit'],
    tier: 'free',
    thumbnailUrl: 'https://cdn.resumeapp.com/templates/thumbs/T07.webp',
    htmlTemplate: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <style>
    body { font-family: 'Trebuchet MS', Arial, sans-serif; margin: 0; padding: 0; background: #fff; }
    .header { background: #fde8e8; padding: 32px 40px; border-bottom: 3px solid #f9a8a8; }
    .header h1 { font-size: 22pt; color: #c0392b; margin: 0 0 4px; }
    .header .headline { color: #e57373; font-size: 11pt; }
    .header .contact { font-size: 9pt; color: #888; margin-top: 6px; }
    .body { padding: 24px 40px; }
    h2 { font-size: 10.5pt; color: #c0392b; margin: 18px 0 8px; text-transform: uppercase; letter-spacing: 0.5px; }
    .section-line { border: none; border-top: 1px solid #f9a8a8; margin-bottom: 10px; }
    .entry { margin-bottom: 10px; }
    .entry-header { font-weight: bold; }
    .entry-sub { color: #888; font-size: 9pt; }
    .tag { display: inline-block; background: #fde8e8; color: #c0392b; padding: 2px 8px; border-radius: 10px; font-size: 8.5pt; margin: 2px; }
  </style>
</head>
<body>
  <div class="header">
    <h1>{{contact.fullName}}</h1>
    <div class="headline">{{contact.headline}}</div>
    <div class="contact">{{contact.email}} · {{contact.phone}} · {{contact.location}}</div>
  </div>
  <div class="body">
    {{#if summary.text}}<p style="color:#555;margin-bottom:16px;">{{summary.text}}</p>{{/if}}
    {{#if experience.entries.length}}<h2>Experience</h2><hr class="section-line"/>
    {{#each experience.entries}}
    <div class="entry">
      <div class="entry-header">{{jobTitle}} · {{company}}</div>
      <div class="entry-sub">{{location}} · {{startDate}} – {{#if isPresent}}Present{{else}}{{endDate}}{{/if}}</div>
      <div style="margin-top:3px;">{{{description}}}</div>
    </div>{{/each}}{{/if}}
    {{#if education.entries.length}}<h2>Education</h2><hr class="section-line"/>
    {{#each education.entries}}
    <div class="entry">
      <div class="entry-header">{{degree}} in {{fieldOfStudy}}</div>
      <div class="entry-sub">{{institution}} · {{graduationYear}}</div>
    </div>{{/each}}{{/if}}
    {{#if skills.tags.length}}<h2>Skills</h2><hr class="section-line"/>
    {{#each skills.tags}}<span class="tag">{{this}}</span>{{/each}}{{/if}}
    {{#if projects.entries.length}}<h2>Projects</h2><hr class="section-line"/>
    {{#each projects.entries}}
    <div class="entry">
      <div class="entry-header">{{name}}</div>
      <div style="font-size:9pt;">{{{description}}}</div>
    </div>{{/each}}{{/if}}
  </div>
</body>
</html>`,
    isActive: true,
    sortOrder: 7,
  },
  {
    id: 'T08',
    name: 'Portfolio Hybrid',
    styleTags: ['portfolio', 'hybrid', 'visual', 'link-forward'],
    targetPersonas: ['developer', 'ux-designer', 'product', 'freelancer'],
    tier: 'pro',
    thumbnailUrl: 'https://cdn.resumeapp.com/templates/thumbs/T08.webp',
    htmlTemplate: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <style>
    body { font-family: 'Segoe UI', 'Helvetica Neue', Arial, sans-serif; margin: 0; padding: 0; }
    .top { background: #0f172a; color: white; padding: 40px 48px; }
    .top h1 { font-size: 28pt; margin: 0 0 6px; letter-spacing: -0.5px; }
    .top .headline { color: #94a3b8; font-size: 12pt; margin-bottom: 12px; }
    .top .links { display: flex; gap: 20px; font-size: 9pt; }
    .top .links a { color: #38bdf8; text-decoration: none; }
    .content { padding: 32px 48px; }
    h2 { font-size: 10pt; text-transform: uppercase; letter-spacing: 2px; color: #0f172a; border-left: 3px solid #38bdf8; padding-left: 10px; margin: 24px 0 10px; }
    .entry { margin-bottom: 14px; }
    .entry-title { font-weight: 700; font-size: 10.5pt; }
    .entry-meta { color: #64748b; font-size: 9pt; margin-bottom: 3px; }
    .tag { background: #e0f2fe; color: #0284c7; display: inline-block; padding: 2px 8px; border-radius: 6px; font-size: 8.5pt; margin: 2px; }
    .project-url { color: #0284c7; font-size: 8.5pt; }
  </style>
</head>
<body>
  <div class="top">
    <h1>{{contact.fullName}}</h1>
    <div class="headline">{{contact.headline}}</div>
    <div class="links">
      <a href="mailto:{{contact.email}}">{{contact.email}}</a>
      <a href="{{contact.linkedinUrl}}">LinkedIn</a>
      <span style="color:#94a3b8;">{{contact.location}}</span>
    </div>
  </div>
  <div class="content">
    {{#if summary.text}}<p style="color:#475569;margin-bottom:20px;font-size:10.5pt;line-height:1.7;">{{summary.text}}</p>{{/if}}
    {{#if projects.entries.length}}<h2>Featured Projects</h2>
    {{#each projects.entries}}
    <div class="entry">
      <div class="entry-title">{{name}}</div>
      <div class="entry-meta">{{date}}</div>
      <div style="font-size:9.5pt;">{{{description}}}</div>
      {{#if url}}<div><a class="project-url" href="{{url}}">{{url}}</a></div>{{/if}}
    </div>{{/each}}{{/if}}
    {{#if experience.entries.length}}<h2>Experience</h2>
    {{#each experience.entries}}
    <div class="entry">
      <div class="entry-title">{{jobTitle}} @ {{company}}</div>
      <div class="entry-meta">{{startDate}} – {{#if isPresent}}Present{{else}}{{endDate}}{{/if}} · {{location}}</div>
      <div style="font-size:9.5pt;">{{{description}}}</div>
    </div>{{/each}}{{/if}}
    {{#if skills.tags.length}}<h2>Technologies & Skills</h2>
    {{#each skills.tags}}<span class="tag">{{this}}</span>{{/each}}{{/if}}
    {{#if education.entries.length}}<h2>Education</h2>
    {{#each education.entries}}
    <div class="entry">
      <div class="entry-title">{{degree}} in {{fieldOfStudy}}</div>
      <div class="entry-meta">{{institution}} · {{graduationYear}}</div>
    </div>{{/each}}{{/if}}
  </div>
</body>
</html>`,
    isActive: true,
    sortOrder: 8,
  },
];

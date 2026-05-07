import assert from 'node:assert/strict';
import test from 'node:test';
import { analyzeResumeText } from './ats.service.js';

test('analyzeResumeText rewards structure, skills, verbs, and metrics', () => {
  const resume = `
    Education
    Skills: JavaScript, React, Node, Express, MongoDB, SQL, REST API, JWT, Git, Testing
    Projects
    Developed a full stack SaaS app and optimized API latency by 35%.
    Implemented authentication and deployed 3 production services.
    Experience
    Built dashboards used by 120 users.
  `;

  const result = analyzeResumeText(resume, 'Software Engineer');

  assert.ok(result.ATSScore >= 80);
  assert.ok(result.analysis.keywords.includes('react'));
  assert.ok(result.analysis.sectionsFound.includes('projects'));
});

test('analyzeResumeText returns suggestions for thin resumes', () => {
  const result = analyzeResumeText('I am a fresher looking for software jobs. I know coding basics.'.repeat(3));

  assert.ok(result.ATSScore < 60);
  assert.ok(result.suggestions.length >= 3);
});

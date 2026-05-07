const keywordBank = [
  'javascript',
  'react',
  'node',
  'express',
  'mongodb',
  'sql',
  'api',
  'rest',
  'jwt',
  'aws',
  'docker',
  'typescript',
  'python',
  'data structures',
  'algorithms',
  'machine learning',
  'analytics',
  'testing',
  'git'
];

const requiredSections = ['education', 'experience', 'projects', 'skills'];
const actionVerbs = ['built', 'developed', 'designed', 'implemented', 'optimized', 'led', 'created', 'improved', 'deployed', 'analyzed'];

function countMatches(text, values) {
  return values.filter((value) => text.includes(value));
}

export function analyzeResumeText(resumeText, targetRole = 'Software Engineer') {
  const text = resumeText.toLowerCase();
  const keywords = countMatches(text, keywordBank);
  const missingKeywords = keywordBank.filter((keyword) => !keywords.includes(keyword)).slice(0, 8);
  const sectionsFound = requiredSections.filter((section) => text.includes(section));
  const verbsFound = countMatches(text, actionVerbs);
  const measurableAchievements = (resumeText.match(/\b\d+%?|\b\d+x\b/gi) || []).length;

  const keywordScore = Math.min(35, keywords.length * 3);
  const structureScore = Math.round((sectionsFound.length / requiredSections.length) * 25);
  const actionScore = Math.min(20, verbsFound.length * 3);
  const impactScore = Math.min(20, measurableAchievements * 4);
  const ATSScore = Math.min(100, keywordScore + structureScore + actionScore + impactScore);

  const suggestions = [];
  if (missingKeywords.length) suggestions.push(`Add relevant ${targetRole} keywords such as ${missingKeywords.slice(0, 5).join(', ')} where truthful.`);
  if (sectionsFound.length < requiredSections.length) suggestions.push(`Include clear sections for ${requiredSections.filter((section) => !sectionsFound.includes(section)).join(', ')}.`);
  if (verbsFound.length < 5) suggestions.push('Start bullets with strong action verbs like built, optimized, implemented, led, and deployed.');
  if (measurableAchievements < 3) suggestions.push('Quantify impact with metrics such as latency reduced, accuracy improved, users served, or time saved.');
  if (ATSScore >= 80) suggestions.push('Your resume is ATS-friendly. Tailor the top skills and project bullets to each job description for stronger matching.');

  return {
    ATSScore,
    suggestions,
    analysis: {
      keywords,
      missingKeywords,
      sectionsFound,
      weakAreas: suggestions.map((suggestion) => suggestion.split('.')[0])
    }
  };
}

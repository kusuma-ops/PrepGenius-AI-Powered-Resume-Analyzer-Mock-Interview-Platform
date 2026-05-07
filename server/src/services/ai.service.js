import OpenAI from 'openai';

const roleProfiles = {
  'Software Engineer': ['data structures', 'algorithms', 'APIs', 'databases', 'testing', 'system design'],
  SDE: ['data structures', 'algorithms', 'APIs', 'databases', 'testing', 'system design'],
  'Full Stack Developer': ['React', 'Node.js', 'REST APIs', 'MongoDB', 'authentication', 'deployment'],
  'Data Analyst': ['SQL', 'dashboards', 'statistics', 'data cleaning', 'business metrics', 'experiments'],
  'AI/ML Engineer': ['machine learning', 'model evaluation', 'feature engineering', 'MLOps', 'Python', 'data pipelines'],
  'Cybersecurity Analyst': ['network security', 'threat detection', 'incident response', 'IAM', 'vulnerability assessment', 'logs'],
  'Cloud Engineer': ['AWS', 'scalability', 'networking', 'monitoring', 'cost optimization', 'high availability'],
  'DevOps Engineer': ['CI/CD', 'Docker', 'Kubernetes', 'infrastructure as code', 'monitoring', 'reliability'],
  'UI/UX Designer': ['user research', 'wireframes', 'prototyping', 'accessibility', 'design systems', 'usability testing'],
  'HR Interview': ['communication', 'teamwork', 'conflict handling', 'strengths', 'career goals', 'culture fit'],
  'Managerial Roles': ['leadership', 'prioritization', 'stakeholder management', 'mentoring', 'execution', 'conflict resolution']
};

const questionTemplates = [
  { type: 'technical', category: 'fundamentals', text: 'Let us start with {skill}. Explain a core concept in {skill} that a {role} should know, and give a practical example.' },
  { type: 'technical', category: 'problem solving', text: 'Imagine {company} has a production issue related to {skill}. How would you debug and solve it?' },
  { type: 'technical', category: 'design', text: 'How would you design or improve a system that uses {skill} for a {role} responsibility?' },
  { type: 'technical', category: 'tradeoffs', text: 'What tradeoffs would you consider when choosing an approach for {skill} in a {difficulty} level project?' },
  { type: 'behavioral', category: 'communication', text: 'Tell me about a time you explained a complex {skill} topic to someone with less technical background.' },
  { type: 'behavioral', category: 'ownership', text: 'Describe a project where you took ownership of a difficult {role} task. What was your impact?' },
  { type: 'technical', category: 'quality', text: 'How would you test and validate work involving {skill} before releasing it?' },
  { type: 'behavioral', category: 'collaboration', text: 'At {company}, teams often work cross-functionally. How would you collaborate with others while working on {skill}?' },
  { type: 'technical', category: 'optimization', text: 'How would you improve performance, reliability, or user experience in a solution involving {skill}?' },
  { type: 'behavioral', category: 'learning', text: 'If you were assigned a new area related to {skill}, how would you learn it quickly and deliver results?' },
  { type: 'technical', category: 'scenario', text: 'Walk me through your approach to solving a real interview-style scenario involving {skill}.' },
  { type: 'behavioral', category: 'reflection', text: 'What mistake have you made while working on something related to {skill}, and what did you change afterward?' }
];

function getClient() {
  if (!process.env.OPENAI_API_KEY) return null;
  return new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
}

function normalizeCount(questionCount) {
  const count = Number(questionCount) || 3;
  return Math.max(1, Math.min(25, Math.round(count)));
}

function uniqueValues(values) {
  return [...new Set(values.map((value) => String(value || '').trim()).filter(Boolean))];
}

function buildLocalQuestions({ role, difficulty = 'intermediate', company = 'the company', skills = [], questionCount = 3 }) {
  const count = normalizeCount(questionCount);
  const roleSkills = roleProfiles[role] || roleProfiles['Software Engineer'];
  const selectedSkills = uniqueValues([...skills, ...roleSkills]);
  const companyName = company?.trim() || 'the company';
  const seed = Date.now() % questionTemplates.length;

  return Array.from({ length: count }, (_, index) => {
    const template = questionTemplates[(index + seed) % questionTemplates.length];
    const skill = selectedSkills[index % selectedSkills.length] || 'problem solving';
    return {
      prompt: template.text
        .replaceAll('{skill}', skill)
        .replaceAll('{role}', role)
        .replaceAll('{company}', companyName)
        .replaceAll('{difficulty}', difficulty),
      type: template.type,
      category: template.category,
      hint: `Try structuring this with context, approach, tradeoffs, and measurable impact. Focus on ${skill}.`
    };
  });
}

export async function generateQuestions({ role, difficulty = 'intermediate', company = '', skills = [], questionCount = 3 }) {
  const count = normalizeCount(questionCount);
  const client = getClient();
  if (!client) {
    return buildLocalQuestions({ role, difficulty, company, skills, questionCount: count });
  }

  const completion = await client.chat.completions.create({
    model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
    response_format: { type: 'json_object' },
    messages: [
      {
        role: 'system',
        content: 'Return JSON only with a questions array. Each item must have prompt, type technical|behavioral, category, and hint. Make it realistic like a live interviewer. Do not repeat questions.'
      },
      {
        role: 'user',
        content: JSON.stringify({
          instruction: `Generate ${count} ${difficulty} interview questions.`,
          role,
          company,
          skills,
          requirements: [
            'Questions must match the selected role, company context, difficulty, and skills.',
            'Mix technical, scenario-based, and behavioral questions where appropriate.',
            'Avoid fixed/static or repeated questions.',
            'Keep each question conversational as if spoken by an interviewer.'
          ]
        })
      }
    ]
  });

  const parsed = JSON.parse(completion.choices[0].message.content);
  return (parsed.questions || []).slice(0, count);
}
function localEvaluateAnswer({ role, question, answer }) {
  const cleanAnswer = (answer || '').replace(/\s+/g, ' ').trim();
  const words = cleanAnswer.match(/\b[a-zA-Z][a-zA-Z0-9+#.-]*\b/g) || [];
  const wordCount = words.length;

  if (wordCount === 0) {
    return {
      score: 0,
      feedback: 'No answer was submitted. In an interview, silence or an empty response receives no credit.',
      suggestedAnswer: `Start by directly answering the question, then explain your reasoning, give a ${role} example, and close with impact.`
    };
  }

  if (wordCount < 8) {
    return {
      score: 12,
      feedback: 'The answer is too short to evaluate properly. Give at least a few complete sentences with reasoning and an example.',
      suggestedAnswer: `A stronger answer would define the idea, explain the approach for a ${role} role, add one concrete example, and mention the result.`
    };
  }

  const lower = cleanAnswer.toLowerCase();
  const questionTerms = (question.toLowerCase().match(/\b[a-z]{4,}\b/g) || []).filter((term) => !['would', 'what', 'when', 'where', 'describe', 'explain'].includes(term));
  const matchedQuestionTerms = new Set(questionTerms.filter((term) => lower.includes(term))).size;
  const structureMatches = (lower.match(/\b(first|second|because|therefore|for example|tradeoff|result|impact|finally|then)\b/g) || []).length;
  const technicalMatches = (lower.match(/\b(api|database|cache|index|latency|authentication|authorization|token|jwt|query|server|client|complexity|testing|monitoring|security|scalability)\b/g) || []).length;
  const hasExample = /\b(project|example|built|implemented|used|worked|created|developed|optimized)\b/.test(lower);
  const hasMetric = /\b\d+%?|\b\d+x\b/.test(cleanAnswer);

  let score = 0;
  score += Math.min(25, wordCount * 0.8);
  score += Math.min(20, matchedQuestionTerms * 6);
  score += Math.min(20, structureMatches * 5);
  score += Math.min(20, technicalMatches * 4);
  score += hasExample ? 10 : 0;
  score += hasMetric ? 5 : 0;
  score = Math.max(18, Math.min(100, Math.round(score)));

  const feedback = score >= 80
    ? 'Strong answer. It is relevant, structured, and includes useful technical detail.'
    : score >= 60
      ? 'Decent answer, but it needs sharper structure, more depth, and a clearer example or measurable result.'
      : 'Weak answer. It needs a direct explanation, relevant technical details, and a concrete example.';

  return {
    score,
    feedback,
    suggestedAnswer: `A stronger answer would directly address "${question}", explain the steps, mention tradeoffs, give a concrete ${role} example, and close with measurable impact.`
  };
}

export async function evaluateAnswer({ role, question, answer }) {
  const cleanAnswer = (answer || '').replace(/\s+/g, ' ').trim();
  const words = cleanAnswer.match(/\b[a-zA-Z][a-zA-Z0-9+#.-]*\b/g) || [];

  if (words.length < 8) {
    return localEvaluateAnswer({ role, question, answer: cleanAnswer });
  }

  const client = getClient();
  if (!client) {
    return localEvaluateAnswer({ role, question, answer: cleanAnswer });
  }

  const completion = await client.chat.completions.create({
    model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
    response_format: { type: 'json_object' },
    messages: [
      {
        role: 'system',
        content: 'Evaluate interview answers strictly. Empty or irrelevant answers must score 0-20. Weak one-line answers must score below 40. Return JSON only with score 0-100, feedback, and suggestedAnswer.'
      },
      {
        role: 'user',
        content: JSON.stringify({ role, question, answer: cleanAnswer })
      }
    ]
  });

  return JSON.parse(completion.choices[0].message.content);
}


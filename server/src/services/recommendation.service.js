const roleCatalog = [
  {
    title: 'Frontend Engineer',
    companyType: 'Product startup',
    matchKeywords: ['react', 'javascript', 'api', 'typescript', 'testing'],
    focus: 'UI engineering, component architecture, and frontend performance'
  },
  {
    title: 'Backend Engineer',
    companyType: 'SaaS platform',
    matchKeywords: ['node', 'express', 'mongodb', 'sql', 'api', 'docker', 'aws'],
    focus: 'REST APIs, authentication, databases, and scalable services'
  },
  {
    title: 'Full Stack Developer',
    companyType: 'Growth-stage company',
    matchKeywords: ['react', 'node', 'express', 'mongodb', 'jwt', 'rest'],
    focus: 'End-to-end product features across frontend, backend, and deployment'
  },
  {
    title: 'Data Analyst',
    companyType: 'Analytics team',
    matchKeywords: ['sql', 'python', 'analytics', 'machine learning'],
    focus: 'Dashboards, SQL analysis, experiment tracking, and business insights'
  }
];

export function recommendJobsFromResume(resume) {
  const keywords = new Set(resume?.analysis?.keywords || []);
  return roleCatalog
    .map((role) => {
      const matched = role.matchKeywords.filter((keyword) => keywords.has(keyword));
      const matchScore = Math.round((matched.length / role.matchKeywords.length) * 100);
      return {
        ...role,
        matched,
        matchScore,
        nextStep: matched.length
          ? `Prepare examples around ${matched.slice(0, 3).join(', ')}.`
          : 'Add relevant, truthful project keywords before applying.'
      };
    })
    .sort((a, b) => b.matchScore - a.matchScore);
}

export function buildNotifications({ resumes, interviews }) {
  const notifications = [];
  const latestResume = resumes[0];
  const latestInterview = interviews[0];

  if (!latestResume) {
    notifications.push({ type: 'resume', message: 'Upload your first resume to unlock ATS scoring.' });
  } else if (latestResume.ATSScore < 75) {
    notifications.push({ type: 'resume', message: `Latest ATS score is ${latestResume.ATSScore}. Improve keywords and measurable impact before applying.` });
  }

  if (!latestInterview) {
    notifications.push({ type: 'interview', message: 'Start a mock interview to create your first performance baseline.' });
  } else if (latestInterview.averageScore < 70) {
    notifications.push({ type: 'interview', message: `Recent interview average is ${latestInterview.averageScore}. Practice weak areas before the next session.` });
  }

  if (latestResume?.ATSScore >= 80 && latestInterview?.averageScore >= 75) {
    notifications.push({ type: 'ready', message: 'Your profile is application-ready. Tailor the resume to a target job description next.' });
  }

  return notifications;
}

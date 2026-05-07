import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowRight, BarChart3, Bell, Bot, BriefcaseBusiness, FileText, LogOut, Mic, MicOff, Send, ShieldCheck, Trophy, Upload, Volume2 } from 'lucide-react';
import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import './styles.css';
import { api, setAuthToken } from './services/api.js';

function AuthView({ onAuthed }) {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      const endpoint = mode === 'login' ? '/auth/login' : '/auth/register';
      const payload = mode === 'login' ? { email: form.email, password: form.password } : form;
      const { data } = await api.post(endpoint, payload);
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      setAuthToken(data.token);
      onAuthed(data.user);
    } catch (err) {
      setError(err.response?.data?.issues?.[0]?.message || err.response?.data?.message || err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-paper">
      <section className="mx-auto grid min-h-screen max-w-6xl items-center gap-10 px-5 py-10 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <div className="mb-8 flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-md bg-ink text-white"><Bot size={23} /></div>
            <span className="text-xl font-semibold text-ink">PrepPilot AI</span>
          </div>
          <h1 className="max-w-3xl text-4xl font-semibold leading-tight text-ink md:text-6xl">Interview readiness, resume signal, and progress in one workspace.</h1>
          <p className="mt-5 max-w-2xl text-lg text-slate-600">Upload a resume, get ATS-focused suggestions, then practice role-specific interviews with instant scoring and feedback.</p>
          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            {['ATS analysis', 'AI interviews', 'Score trends'].map((item) => (
              <div className="rounded-md border border-slate-200 bg-white p-4 shadow-sm" key={item}>
                <ShieldCheck className="mb-3 text-mint" size={22} />
                <p className="font-medium text-ink">{item}</p>
              </div>
            ))}
          </div>
        </div>
        <form onSubmit={submit} className="rounded-lg bg-white p-6 shadow-soft">
          <div className="mb-6 flex rounded-md bg-slate-100 p-1">
            {['login', 'register'].map((tab) => (
              <button className={`flex-1 rounded px-4 py-2 text-sm font-medium ${mode === tab ? 'bg-white text-ink shadow-sm' : 'text-slate-500'}`} key={tab} type="button" onClick={() => setMode(tab)}>
                {tab === 'login' ? 'Login' : 'Register'}
              </button>
            ))}
          </div>
          {mode === 'register' && <Input label="Name" value={form.name} onChange={(name) => setForm({ ...form, name })} />}
          <Input label="Email" type="email" value={form.email} onChange={(email) => setForm({ ...form, email })} />
          <Input label="Password" type="password" value={form.password} onChange={(password) => setForm({ ...form, password })} minLength={8} />
          {error && <p className="mb-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
          <button className="flex w-full items-center justify-center gap-2 rounded-md bg-ink px-4 py-3 font-medium text-white disabled:opacity-60" disabled={loading}>
            {loading ? 'Please wait...' : mode === 'login' ? 'Login' : 'Create account'} <ArrowRight size={18} />
          </button>
        </form>
      </section>
    </main>
  );
}

function Input({ label, value, onChange, type = 'text', minLength }) {
  return (
    <label className="mb-4 block">
      <span className="mb-1 block text-sm font-medium text-slate-600">{label}</span>
      <input className="w-full rounded-md border border-slate-200 px-3 py-3 outline-none ring-mint/25 focus:ring-4" type={type} value={value} onChange={(event) => onChange(event.target.value)} minLength={minLength} required />
    </label>
  );
}

function App() {
  const initialUser = JSON.parse(localStorage.getItem('user') || 'null');
  const [user, setUser] = useState(initialUser);
  const [active, setActive] = useState('dashboard');
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setAuthToken(localStorage.getItem('token'));
  }, []);

  async function loadDashboard() {
    if (!user) return;
    setLoading(true);
    try {
      const { data } = await api.get('/dashboard');
      setDashboard(data);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, [user]);

  function logout() {
    localStorage.clear();
    setAuthToken(null);
    setUser(null);
  }

  if (!user) return <AuthView onAuthed={setUser} />;

  return (
    <main className="min-h-screen bg-paper text-ink">
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-md bg-ink text-white"><Bot size={22} /></div>
            <div>
              <p className="font-semibold">PrepPilot AI</p>
              <p className="text-xs text-slate-500">{user.email}</p>
            </div>
          </div>
          <button className="icon-btn" onClick={logout} title="Logout"><LogOut size={18} /></button>
        </div>
      </header>
      <div className="mx-auto grid max-w-7xl gap-6 px-5 py-6 lg:grid-cols-[240px_1fr]">
        <nav className="h-fit rounded-lg bg-white p-2 shadow-sm">
          {[
            ['dashboard', BarChart3, 'Dashboard'],
            ['resume', FileText, 'Resume'],
            ['interview', Bot, 'Interview'],
            ['analytics', BarChart3, 'Analytics'],
            ['jobs', BriefcaseBusiness, 'Jobs'],
            ['leaderboard', Trophy, 'Leaderboard']
          ].map(([key, Icon, label]) => (
            <button className={`nav-item ${active === key ? 'bg-ink text-white' : 'text-slate-600 hover:bg-slate-100'}`} key={key} onClick={() => setActive(key)}>
              <Icon size={18} /> {label}
            </button>
          ))}
        </nav>
        <section>
          {active === 'dashboard' && <Dashboard data={dashboard} loading={loading} />}
          {active === 'resume' && <ResumeUpload onDone={loadDashboard} data={dashboard} />}
          {active === 'interview' && <InterviewChat onDone={loadDashboard} />}
          {active === 'analytics' && <Analytics data={dashboard} />}
          {active === 'jobs' && <Jobs />}
          {active === 'leaderboard' && <Leaderboard />}
        </section>
      </div>
    </main>
  );
}

function Dashboard({ data, loading }) {
  const analytics = data?.analytics || {};
  return (
    <div className="space-y-6">
      <PageTitle title="Dashboard" subtitle={loading ? 'Refreshing your workspace...' : 'Your resume and interview readiness snapshot'} />
      <div className="grid gap-4 md:grid-cols-4">
        <Metric label="Latest ATS" value={analytics.latestATSScore || 0} suffix="/100" />
        <Metric label="Interview Avg" value={analytics.averageInterviewScore || 0} suffix="/100" />
        <Metric label="Resumes" value={analytics.resumeCount || 0} />
        <Metric label="Interviews" value={analytics.interviewCount || 0} />
      </div>
      <Panel title="Readiness Notifications">
        <div className="space-y-2">
          {(data?.notifications || []).map((item, index) => (
            <div className="flex items-start gap-3 rounded-md bg-slate-50 p-3 text-sm text-slate-700" key={`${item.type}-${index}`}>
              <Bell className="mt-0.5 text-coral" size={17} />
              <span>{item.message}</span>
            </div>
          ))}
          {!data?.notifications?.length && <p className="text-slate-500">No notifications yet.</p>}
        </div>
      </Panel>
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Recent Resumes">
          <List items={data?.resumes || []} empty="No resumes uploaded yet." render={(item) => `${item.originalName} - ATS ${item.ATSScore}/100`} />
        </Panel>
        <Panel title="Interview History">
          <List items={data?.interviews || []} empty="No interviews yet." render={(item) => `${item.role} - Avg ${item.averageScore}/100`} />
        </Panel>
      </div>
    </div>
  );
}

function ResumeUpload({ onDone, data }) {
  const [file, setFile] = useState(null);
  const [resumeText, setResumeText] = useState('');
  const [targetRole, setTargetRole] = useState('Software Engineer');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const latest = result || data?.resumes?.[0];

  async function upload(event) {
    event.preventDefault();
    setError('');

    if (!file && resumeText.trim().length < 80) {
      setError('Upload a PDF/DOCX resume or paste at least 80 characters of resume text.');
      return;
    }

    setLoading(true);
    try {
      let analyzed;
      if (file) {
        const body = new FormData();
        body.append('resume', file);
        body.append('targetRole', targetRole);
        const response = await api.post('/resume/upload', body);
        analyzed = response.data;
      } else {
        const response = await api.post('/resume/analyze-text', { resumeText, targetRole });
        analyzed = response.data;
      }

      setResult(analyzed);
      setFile(null);
      setResumeText('');
      onDone();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Resume analysis failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <PageTitle title="Resume Analyzer" subtitle="Upload a PDF/DOCX resume or paste resume text for ATS scoring and suggestions." />
      <form onSubmit={upload} className="rounded-lg bg-white p-5 shadow-sm">
        <div className="grid gap-4 md:grid-cols-[1fr_220px_auto]">
          <input className="rounded-md border border-slate-200 p-3" type="file" accept=".pdf,.docx" onChange={(event) => setFile(event.target.files[0])} />
          <input className="rounded-md border border-slate-200 p-3" value={targetRole} onChange={(event) => setTargetRole(event.target.value)} placeholder="Target role" />
          <button className="flex items-center justify-center gap-2 rounded-md bg-coral px-5 py-3 font-medium text-white disabled:opacity-60" disabled={loading}>
            <Upload size={18} /> {loading ? 'Analyzing...' : 'Analyze'}
          </button>
        </div>
        <textarea
          className="mt-4 min-h-36 w-full rounded-md border border-slate-200 p-3 outline-none ring-mint/25 focus:ring-4"
          value={resumeText}
          onChange={(event) => setResumeText(event.target.value)}
          placeholder="Optional: paste resume text here if file upload does not work or your PDF is scanned/image-only."
        />
        {error && <p className="mt-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
      </form>
      {latest && <AtsResult resume={latest} />}
    </div>
  );
}
function AtsResult({ resume }) {
  return (
    <Panel title={`ATS Result - ${resume.ATSScore}/100`}>
      <div className="mb-4 h-3 overflow-hidden rounded-full bg-slate-100">
        <div className="h-full bg-mint" style={{ width: `${resume.ATSScore}%` }} />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <div>
          <p className="mb-2 font-medium">Suggestions</p>
          <List items={resume.suggestions || []} empty="No suggestions yet." render={(item) => item} />
        </div>
        <div>
          <p className="mb-2 font-medium">Matched Keywords</p>
          <div className="flex flex-wrap gap-2">
            {(resume.analysis?.keywords || []).map((keyword) => <span className="tag" key={keyword}>{keyword}</span>)}
          </div>
        </div>
      </div>
    </Panel>
  );
}

function getSpeechRecognition() {
  return window.SpeechRecognition || window.webkitSpeechRecognition || null;
}

function speakText(text) {
  if (!window.speechSynthesis || !text) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = 0.95;
  utterance.pitch = 1;
  utterance.lang = 'en-US';
  window.speechSynthesis.speak(utterance);
}

function InterviewChat({ onDone }) {
  const roles = [
    'Software Engineer',
    'Full Stack Developer',
    'Data Analyst',
    'AI/ML Engineer',
    'Cybersecurity Analyst',
    'Cloud Engineer',
    'DevOps Engineer',
    'UI/UX Designer',
    'HR Interview',
    'Managerial Roles',
    'Other'
  ];
  const skillOptions = ['React', 'Node.js', 'MongoDB', 'SQL', 'Python', 'JavaScript', 'AWS', 'Docker', 'Kubernetes', 'Machine Learning', 'Cybersecurity', 'Communication'];
  const [role, setRole] = useState('Software Engineer');
  const [customRole, setCustomRole] = useState('');
  const [difficulty, setDifficulty] = useState('intermediate');
  const [company, setCompany] = useState('');
  const [selectedSkills, setSelectedSkills] = useState(['JavaScript', 'React']);
  const [customSkills, setCustomSkills] = useState('');
  const [questionChoice, setQuestionChoice] = useState('3');
  const [customQuestionCount, setCustomQuestionCount] = useState(7);
  const [session, setSession] = useState(null);
  const [current, setCurrent] = useState(0);
  const [answer, setAnswer] = useState('');
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [voiceMessage, setVoiceMessage] = useState('AI Interviewer: How many questions would you like to attempt?');
  const [recognizer, setRecognizer] = useState(null);

  const finalRole = role === 'Other' ? customRole.trim() || 'General Interview' : role;
  const questionCount = questionChoice === 'custom' ? Number(customQuestionCount) || 3 : Number(questionChoice);
  const finalSkills = [...selectedSkills, ...customSkills.split(',').map((skill) => skill.trim()).filter(Boolean)];

  function toggleSkill(skill) {
    setSelectedSkills((currentSkills) => currentSkills.includes(skill)
      ? currentSkills.filter((item) => item !== skill)
      : [...currentSkills, skill]);
  }

  async function start() {
    setLoading(true);
    setAnswer('');
    setShowHint(false);
    setVoiceMessage('AI Interviewer: Preparing a realistic interview for your selected role and skills...');
    try {
      const { data } = await api.post('/interview/start', {
        role: finalRole,
        difficulty,
        company,
        skills: finalSkills,
        questionCount
      });
      setSession(data);
      setCurrent(0);
      const firstQuestion = data.questions?.[0]?.prompt;
      setVoiceMessage(`AI Interviewer: Great, we will attempt ${data.questions.length} question(s). Here is question 1.`);
      speakText(`Great, we will attempt ${data.questions.length} questions for your ${finalRole} interview. Here is question one. ${firstQuestion}`);
    } catch (err) {
      setVoiceMessage(err.response?.data?.message || 'Could not start the interview. Check the server and try again.');
    } finally {
      setLoading(false);
    }
  }

  function askCurrentQuestion() {
    const prompt = session?.questions?.[current]?.prompt;
    speakText(prompt);
    setVoiceMessage('AI Interviewer: I repeated the question. Take your time and answer when ready.');
  }

  async function startListening() {
    if (!window.isSecureContext) {
      setVoiceMessage('Mic needs a secure browser context. Open the app at http://localhost:5173, not a LAN/IP address.');
      return;
    }

    const SpeechRecognition = getSpeechRecognition();
    if (!SpeechRecognition) {
      setVoiceMessage('Speech recognition is not supported here. Use Google Chrome or Microsoft Edge, or type your answer below.');
      return;
    }

    try {
      if (navigator.mediaDevices?.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        stream.getTracks().forEach((track) => track.stop());
      }
    } catch (error) {
      setVoiceMessage('Microphone permission was blocked. Click the lock icon in the address bar, allow Microphone, then refresh.');
      return;
    }

    let hadError = false;
    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.interimResults = true;
    recognition.continuous = true;

    recognition.onstart = () => {
      setListening(true);
      setVoiceMessage('AI Interviewer: Listening now. Speak your answer clearly.');
    };

    recognition.onresult = (event) => {
      let transcript = '';
      for (let index = 0; index < event.results.length; index += 1) {
        transcript += event.results[index][0].transcript;
      }
      setAnswer(transcript.trim());
    };

    recognition.onerror = (event) => {
      hadError = true;
      setListening(false);
      const messages = {
        'not-allowed': 'Microphone permission denied. Click the lock icon, allow Microphone, then refresh.',
        'no-speech': 'No speech detected. Click Answer by voice again and speak louder/closer to the mic.',
        'audio-capture': 'No microphone was found. Check your headset or Windows input device.',
        network: 'Speech service network error. Chrome/Edge speech recognition needs internet access.',
        aborted: 'Recording was stopped. Click Answer by voice to try again.'
      };
      setVoiceMessage(messages[event.error] || `Mic error: ${event.error}. Try Chrome/Edge and allow microphone access.`);
    };

    recognition.onend = () => {
      setListening(false);
      if (!hadError) {
        setVoiceMessage('AI Interviewer: Recording stopped. Submit when your answer looks correct.');
      }
    };

    try {
      recognition.start();
      setRecognizer(recognition);
    } catch (error) {
      setListening(false);
      setVoiceMessage('Could not start recording. Refresh the page and try again.');
    }
  }

  function stopListening() {
    recognizer?.stop();
    setListening(false);
  }

  async function submitAnswer(event) {
    event.preventDefault();
    stopListening();
    setLoading(true);
    setVoiceMessage('AI Interviewer: Evaluating your answer...');
    try {
      const { data } = await api.post('/interview/answer', { interviewId: session._id, questionIndex: current, answer });
      setSession(data.interview);
      setAnswer('');
      onDone();
      const hasNext = current < data.interview.questions.length - 1;
      const feedbackLine = `Your score is ${data.evaluation.score} out of 100. ${data.evaluation.feedback}`;
      speakText(hasNext ? `${feedbackLine} When you are ready, move to the next question.` : `${feedbackLine} That completes your interview.`);
      setVoiceMessage(hasNext ? 'AI Interviewer: Mini feedback is ready. Move to the next question when you are ready.' : 'AI Interviewer: Interview completed. Review your final score and analytics.');
    } catch (err) {
      setVoiceMessage(err.response?.data?.message || 'Could not submit the answer. Try again.');
    } finally {
      setLoading(false);
    }
  }

  function chooseQuestion(index) {
    stopListening();
    setCurrent(index);
    setAnswer('');
    setShowHint(false);
    const prompt = session?.questions?.[index]?.prompt;
    if (prompt) {
      setVoiceMessage(`AI Interviewer: Question ${index + 1} selected.`);
      speakText(prompt);
    }
  }

  const question = session?.questions?.[current];

  return (
    <div className="space-y-6">
      <PageTitle title="Voice Mock Interview" subtitle="Configure the interview, then let the bot ask realistic role-specific questions." />
      <div className="rounded-lg bg-white p-5 shadow-sm">
        <div className="mb-4 rounded-md bg-slate-50 p-4 text-slate-700">AI Interviewer: How many questions would you like to attempt?</div>
        <div className="mb-4 flex flex-wrap gap-2">
          {['3', '5', '10'].map((count) => (
            <button className={`rounded-md px-4 py-2 font-medium ${questionChoice === count ? 'bg-ink text-white' : 'bg-slate-100 text-ink'}`} key={count} onClick={() => setQuestionChoice(count)} type="button">
              {count} Questions
            </button>
          ))}
          <button className={`rounded-md px-4 py-2 font-medium ${questionChoice === 'custom' ? 'bg-ink text-white' : 'bg-slate-100 text-ink'}`} onClick={() => setQuestionChoice('custom')} type="button">Custom Number</button>
          {questionChoice === 'custom' && <input className="w-28 rounded-md border border-slate-200 p-2" min="1" max="25" type="number" value={customQuestionCount} onChange={(event) => setCustomQuestionCount(event.target.value)} />}
        </div>
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
          <select className="rounded-md border border-slate-200 p-3" value={role} onChange={(event) => setRole(event.target.value)}>
            {roles.map((item) => <option key={item}>{item}</option>)}
          </select>
          <select className="rounded-md border border-slate-200 p-3" value={difficulty} onChange={(event) => setDifficulty(event.target.value)}>
            <option>beginner</option>
            <option>intermediate</option>
            <option>advanced</option>
          </select>
          <input className="rounded-md border border-slate-200 p-3" value={company} onChange={(event) => setCompany(event.target.value)} placeholder="Company, e.g. Infosys" />
          <button className="rounded-md bg-ink px-5 py-3 font-medium text-white disabled:opacity-60" onClick={start} disabled={loading}>{loading ? 'Starting...' : 'Start Interview'}</button>
        </div>
        {role === 'Other' && <input className="mt-3 w-full rounded-md border border-slate-200 p-3" value={customRole} onChange={(event) => setCustomRole(event.target.value)} placeholder="Enter custom role" />}
        <div className="mt-4">
          <p className="mb-2 text-sm font-medium text-slate-600">Choose skills for question generation</p>
          <div className="flex flex-wrap gap-2">
            {skillOptions.map((skill) => (
              <button className={`rounded-full px-3 py-1 text-sm font-medium ${selectedSkills.includes(skill) ? 'bg-mint text-white' : 'bg-slate-100 text-slate-600'}`} key={skill} onClick={() => toggleSkill(skill)} type="button">{skill}</button>
            ))}
          </div>
          <input className="mt-3 w-full rounded-md border border-slate-200 p-3" value={customSkills} onChange={(event) => setCustomSkills(event.target.value)} placeholder="Add custom skills separated by commas, e.g. DBMS, OS, DSA" />
        </div>
      </div>
      {question && (
        <Panel title={`Question ${current + 1} of ${session.questions.length}`}>
          <div className="mb-4 grid gap-4 lg:grid-cols-[220px_1fr]">
            <div className="rounded-lg bg-ink p-5 text-center text-white">
              <div className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-white/10"><Bot size={40} /></div>
              <p className="mt-4 font-semibold">AI Interviewer</p>
              <p className="mt-2 text-sm text-slate-300">{listening ? 'Listening to you now' : `${session.role} interview`}</p>
            </div>
            <div>
              <div className="chat-bubble mb-3">{question.prompt}</div>
              <div className="flex flex-wrap gap-2">
                <button className="flex items-center gap-2 rounded-md bg-slate-100 px-4 py-2 font-medium text-ink" onClick={askCurrentQuestion} type="button"><Volume2 size={18} /> Ask again</button>
                <button className="flex items-center gap-2 rounded-md bg-slate-100 px-4 py-2 font-medium text-ink" onClick={() => setShowHint(!showHint)} type="button">{showHint ? 'Hide hint' : 'Show hint'}</button>
                <button className={`flex items-center gap-2 rounded-md px-4 py-2 font-medium text-white ${listening ? 'bg-red-500' : 'bg-mint'}`} onClick={listening ? stopListening : startListening} type="button">
                  {listening ? <MicOff size={18} /> : <Mic size={18} />}
                  {listening ? 'Stop recording' : 'Answer by voice'}
                </button>
              </div>
              {showHint && <p className="mt-3 rounded-md bg-amber-50 p-3 text-sm text-amber-800">Hint: {question.hint || 'Use context, approach, tradeoffs, and impact.'}</p>}
              <p className="mt-3 rounded-md bg-slate-50 p-3 text-sm text-slate-600">{voiceMessage}</p>
            </div>
          </div>
          {question.answer !== undefined && question.score !== undefined && (
            <div className="mb-4 rounded-md border border-slate-200 p-4">
              <p className="font-medium">Score: {question.score}/100</p>
              <p className="mt-2 text-slate-600">{question.feedback}</p>
              <p className="mt-2 text-sm text-steel">{question.suggestedAnswer}</p>
            </div>
          )}
          <form onSubmit={submitAnswer} className="space-y-3">
            <textarea className="min-h-28 w-full rounded-md border border-slate-200 p-3 outline-none ring-mint/25 focus:ring-4" value={answer} onChange={(event) => setAnswer(event.target.value)} placeholder="Your spoken answer appears here. You can edit it before submitting. Leave blank and submit only if you want to skip with 0 score." />
            <button className="flex items-center justify-center gap-2 rounded-md bg-coral px-5 py-3 font-medium text-white disabled:opacity-60" disabled={loading} title="Submit answer"><Send size={19} /> {answer.trim() ? 'Submit answer' : 'Skip with 0'}</button>
          </form>
          <div className="mt-4 flex flex-wrap gap-2">
            {session.questions.map((item, index) => (
              <button className={`h-9 w-9 rounded-md text-sm ${current === index ? 'bg-ink text-white' : item.score !== undefined ? 'bg-mint text-white' : 'bg-slate-100 text-slate-600'}`} key={`${item.prompt}-${index}`} onClick={() => chooseQuestion(index)}>
                {index + 1}
              </button>
            ))}
          </div>
        </Panel>
      )}
    </div>
  );
}
function Analytics({ data }) {
  const chartData = useMemo(() => (data?.interviews || []).slice().reverse().map((item, index) => ({
    name: `#${index + 1}`,
    score: item.averageScore
  })), [data]);

  return (
    <div className="space-y-6">
      <PageTitle title="Analytics" subtitle="Track readiness trends and repeated weak areas." />
      <Panel title="Interview Score Trend">
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <XAxis dataKey="name" />
              <YAxis domain={[0, 100]} />
              <Tooltip />
              <Line type="monotone" dataKey="score" stroke="#2FBF71" strokeWidth={3} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Panel>
      <Panel title="Weak Areas">
        <List items={data?.analytics?.weakAreas || []} empty="Weak areas will appear after scored interviews." render={(item) => `${item.name}: ${item.count} time(s)`} />
      </Panel>
    </div>
  );
}

function Jobs() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/jobs/recommendations')
      .then((response) => setData(response.data))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <PageTitle title="Job Recommendations" subtitle={loading ? 'Matching roles from your resume...' : data?.sourceResume ? `Based on ${data.sourceResume}` : 'Upload a resume to personalize matches.'} />
      <div className="grid gap-4 lg:grid-cols-2">
        {(data?.jobs || []).map((job) => (
          <section className="rounded-lg bg-white p-5 shadow-sm" key={job.title}>
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-lg font-semibold">{job.title}</h3>
                <p className="text-sm text-slate-500">{job.companyType}</p>
              </div>
              <span className="rounded-md bg-mint px-3 py-1 text-sm font-semibold text-white">{job.matchScore}%</span>
            </div>
            <p className="mt-4 text-slate-600">{job.focus}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {job.matched.length ? job.matched.map((keyword) => <span className="tag" key={keyword}>{keyword}</span>) : <span className="text-sm text-slate-500">No keyword matches yet</span>}
            </div>
            <p className="mt-4 rounded-md bg-slate-50 p-3 text-sm text-slate-700">{job.nextStep}</p>
          </section>
        ))}
      </div>
    </div>
  );
}

function Leaderboard() {
  const [leaders, setLeaders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/jobs/leaderboard')
      .then((response) => setLeaders(response.data))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <PageTitle title="Leaderboard" subtitle={loading ? 'Loading top interview scores...' : 'Top mock interview performers by best score.'} />
      <Panel title="Top Scores">
        <div className="space-y-2">
          {leaders.map((leader, index) => (
            <div className="grid grid-cols-[44px_1fr_auto] items-center gap-3 rounded-md bg-slate-50 p-3" key={`${leader.name}-${index}`}>
              <div className="grid h-9 w-9 place-items-center rounded-md bg-ink font-semibold text-white">{index + 1}</div>
              <div>
                <p className="font-medium">{leader.name}</p>
                <p className="text-sm text-slate-500">{leader.sessions} session(s)</p>
              </div>
              <p className="text-lg font-semibold text-mint">{leader.bestScore}/100</p>
            </div>
          ))}
          {!leaders.length && <p className="text-slate-500">Leaderboard appears after scored interviews.</p>}
        </div>
      </Panel>
    </div>
  );
}

function PageTitle({ title, subtitle }) {
  return (
    <div>
      <h2 className="text-3xl font-semibold text-ink">{title}</h2>
      <p className="mt-1 text-slate-600">{subtitle}</p>
    </div>
  );
}

function Metric({ label, value, suffix = '' }) {
  return (
    <div className="rounded-lg bg-white p-5 shadow-sm">
      <p className="text-sm text-slate-500">{label}</p>
      <p className="mt-2 text-3xl font-semibold">{value}<span className="text-base text-slate-400">{suffix}</span></p>
    </div>
  );
}

function Panel({ title, children }) {
  return (
    <section className="rounded-lg bg-white p-5 shadow-sm">
      <h3 className="mb-4 text-lg font-semibold">{title}</h3>
      {children}
    </section>
  );
}

function List({ items, empty, render }) {
  if (!items.length) return <p className="text-slate-500">{empty}</p>;
  return <ul className="space-y-2">{items.map((item, index) => <li className="rounded-md bg-slate-50 p-3 text-sm text-slate-700" key={item._id || item.name || index}>{render(item)}</li>)}</ul>;
}

createRoot(document.getElementById('root')).render(<App />);






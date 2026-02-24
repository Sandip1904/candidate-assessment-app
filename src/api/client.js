import axios from 'axios';

const apiClient = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' }
});

const mockAssessments = [
  { id: '1', title: 'React Web Development', status: 'Active', questionsCount: 3 },
  { id: '2', title: 'Cyber Security Fundamentals', status: 'Active', questionsCount: 3 }
];

const mockQuestions = [
  { id: 'q1', text: 'What is a common method to prevent Cross-Site Scripting (XSS)?', options: [{ id: 'o1', text: 'Using global variables' }, { id: 'o2', text: 'Sanitizing user input' }, { id: 'o3', text: 'Disabling HTTPS' }, { id: 'o4', text: 'Storing tokens in LocalStorage' }] },
  { id: 'q2', text: 'In React, what is the virtual DOM?', options: [{ id: 'o1', text: 'A direct copy of the actual DOM' }, { id: 'o2', text: 'An in-memory representation of UI' }, { id: 'o3', text: 'A backend server' }, { id: 'o4', text: 'A CSS preprocessor' }] },
  { id: 'q3', text: 'Which hook should be used to perform side effects?', options: [{ id: 'o1', text: 'useContext' }, { id: 'o2', text: 'useEffect' }, { id: 'o3', text: 'useReducer' }, { id: 'o4', text: 'useMemo' }] }
];

const correctAnswers = { q1: 'o2', q2: 'o2', q3: 'o2' };

const mockResults = [
  { attemptId: 'a1', candidateName: 'Alice Johnson', score: 100, date: '2026-02-23' },
  { attemptId: 'a2', candidateName: 'Bob Smith', score: 66.7, date: '2026-02-22' },
  { attemptId: 'a4', candidateName: 'Sandip Swain', score: 100, date: '2026-02-24' },
  { attemptId: 'a3', candidateName: 'Charlie Davis', score: 33.3, date: '2026-02-24' }
];

const parsePayload = (data) => {
  if (typeof data === 'object' && data !== null) return data;
  try { return JSON.parse(data); } catch { return {}; }
};

apiClient.interceptors.request.use(async (config) => {
  await new Promise(resolve => setTimeout(resolve, 600)); 

  const url = config.url;
  
  if (url === '/assessments' && config.method === 'get') {
    config.adapter = () => Promise.resolve({ data: mockAssessments, status: 200 });
  }
  else if (url === '/attempts/start' && config.method === 'post') {
    const payload = parsePayload(config.data);
    const exists = mockAssessments.find(a => a.id === payload.assessmentId);
    
    if (!exists) {
      config.adapter = () => Promise.reject({ response: { status: 404, data: { message: 'Assessment not found' } } });
      return config;
    }
    config.adapter = () => Promise.resolve({ data: { attemptId: `att-${Date.now()}`, questions: mockQuestions }, status: 200 });
  }
  else if (url.includes('/submit') && config.method === 'post') {
    const payload = parsePayload(config.data);
    const answers = payload?.answers || {};
    
    let correct = 0;
    const totalQuestions = Object.keys(correctAnswers).length;
    
    for (const [qId, selectedOpt] of Object.entries(answers)) {
      if (correctAnswers[qId] === selectedOpt) correct++;
    }
    
    const score = totalQuestions > 0 ? ((correct / totalQuestions) * 100) : 0;
    config.adapter = () => Promise.resolve({ data: { score: score.toFixed(1) }, status: 200 });
  }
  else if (url.includes('/results') && config.method === 'get') {
    config.adapter = () => Promise.resolve({ data: mockResults, status: 200 });
  }

  return config;
});

export default apiClient;
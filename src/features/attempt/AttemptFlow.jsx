import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import apiClient from '../../api/client';
import { Card, Button, Input, ErrorAlert } from '../../components/UI';

const AttemptFlow = () => {
  const { assessmentId } = useParams();
  const navigate = useNavigate();
  
  const [view, setView] = useState('register');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  
  const [candidate, setCandidate] = useState({ name: '', email: '' });
  const [attemptId, setAttemptId] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [finalScore, setFinalScore] = useState(null);

  useEffect(() => {
    const savedState = sessionStorage.getItem(`assessment_${assessmentId}`);
    if (savedState) {
      try {
        const parsed = JSON.parse(savedState);
        if (parsed.attemptId && parsed.questions?.length > 0) {
          setAttemptId(parsed.attemptId);
          setQuestions(parsed.questions);
          setAnswers(parsed.answers || {});
          setCurrentQIndex(parsed.currentQIndex || 0);
          setCandidate(parsed.candidate || { name: '', email: '' });
          setView('quiz');
        }
      } catch (e) {
        sessionStorage.removeItem(`assessment_${assessmentId}`);
      }
    }
  }, [assessmentId]);

  useEffect(() => {
    if (view === 'quiz' && attemptId) {
      sessionStorage.setItem(`assessment_${assessmentId}`, JSON.stringify({
        attemptId, questions, answers, currentQIndex, candidate
      }));
    }
  }, [view, attemptId, questions, answers, currentQIndex, candidate, assessmentId]);

  const handleStartAttempt = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');
    try {
      const response = await apiClient.post('/attempts/start', { assessmentId, candidate });
      if (response.data && response.data.questions) {
        setAttemptId(response.data.attemptId);
        setQuestions(response.data.questions);
        setView('quiz');
      } else {
        throw new Error('Invalid response from server.');
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to start assessment. Invalid ID.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSelectAnswer = (questionId, optionId) => {
    if (isSubmitting) return;
    setAnswers(prev => ({ ...prev, [questionId]: optionId }));
  };

  const handleSubmitAttempt = async () => {
    setIsSubmitting(true);
    setError('');
    try {
      const response = await apiClient.post(`/attempts/${attemptId}/submit`, { answers });
      setFinalScore(response.data.score);
      sessionStorage.removeItem(`assessment_${assessmentId}`);
      setView('result');
    } catch (err) {
      setError('Failed to submit assessment.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: '600px' }}>
      
      {view === 'register' && (
        <Card>
          <h1 className="text-2xl mb-2">Candidate Assessment</h1>
          <p className="text-muted mb-6">Please enter your details to begin the test.</p>
          
          {error && <ErrorAlert message={error} />}
          
          <form onSubmit={handleStartAttempt}>
            <Input 
              label="Full Name" 
              required 
              value={candidate.name}
              onChange={(e) => setCandidate({ ...candidate, name: e.target.value })}
            />
            <Input 
              label="Email Address" 
              type="email" 
              required 
              value={candidate.email}
              onChange={(e) => setCandidate({ ...candidate, email: e.target.value })}
            />
            <div className="mt-6 flex justify-between items-center">
              <Button variant="outline" onClick={() => navigate('/admin')} disabled={isSubmitting}>Cancel</Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Starting...' : 'Start Assessment'}
              </Button>
            </div>
          </form>
        </Card>
      )}

      {view === 'quiz' && questions.length > 0 && questions[currentQIndex] && (
        <Card>
          <div className="flex justify-between items-center mb-6">
            <span className="text-muted">Question {currentQIndex + 1} of {questions.length}</span>
            <span className="text-muted text-sm">Attempt ID: {attemptId?.slice(0, 8)}...</span>
          </div>

          <h2 className="text-xl mb-6">{questions[currentQIndex].text}</h2>
          
          <div className="flex-col gap-2">
            {questions[currentQIndex].options.map(option => {
              const isSelected = answers[questions[currentQIndex].id] === option.id;
              return (
                <label key={option.id} className={`option-label ${isSelected ? 'option-selected' : ''} ${isSubmitting ? 'disabled' : ''}`}>
                  <input
                    type="radio"
                    name={`question-${questions[currentQIndex].id}`}
                    value={option.id}
                    checked={isSelected}
                    onChange={() => handleSelectAnswer(questions[currentQIndex].id, option.id)}
                    disabled={isSubmitting}
                  />
                  <span>{option.text}</span>
                </label>
              );
            })}
          </div>

          {error && <ErrorAlert message={error} />}

          <div className="flex justify-between mt-6">
            <Button 
              variant="outline" 
              disabled={currentQIndex === 0 || isSubmitting} 
              onClick={() => setCurrentQIndex(prev => prev - 1)}
            >
              Previous
            </Button>
            
            {currentQIndex === questions.length - 1 ? (
              <Button 
                onClick={handleSubmitAttempt} 
                disabled={!answers[questions[currentQIndex].id] || isSubmitting}
              >
                {isSubmitting ? 'Submitting...' : 'Submit Assessment'}
              </Button>
            ) : (
              <Button 
                onClick={() => setCurrentQIndex(prev => prev + 1)}
                disabled={!answers[questions[currentQIndex].id] || isSubmitting}
              >
                Next
              </Button>
            )}
          </div>
        </Card>
      )}

      {view === 'result' && (
        <Card className="text-center">
          <div className="mb-4 text-4xl">🎉</div>
          <h2 className="text-2xl mb-2">Assessment Completed!</h2>
          <p className="text-muted mb-6">Thank you, {candidate.name}. Your results have been recorded.</p>
          <div className="mt-4 mb-6">
            <span className="text-muted block">Your Score</span>
            <span className="text-2xl font-bold" style={{ color: 'var(--success)' }}>{finalScore}%</span>
          </div>
          <Button onClick={() => navigate('/admin')}>Return to Dashboard</Button>
        </Card>
      )}
    </div>
  );
};

export default AttemptFlow;
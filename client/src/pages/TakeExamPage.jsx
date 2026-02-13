import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../App';

function TakeExamPage() {
  const { id } = useParams();
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const [exam, setExam] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [attemptId, setAttemptId] = useState(null);
  const [answers, setAnswers] = useState({});
  const [score, setScore] = useState(null);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(null);
  const [startTime, setStartTime] = useState(null);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (user.role !== 'student') {
      navigate('/');
      return;
    }
    const startAttempt = async () => {
      try {
        // Fetch exam details first
        const resExam = await fetch(`/api/exams`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const examsData = await resExam.json();
        if (!resExam.ok) throw new Error('Failed to load exam');
        const examData = examsData.find(e => e.id === Number(id));
        if (!examData) throw new Error('Exam not found');
        setExam(examData);

        const resAttempt = await fetch(`/api/exams/${id}/attempts`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          }
        });
        const aData = await resAttempt.json();
        if (!resAttempt.ok) throw new Error(aData.message || 'Failed to start attempt');
        setAttemptId(aData.attemptId);
        setStartTime(Date.now());

        const resQ = await fetch(`/api/exams/${id}/questions`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const qData = await resQ.json();
        if (!resQ.ok) throw new Error(qData.message || 'Failed to load questions');
        setQuestions(qData);
      } catch (err) {
        setError(err.message);
      }
    };
    startAttempt();
  }, [user, token, id, navigate]);

  // Timer effect
  useEffect(() => {
    if (!exam || !startTime || score !== null) return;

    const durationMs = exam.duration_minutes * 60 * 1000;
    const updateTimer = () => {
      const elapsed = Date.now() - startTime;
      const remaining = Math.max(0, durationMs - elapsed);
      setTimeRemaining(remaining);

      if (remaining === 0 && !submitting) {
        handleSubmit();
      }
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [exam, startTime, score, submitting]);

  const selectOption = (questionId, option) => {
    setAnswers((prev) => ({ ...prev, [questionId]: option }));
  };

  const handleSubmit = async () => {
    if (!attemptId || submitting) return;
    setSubmitting(true);
    setError('');
    try {
      const payload = {
        answers: Object.entries(answers).map(([question_id, selected_option]) => ({
          question_id: Number(question_id),
          selected_option
        }))
      };
      const res = await fetch(`/api/attempts/${attemptId}/submit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to submit exam');
      setScore(data.score);
      setTimeRemaining(0);
    } catch (err) {
      setError(err.message);
      setSubmitting(false);
    }
  };

  const formatTime = (ms) => {
    if (ms === null) return '--:--';
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  const getTimerClass = () => {
    if (!timeRemaining) return 'timer';
    const minutes = Math.floor(timeRemaining / 60000);
    if (minutes < 5) return 'timer danger';
    if (minutes < 10) return 'timer warning';
    return 'timer';
  };

  const progressPercentage = questions.length > 0 
    ? (Object.keys(answers).length / questions.length) * 100 
    : 0;

  if (!user || user.role !== 'student') return null;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
        <div>
          <h2 className="page-title" style={{ marginBottom: '0.25rem' }}>
            {exam ? exam.title : 'Exam session'}
          </h2>
          <p className="page-subtitle" style={{ marginBottom: 0 }}>
            Answer all questions and submit when you are done. Your responses are saved when you submit the exam.
          </p>
        </div>
        {timeRemaining !== null && (
          <div className={getTimerClass()}>
            {formatTime(timeRemaining)}
          </div>
        )}
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {questions.length > 0 && (
        <div className="exam-progress">
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.85rem', color: '#c4b5fd' }}>
              <span>Progress</span>
              <span>{Object.keys(answers).length} / {questions.length} answered</span>
            </div>
            <div className="progress-bar">
              <div 
                className="progress-fill" 
                style={{ width: `${progressPercentage}%` }}
              />
            </div>
          </div>
        </div>
      )}

      <div className="glass-panel">
        {questions.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '2rem' }}>
            <div className="loading-spinner" style={{ margin: '0 auto 1rem' }} />
            <p style={{ fontSize: '0.9rem', color: '#c4b5fd' }}>Loading questions…</p>
          </div>
        ) : score !== null ? (
          <div className="score-display">
            <h3>Exam Completed!</h3>
            <div className="score-value">{score}/{questions.length}</div>
            <p style={{ margin: 0, color: '#c4b5fd', fontSize: '0.9rem' }}>
              {score === questions.length 
                ? 'Perfect score! 🎉' 
                : score >= questions.length * 0.7 
                ? 'Great job! 👍' 
                : 'Keep practicing! 💪'}
            </p>
            <div style={{ marginTop: '1.5rem' }}>
              <button className="btn btn-primary" onClick={() => navigate('/results')}>
                View All Results
              </button>
            </div>
          </div>
        ) : (
          <>
            {questions.map((q, idx) => (
              <div className="question-card" key={q.id}>
                <div className="exam-header">
                  <div>
                    <span className="status-pill">Question {idx + 1} of {questions.length}</span>
                  </div>
                  {answers[q.id] && (
                    <span style={{ fontSize: '0.75rem', color: '#14b8a6' }}>✓ Answered</span>
                  )}
                </div>
                <p style={{ fontSize: '1rem', fontWeight: 500, marginBottom: '1rem', lineHeight: 1.6 }}>
                  {q.text}
                </p>
                <div className="options-grid">
                  {['A', 'B', 'C', 'D'].map((optKey) => {
                    const key = optKey.toLowerCase();
                    const label = q[`option_${key}`];
                    return (
                      <button
                        key={optKey}
                        type="button"
                        className={
                          'option-btn' + (answers[q.id] === optKey ? ' selected' : '')
                        }
                        onClick={() => selectOption(q.id, optKey)}
                      >
                        <span style={{ fontWeight: 600, marginRight: '0.5rem' }}>{optKey}.</span>
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center',
              marginTop: '2rem',
              paddingTop: '1.5rem',
              borderTop: '1px solid rgba(168, 85, 247, 0.2)'
            }}>
              <div>
                <div style={{ fontSize: '0.85rem', color: '#c4b5fd', marginBottom: '0.25rem' }}>
                  Completion Status
                </div>
                <div style={{ fontSize: '1rem', fontWeight: 600 }}>
                  {Object.keys(answers).length} of {questions.length} questions answered
                </div>
              </div>
              <button 
                className="btn btn-primary" 
                onClick={handleSubmit} 
                disabled={submitting || Object.keys(answers).length === 0}
                style={{ minWidth: '140px' }}
              >
                {submitting ? (
                  <>
                    <span className="loading-spinner" style={{ marginRight: '0.5rem' }} />
                    Submitting…
                  </>
                ) : (
                  'Submit Exam'
                )}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default TakeExamPage;


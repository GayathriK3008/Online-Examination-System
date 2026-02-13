import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../App';

function ManageExamsPage() {
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const [exams, setExams] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [duration, setDuration] = useState(60);
  const [selectedExam, setSelectedExam] = useState(null);
  const [qText, setQText] = useState('');
  const [optA, setOptA] = useState('');
  const [optB, setOptB] = useState('');
  const [optC, setOptC] = useState('');
  const [optD, setOptD] = useState('');
  const [correct, setCorrect] = useState('A');
  const [questions, setQuestions] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const isPrivileged = user && (user.role === 'teacher' || user.role === 'admin');

  const fetchExams = async () => {
    try {
      const res = await fetch('/api/exams', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to load exams');
      setExams(data);
    } catch (err) {
      setError(err.message);
    }
  };

  const fetchQuestions = async (examId) => {
    try {
      const res = await fetch(`/api/exams/${examId}/questions`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to load questions');
      setQuestions(data);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (!isPrivileged) {
      navigate('/');
      return;
    }
    fetchExams();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, token]);

  const handleCreateExam = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      const res = await fetch('/api/exams', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          title,
          description,
          duration_minutes: Number(duration)
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to create exam');
      setTitle('');
      setDescription('');
      setDuration(60);
      setSuccess('Exam created successfully.');
      fetchExams();
      setSelectedExam(data.id);
      fetchQuestions(data.id);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleAddQuestion = async (e) => {
    e.preventDefault();
    if (!selectedExam) {
      setError('Select an exam first.');
      return;
    }
    setError('');
    setSuccess('');
    try {
      const res = await fetch(`/api/exams/${selectedExam}/questions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          text: qText,
          option_a: optA,
          option_b: optB,
          option_c: optC,
          option_d: optD,
          correct_option: correct
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to add question');
      setQText('');
      setOptA('');
      setOptB('');
      setOptC('');
      setOptD('');
      setCorrect('A');
      setSuccess('Question added.');
      fetchQuestions(selectedExam);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSelectExam = (examId) => {
    setSelectedExam(examId);
    fetchQuestions(examId);
  };

  if (!user || !isPrivileged) return null;

  return (
    <div>
      <h2 className="page-title">Manage exams</h2>
      <p className="page-subtitle">
        Create exams, add questions and options, and review the exam structure before publishing to students.
      </p>
      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}
      <div className="glass-panel" style={{ marginBottom: '1.5rem' }}>
        <form onSubmit={handleCreateExam}>
          <div className="form-field">
            <label>Exam title</label>
            <input value={title} onChange={(e) => setTitle(e.target.value)} required />
          </div>
          <div className="form-field">
            <label>Description</label>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>
          <div className="form-field">
            <label>Duration (minutes)</label>
            <input
              type="number"
              min="1"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
            />
          </div>
          <button className="btn btn-primary" type="submit">
            Create exam
          </button>
        </form>
      </div>

      <div className="glass-panel" style={{ marginBottom: '1.5rem' }}>
        <h3 style={{ marginTop: 0, marginBottom: '0.8rem', fontSize: '1rem' }}>Existing exams</h3>
        {exams.length === 0 ? (
          <p style={{ fontSize: '0.9rem', color: '#c4b5fd' }}>No exams created yet.</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Duration</th>
                <th>Created by</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {exams.map((exam) => (
                <tr key={exam.id}>
                  <td>{exam.title}</td>
                  <td>{exam.duration_minutes} min</td>
                  <td>{exam.creator_name}</td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-outline"
                      onClick={() => handleSelectExam(exam.id)}
                    >
                      Edit questions
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {selectedExam && (
        <div className="glass-panel">
          <h3 style={{ marginTop: 0, marginBottom: '0.8rem', fontSize: '1rem' }}>
            Questions for selected exam
          </h3>
          <form onSubmit={handleAddQuestion} style={{ marginBottom: '1rem' }}>
            <div className="form-field">
              <label>Question text</label>
              <textarea value={qText} onChange={(e) => setQText(e.target.value)} required />
            </div>
            <div className="form-field">
              <label>Option A</label>
              <input value={optA} onChange={(e) => setOptA(e.target.value)} required />
            </div>
            <div className="form-field">
              <label>Option B</label>
              <input value={optB} onChange={(e) => setOptB(e.target.value)} required />
            </div>
            <div className="form-field">
              <label>Option C</label>
              <input value={optC} onChange={(e) => setOptC(e.target.value)} required />
            </div>
            <div className="form-field">
              <label>Option D</label>
              <input value={optD} onChange={(e) => setOptD(e.target.value)} required />
            </div>
            <div className="form-field">
              <label>Correct option</label>
              <select value={correct} onChange={(e) => setCorrect(e.target.value)}>
                <option value="A">A</option>
                <option value="B">B</option>
                <option value="C">C</option>
                <option value="D">D</option>
              </select>
            </div>
            <button className="btn btn-primary" type="submit">
              Add question
            </button>
          </form>
          {questions.length === 0 ? (
            <p style={{ fontSize: '0.9rem', color: '#c4b5fd' }}>No questions added yet.</p>
          ) : (
            questions.map((q, idx) => (
              <div className="question-card" key={q.id}>
                <div style={{ fontSize: '0.8rem', color: '#fbbf24', marginBottom: '0.2rem' }}>
                  Question {idx + 1}
                </div>
                <p style={{ fontSize: '0.9rem' }}>{q.text}</p>
                <div className="options-grid">
                  {['A', 'B', 'C', 'D'].map((optKey) => {
                    const key = optKey.toLowerCase();
                    const label = q[`option_${key}`];
                    return (
                      <div key={optKey} className="option-btn">
                        {optKey}. {label}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

export default ManageExamsPage;


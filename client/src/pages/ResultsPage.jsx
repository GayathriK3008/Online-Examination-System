import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../App';

function ResultsPage() {
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const [attempts, setAttempts] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (user.role !== 'student') {
      navigate('/');
      return;
    }
    const fetchAttempts = async () => {
      try {
        const res = await fetch('/api/my/attempts', {
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || 'Failed to load results');
        setAttempts(data);
      } catch (err) {
        setError(err.message);
      }
    };
    fetchAttempts();
  }, [user, token, navigate]);

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getScoreColor = (score, total) => {
    if (score === null) return '#c4b5fd';
    const percentage = (score / total) * 100;
    if (percentage >= 80) return '#14b8a6';
    if (percentage >= 60) return '#fbbf24';
    return '#ef4444';
  };

  if (!user || user.role !== 'student') return null;

  const totalAttempts = attempts.length;
  const completedAttempts = attempts.filter(a => a.completed_at).length;
  const avgScore = completedAttempts > 0
    ? attempts
        .filter(a => a.score !== null)
        .reduce((sum, a) => sum + (a.score || 0), 0) / completedAttempts
    : 0;

  return (
    <div>
      <h2 className="page-title">My results</h2>
      <p className="page-subtitle">
        Review the history of exams you have attempted along with scores and timestamps.
      </p>
      {error && <div className="alert alert-error">{error}</div>}
      
      {attempts.length > 0 && (
        <div className="card-grid" style={{ marginBottom: '2rem' }}>
          <div className="card">
            <h3>Total Attempts</h3>
            <p style={{ fontSize: '1.5rem', fontWeight: 700, color: '#f5f3ff', marginTop: '0.5rem' }}>
              {totalAttempts}
            </p>
          </div>
          <div className="card">
            <h3>Completed</h3>
            <p style={{ fontSize: '1.5rem', fontWeight: 700, color: '#14b8a6', marginTop: '0.5rem' }}>
              {completedAttempts}
            </p>
          </div>
          <div className="card">
            <h3>Average Score</h3>
            <p style={{ fontSize: '1.5rem', fontWeight: 700, color: '#f97316', marginTop: '0.5rem' }}>
              {completedAttempts > 0 ? avgScore.toFixed(1) : '-'}
            </p>
          </div>
        </div>
      )}

      <div className="glass-panel">
        {attempts.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem' }}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📊</div>
            <p style={{ fontSize: '1rem', color: '#c4b5fd', marginBottom: '0.5rem' }}>
              No attempts recorded yet.
            </p>
            <p style={{ fontSize: '0.85rem', color: '#a78bfa' }}>
              Complete an exam to see your results here.
            </p>
          </div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Exam</th>
                <th>Started</th>
                <th>Completed</th>
                <th>Score</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {attempts.map((a) => {
                const isCompleted = a.completed_at !== null;
                return (
                  <tr key={a.id}>
                    <td>
                      <div style={{ fontWeight: 500 }}>{a.title}</div>
                    </td>
                    <td style={{ fontSize: '0.85rem', color: '#c4b5fd' }}>
                      {formatDate(a.started_at)}
                    </td>
                    <td style={{ fontSize: '0.85rem', color: '#c4b5fd' }}>
                      {isCompleted ? formatDate(a.completed_at) : '-'}
                    </td>
                    <td>
                      {a.score !== null ? (
                        <span style={{ 
                          fontWeight: 600, 
                          color: getScoreColor(a.score, 10),
                          fontSize: '1rem'
                        }}>
                          {a.score}
                        </span>
                      ) : (
                        <span style={{ color: '#c4b5fd' }}>-</span>
                      )}
                    </td>
                    <td>
                      {isCompleted ? (
                        <span className="chip" style={{ background: 'rgba(20, 184, 166, 0.2)', color: '#a7f3d0' }}>
                          Completed
                        </span>
                      ) : (
                        <span className="status-pill">In Progress</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default ResultsPage;


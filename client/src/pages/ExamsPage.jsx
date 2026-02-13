import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../App';

function ExamsPage() {
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const [exams, setExams] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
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
    fetchExams();
  }, [user, token, navigate]);

  if (!user) return null;

  return (
    <div>
      <h2 className="page-title">Available exams</h2>
      <p className="page-subtitle">
        Browse and start exams assigned to your account. Once started, the timer begins immediately.
      </p>
      {error && <div className="alert alert-error">{error}</div>}
      <div className="glass-panel">
        {exams.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem' }}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📝</div>
            <p style={{ fontSize: '1rem', color: '#c4b5fd', marginBottom: '0.5rem' }}>
              No exams available yet.
            </p>
            <p style={{ fontSize: '0.85rem', color: '#a78bfa' }}>
              Check back later or contact your instructor.
            </p>
          </div>
        ) : (
          <>
            <div style={{ marginBottom: '1rem', fontSize: '0.85rem', color: '#c4b5fd' }}>
              {exams.length} exam{exams.length !== 1 ? 's' : ''} available
            </div>
            <table className="table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Created by</th>
                  <th>Duration</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {exams.map((exam) => (
                  <tr key={exam.id}>
                    <td>
                      <div style={{ fontWeight: 500 }}>{exam.title}</div>
                      {exam.description && (
                        <div style={{ fontSize: '0.8rem', color: '#c4b5fd', marginTop: '0.25rem' }}>
                          {exam.description}
                        </div>
                      )}
                    </td>
                    <td>{exam.creator_name}</td>
                    <td>
                      <span className="chip">{exam.duration_minutes} min</span>
                    </td>
                    <td>
                      <Link to={`/exams/${exam.id}/take`} className="btn btn-primary">
                        Start exam →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}
      </div>
    </div>
  );
}

export default ExamsPage;


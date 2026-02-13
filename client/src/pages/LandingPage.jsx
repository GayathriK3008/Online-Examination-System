import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../App';

function LandingPage() {
  const { user } = useAuth();

  return (
    <>
      <section className="hero">
        <div>
          <div className="badge">Next‑gen assessment platform</div>
          <h1 className="hero-title">
            Conduct secure{' '}
            <span className="hero-highlight">
              online examinations
            </span>{' '}
            with confidence.
          </h1>
          <p className="hero-subtitle">
            Role‑based dashboards for administrators, teachers, and students. Create exams in minutes,
            monitor performance in real time, and deliver a focused test‑taking experience from any device.
          </p>
          <div className="hero-stats">
            <div className="hero-stat">
              <strong>Role aware</strong>
              Separate views for admins, teachers, and students keep everything organised.
            </div>
            <div className="hero-stat">
              <strong>Auto grading</strong>
              Objective questions are scored instantly with detailed attempt history.
            </div>
          </div>
          <div className="button-row">
            {user ? (
              <>
                {user.role === 'student' && (
                  <Link to="/exams" className="btn btn-primary">
                    View available exams
                  </Link>
                )}
                {(user.role === 'teacher' || user.role === 'admin') && (
                  <Link to="/manage-exams" className="btn btn-primary">
                    Create or manage exams
                  </Link>
                )}
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-primary">
                  Sign in to portal
                </Link>
                <Link to="/register" className="btn btn-outline">
                  New here? Register
                </Link>
              </>
            )}
          </div>
        </div>
        <div className="glass-panel">
          <div className="glass-panel-header">
            <span className="pill">Live preview · Student session</span>
            <span style={{ fontSize: '0.8rem', color: '#fbbf24' }}>Focus mode</span>
          </div>
          <div className="question-card">
            <div className="exam-header">
              <div>
                <div className="chip">Sample exam</div>
                <div style={{ marginTop: '0.3rem', fontSize: '0.9rem' }}>
                  Fundamentals of Computer Science
                </div>
              </div>
              <div className="timer">Time remaining · 44:15</div>
            </div>
            <p style={{ fontSize: '0.9rem' }}>
              Which of the following best describes an online examination system?
            </p>
            <div className="options-grid">
              <button className="option-btn selected">A. A platform to create and conduct tests digitally</button>
              <button className="option-btn">B. A local text editor installed on a single PC</button>
              <button className="option-btn">C. A system for printing and scanning answer sheets only</button>
              <button className="option-btn">D. None of the above</button>
            </div>
          </div>
          <p style={{ fontSize: '0.8rem', color: '#c4b5fd', marginTop: '0.8rem' }}>
            Responsive layout, keyboard‑friendly controls, and distraction‑free mode help students stay focused.
          </p>
        </div>
      </section>

      <section className="card-grid">
        <article className="card">
          <h3>For Administrators</h3>
          <p>Bootstrap the platform, create admin &amp; teacher accounts, and monitor overall activity.</p>
        </article>
        <article className="card">
          <h3>For Teachers</h3>
          <p>Create exams, add questions and options, and review student attempts &amp; scores.</p>
        </article>
        <article className="card">
          <h3>For Students</h3>
          <p>Take scheduled exams, receive instant scores, and review attempt history anytime.</p>
        </article>
      </section>
    </>
  );
}

export default LandingPage;


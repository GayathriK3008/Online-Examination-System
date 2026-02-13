const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('./db');
const { authRequired, requireRole, JWT_SECRET } = require('./middleware');

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

// Helper to run db operations with Promise
function run(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) reject(err);
      else resolve(this);
    });
  });
}

function get(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
}

function all(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
}

// Seed default admin if not exists
(async () => {
  const existingAdmin = await get('SELECT * FROM users WHERE email = ?', ['admin@example.com']).catch(() => null);
  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash('admin123', 10);
    await run(
      'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)',
      ['Admin', 'admin@example.com', passwordHash, 'admin']
    );
    console.log('Seeded default admin: admin@example.com / admin123');
  }
})();

// Auth routes
app.post('/api/auth/register', async (req, res) => {
  const { name, email, password, role } = req.body;
  if (!name || !email || !password || !role) {
    return res.status(400).json({ message: 'Missing fields' });
  }
  if (!['admin', 'teacher', 'student'].includes(role)) {
    return res.status(400).json({ message: 'Invalid role' });
  }
  try {
    const hash = await bcrypt.hash(password, 10);
    await run(
      'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)',
      [name, email, hash, role]
    );
    return res.status(201).json({ message: 'User registered' });
  } catch (err) {
    if (err && err.message && err.message.includes('UNIQUE')) {
      return res.status(400).json({ message: 'Email already in use' });
    }
    return res.status(500).json({ message: 'Server error' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: 'Missing fields' });
  }
  try {
    const user = await get('SELECT * FROM users WHERE email = ?', [email]);
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });
    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) return res.status(401).json({ message: 'Invalid credentials' });

    const token = jwt.sign(
      { id: user.id, role: user.role, name: user.name, email: user.email },
      JWT_SECRET,
      { expiresIn: '8h' }
    );
    return res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
  } catch (err) {
    return res.status(500).json({ message: 'Server error' });
  }
});

// Exams (teachers/admin)
app.get('/api/exams', authRequired, async (req, res) => {
  try {
    const exams = await all(
      `SELECT exams.*, users.name as creator_name
       FROM exams
       JOIN users ON users.id = exams.created_by`
    );
    res.json(exams);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

app.post('/api/exams', authRequired, requireRole('admin', 'teacher'), async (req, res) => {
  const { title, description, duration_minutes } = req.body;
  if (!title || !duration_minutes) {
    return res.status(400).json({ message: 'Missing fields' });
  }
  try {
    const result = await run(
      'INSERT INTO exams (title, description, duration_minutes, created_by) VALUES (?, ?, ?, ?)',
      [title, description || '', duration_minutes, req.user.id]
    );
    res.status(201).json({ id: result.lastID });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Questions for an exam
app.get('/api/exams/:examId/questions', authRequired, async (req, res) => {
  const examId = req.params.examId;
  try {
    const questions = await all(
      'SELECT id, text, option_a, option_b, option_c, option_d FROM questions WHERE exam_id = ?',
      [examId]
    );
    res.json(questions);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

app.post('/api/exams/:examId/questions', authRequired, requireRole('admin', 'teacher'), async (req, res) => {
  const examId = req.params.examId;
  const { text, option_a, option_b, option_c, option_d, correct_option } = req.body;
  if (!text || !option_a || !option_b || !option_c || !option_d || !correct_option) {
    return res.status(400).json({ message: 'Missing fields' });
  }
  try {
    const result = await run(
      `INSERT INTO questions (exam_id, text, option_a, option_b, option_c, option_d, correct_option)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [examId, text, option_a, option_b, option_c, option_d, correct_option]
    );
    res.status(201).json({ id: result.lastID });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Attempts (students)
app.post('/api/exams/:examId/attempts', authRequired, requireRole('student'), async (req, res) => {
  const examId = req.params.examId;
  try {
    const result = await run(
      'INSERT INTO attempts (exam_id, student_id) VALUES (?, ?)',
      [examId, req.user.id]
    );
    res.status(201).json({ attemptId: result.lastID });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

app.post('/api/attempts/:attemptId/submit', authRequired, requireRole('student'), async (req, res) => {
  const attemptId = req.params.attemptId;
  const { answers } = req.body; // [{ question_id, selected_option }]
  if (!Array.isArray(answers)) {
    return res.status(400).json({ message: 'Invalid answers' });
  }
  try {
    // verify attempt belongs to student
    const attempt = await get('SELECT * FROM attempts WHERE id = ?', [attemptId]);
    if (!attempt || attempt.student_id !== req.user.id) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    let score = 0;
    for (const ans of answers) {
      const q = await get('SELECT * FROM questions WHERE id = ?', [ans.question_id]);
      if (!q) continue;
      const isCorrect = q.correct_option === ans.selected_option ? 1 : 0;
      if (isCorrect) score += 1;
      await run(
        'INSERT INTO answers (attempt_id, question_id, selected_option, is_correct) VALUES (?, ?, ?, ?)',
        [attemptId, ans.question_id, ans.selected_option, isCorrect]
      );
    }

    await run(
      'UPDATE attempts SET completed_at = CURRENT_TIMESTAMP, score = ? WHERE id = ?',
      [score, attemptId]
    );

    res.json({ score });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// View results
app.get('/api/my/attempts', authRequired, requireRole('student'), async (req, res) => {
  try {
    const attempts = await all(
      `SELECT attempts.*, exams.title
       FROM attempts
       JOIN exams ON exams.id = attempts.exam_id
       WHERE student_id = ?
       ORDER BY started_at DESC`,
      [req.user.id]
    );
    res.json(attempts);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

app.get('/api/exams/:examId/attempts', authRequired, requireRole('admin', 'teacher'), async (req, res) => {
  const examId = req.params.examId;
  try {
    const rows = await all(
      `SELECT attempts.*, users.name as student_name
       FROM attempts
       JOIN users ON users.id = attempts.student_id
       WHERE exam_id = ?
       ORDER BY started_at DESC`,
      [examId]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

app.get('/', (req, res) => {
  res.send('Online Examination System API');
});

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});


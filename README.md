## Online Examination System

Full‑stack online examination platform with role‑based access for **administrators**, **teachers**, and **students**.

### Features

- **Authentication & Roles**
  - Email/password login with JWT
  - Roles: `admin`, `teacher`, `student`
  - Seeded default admin: `admin@example.com` / `admin123`

- **Admins & Teachers**
  - Create exams with title, description, duration
  - Add multiple‑choice questions (4 options, one correct answer)
  - View exams and their structure

- **Students**
  - See list of available exams
  - Start an exam (attempt is created)
  - Answer questions and submit
  - View score immediately after submission
  - See history of past attempts and scores

### Tech Stack

- **Backend**: Node.js, Express, SQLite (`sqlite3`), JWT, bcrypt
- **Frontend**: React, React Router, Vite

---

### 1. Setup Instructions

From the project root (`online-exam-system`), run:

```bash
# 1. Install backend dependencies
cd server
npm install

# 2. Run the backend
npm run dev
```

Backend runs on `http://localhost:4000` and will create a `data.sqlite` file automatically.

In a **second terminal**, run the frontend:

```bash
cd ../client
npm install
npm run dev
```

Frontend runs on `http://localhost:5173` and proxies `/api` calls to the backend.

> Make sure both the backend and frontend are running at the same time.

---

### 2. Using the System

- **Login as Admin**
  - Go to `http://localhost:5173`
  - Click **Sign in**
  - Use: `admin@example.com` / `admin123`
  - As admin you can also create teacher and student accounts from the **Register** page (or share it with others).

- **Register Other Roles**
  - Click **New here? Register**
  - Choose role: `Student`, `Teacher`, or `Administrator`
  - After registration, sign in from the login page.

- **Create an Exam (Teacher/Admin)**
  - Sign in as a teacher or admin
  - Open **Manage exams**
  - Fill the **Exam title**, optional **Description**, and **Duration**
  - Click **Create exam**
  - Select the exam from the **Existing exams** table using **Edit questions**
  - Add questions with four options and select the correct option

- **Take an Exam (Student)**
  - Sign in as a student
  - Open **Available exams**
  - Click **Start exam** on an exam
  - Select an answer for each question
  - Click **Submit exam** to see your score
  - Open **My results** to see history of attempts

---

### 3. Configuration Notes

- **JWT Secret**
  - Default secret: `change_me_in_production`
  - To override, set environment variable before running the server:
    - On PowerShell (Windows):
      ```powershell
      $env:JWT_SECRET = "your-strong-secret"
      npm run dev
      ```

- **Database**
  - SQLite file is stored as `server/data.sqlite`
  - Tables: `users`, `exams`, `questions`, `attempts`, `answers`

---

### 4. Next Steps / Possible Extensions

- Add scheduling (exam start/end times)
- Add negative marking or different weights per question
- Add import/export of questions via CSV
- Add exam analytics dashboards for teachers/admins


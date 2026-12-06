# Attendly — Cloud-Based Student Attendance Management System

**CEC315 Group 44 — Cloud Computing Project**

A secure, cloud-hosted web application that enables lecturers to record and monitor student attendance online, and enables students to track their own attendance percentage in real time.

---

## ✨ Features

### Lecturer Dashboard
- **Course Management** — Create, edit, delete courses with code & department
- **Student Management** — Add/remove students with Name + Matricule (Student ID)
- **QR Code / Join Link** — Generate shareable QR codes & links for students to self-enroll
- **Take Attendance** — Open sessions, mark Present/Absent/Live per student
- **Attendance Reports** — View all sessions with dates, stats per class
- **PDF Export** — Download session reports or full course summaries

### Student Dashboard
- Personal attendance tracking across enrolled courses
- Overall attendance rate with threshold warnings (75%)
- Course-by-course breakdown

### Security & Design
- Glass-morphism UI with custom Tailwind theme
- Responsive design (mobile + desktop)
- Animated transitions & hover states

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|------------|
| **Frontend** | React 18, React Router v6 |
| **Styling** | Tailwind CSS v3 (custom config) |
| **Build Tool** | Vite 5 |
| **Icons** | Lucide React |
| **PDF Generation** | jsPDF + jspdf-autotable |
| **QR Codes** | qrcode.react |
| **Language** | JavaScript (ES Modules) |

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- npm 9+

### Installation
```bash
# Clone the repository
git clone <your-repo-url>
cd attendly

# Install dependencies
npm install

# Start development server
npm run dev
```

The app will be available at `http://localhost:5173`

### Build for Production
```bash
npm run build
```
Output goes to `dist/` folder.

---

## 📁 Project Structure

```
attendly/
├── src/
│   ├── App.jsx                 # Main app + routes
│   ├── context/AppContext.jsx  # Global state (courses, sessions, students)
│   ├── styles/global.css       # Tailwind imports + custom CSS
│   └── main.jsx                # Entry point
├── index.html                  # HTML template
├── tailwind.config.js          # Tailwind customization
├── postcss.config.js           # PostCSS config
├── package.json                # Dependencies & scripts
└── .gitignore
```

---

## 📋 Usage Flow

1. **Lecturer signs in** → Directed to `/lecturer/dashboard`
2. **Create a course** → Name, Code, Department
3. **Add students** → Name + Matricule
4. **Share QR/Link** → Students join via `/join/{courseCode}`
5. **Open session** → Mark attendance (P/A/L)
6. **View Reports** → See all dates, stats, download PDF

---

## 📄 License

2026 CEC315 Group 44 — All rights reserved.

---

**Team:** NSHOM CIARA MBOE (Team Leader)  
**Course:** CEC315 — Introduction to Cloud Computing
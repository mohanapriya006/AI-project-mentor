#  AI-Powered Project Mentor

An AI-powered web platform that helps engineering students move from a **raw project idea to a structured, technically sound, and career-ready project**.

The platform acts as a persistent AI mentor by maintaining project-specific context across technology selection, architecture design, database planning, roadmap generation, documentation, testing, viva preparation, and resume analysis.

## 🚀 Features

* 🔐 **User Authentication** – Secure registration and login using JWT and bcrypt.
* 📁 **Project Workspace** – Create and manage multiple engineering projects.
* 🧠 **AI Tech Stack Recommendation** – Gemini recommends suitable technologies based on project requirements and constraints.
* 🏗️ **Architecture Designer** – Create and edit interactive architecture diagrams using React Flow.
* 🗄️ **Database Schema Designer** – Plan entities, fields, collections, relationships, and indexes.
* 🗓️ **Roadmap Generator** – Generate phases, milestones, tasks, dependencies, and timelines.
* 📄 **Documentation Generator** – Generate project documentation such as abstract, requirements, architecture, testing, and conclusion.
* 💬 **AI Mentor Chat** – Context-aware chat based on the selected project's requirements and technical decisions.
* 🧪 **Testing Guide** – Generate testing strategies, test cases, and deployment guidance.
* 🎓 **Viva Preparation** – Generate project-specific technical and conceptual viva questions.
* 📊 **Resume Analyzer** – Extract skills, identify gaps, improve ATS keywords, and match students with suitable job roles.

## 💡 Core Concept

The main principle of the platform is:

**One User → Many Projects → Many Connected AI Modules**

Every project maintains its own context, including requirements, technology choices, architecture, roadmap, documentation, and AI-generated outputs.

This prevents information from one project from being mixed with another project.

## 🏗️ System Architecture

```text
Student
   │
   ▼
React Frontend
   │
   │ Axios + JWT
   ▼
Node.js + Express Backend
   │
   ├──────────────► MongoDB Atlas
   │                 └── Users
   │                 └── Projects
   │                 └── AI Outputs
   │
   └──────────────► Gemini API
                     └── Recommendations
                     └── Architecture
                     └── Roadmap
                     └── Documentation
                     └── Chat
                     └── Viva
                     └── Resume Analysis
```

## 🛠️ Technology Stack

| Layer                | Technology                 |
| -------------------- | -------------------------- |
| Frontend             | React.js + Vite            |
| Styling              | Tailwind CSS               |
| Routing              | React Router DOM           |
| State Management     | Zustand                    |
| Interactive Diagrams | React Flow                 |
| HTTP Client          | Axios                      |
| Backend              | Node.js + Express.js       |
| Authentication       | JWT + bcryptjs             |
| Database             | MongoDB Atlas              |
| ODM                  | Mongoose                   |
| AI Engine            | Gemini API                 |
| Icons                | Lucide React / React Icons |
| API Testing          | Postman                    |
| Version Control      | GitHub                     |
| Frontend Deployment  | Vercel                     |
| Backend Deployment   | Render / Railway           |


The root `package.json` is used to manage the frontend and backend development processes together.

## ⚙️ Installation

### 1. Clone the repository

```bash
git clone <your-github-repository-url>
cd Project-Mentor
```

### 2. Install dependencies

Install the root dependencies:

```bash
npm install
```

Install frontend dependencies:

```bash
cd client
npm install
cd ..
```

Install backend dependencies:

```bash
cd server
npm install
cd ..
```

## 🔑 Environment Variables

Create a `.env` file inside the `server` directory and configure the required backend environment variables.

```env
PORT=5000
CLIENT_URL=http://localhost:5173
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini model used
GEMINI_ARCHITECTURE_MODEL=gemini architecture model ex:gemini-3.1-flash-lite
```
Create a `.env` file inside the `client` directory and configure the required backend environment variables.

```
VITE_API_URL=http://localhost:5000/api
```

## ▶️ Running the Project

### Run Frontend and Backend Together

### Run Frontend Separately

```bash
cd client
npm run dev
```

### Run Backend Separately

```bash
cd server
npm run dev
```

The frontend and backend can therefore be developed independently or started together using the root development command.

## 🔄 Application Flow

```text
Register / Login
       ↓
Dashboard
       ↓
Create or Select Project
       ↓
Project Context Loaded
       ↓
┌─────────────────────────────────────┐
│          AI Project Modules         │
├─────────────────────────────────────┤
│ Tech Stack Recommendation           │
│ Architecture Designer               │
│ Database Schema Designer            │
│ Roadmap Generator                   │
│ Documentation Generator             │
│ Mentor Chat                         │
│ Testing Guide                       │
│ Viva Preparation                    │
└─────────────────────────────────────┘
       ↓
AI Output Stored Under Project
       ↓
Project Workspace
       ↓
Resume Analysis & Career Guidance
```

## 🧠 AI and Prompt Engineering

Gemini is not used as a generic chatbot. The backend builds structured prompts using the active project's stored context.

The prompts use:

* **Role prompting** – Architect, mentor, recruiter, tester, or viva examiner.
* **Context injection** – Project requirements and technology preferences are included.
* **Constraint prompting** – Free-tier, beginner-friendly, maintainable, and realistic solutions are prioritized.
* **Structured output** – JSON-based responses are used where predictable frontend rendering is required.
* **Module-specific prompts** – Different prompts are used for architecture, roadmap, resume, viva, and other modules.
* **Validation and fallback** – AI responses are validated before being stored.

## 🔐 Security

The platform implements several security mechanisms:

* Passwords are hashed using **bcryptjs**.
* JWT is used for protected API access.
* Every project is associated with an authenticated user.
* Project APIs verify both the **user ID and project ID**.
* Gemini API credentials remain on the backend.
* The frontend never directly accesses MongoDB or Gemini.
* Environment files are excluded from version control.

## 🗃️ Database

The application primarily uses MongoDB Atlas with Mongoose.

### Main Collections

```text
User
 ├── name
 ├── email
 ├── passwordHash
 └── timestamps

Project
 ├── owner
 ├── title
 ├── problemStatement
 ├── objectives
 ├── preferences
 ├── status
 └── moduleArtifacts
```


## 🎯 Objective

The objective of AI-Powered Project Mentor is to provide engineering students with a connected environment where they can plan, develop, understand, document, test, present, and improve their projects while receiving personalized AI guidance.

Rather than providing isolated AI responses, the platform maintains a persistent project context and connects technical development with academic delivery and career readiness.


## 👨‍💻 Development Tools

* **VS Code** – Development
* **GitHub** – Version control
* **Postman** – API testing
* **MongoDB Atlas** – Cloud database
* **Vercel** – Frontend deployment
* **Render** – Backend deployment


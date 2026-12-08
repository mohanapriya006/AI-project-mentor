// // import { useState } from 'react'
// // import reactLogo from './assets/react.svg'
// // import viteLogo from './assets/vite.svg'
// // import heroImg from './assets/hero.png'
// // import './App.css'

// // function App() {
// //   const [count, setCount] = useState(0)

// //   return (
// //     <>
// //       <section id="center">
// //         <div className="hero">
// //           <img src={heroImg} className="base" width="170" height="179" alt="" />
// //           <img src={reactLogo} className="framework" alt="React logo" />
// //           <img src={viteLogo} className="vite" alt="Vite logo" />
// //         </div>
// //         <div>
// //           <h1>Get started</h1>
// //           <p>
// //             Edit <code>src/App.jsx</code> and save to test <code>HMR</code>
// //           </p>
// //         </div>
// //         <button
// //           type="button"
// //           className="counter"
// //           onClick={() => setCount((count) => count + 1)}
// //         >
// //           Count is {count}
// //         </button>
// //       </section>

// //       <div className="ticks"></div>

// //       <section id="next-steps">
// //         <div id="docs">
// //           <svg className="icon" role="presentation" aria-hidden="true">
// //             <use href="/icons.svg#documentation-icon"></use>
// //           </svg>
// //           <h2>Documentation</h2>
// //           <p>Your questions, answered</p>
// //           <ul>
// //             <li>
// //               <a href="https://vite.dev/" target="_blank">
// //                 <img className="logo" src={viteLogo} alt="" />
// //                 Explore Vite
// //               </a>
// //             </li>
// //             <li>
// //               <a href="https://react.dev/" target="_blank">
// //                 <img className="button-icon" src={reactLogo} alt="" />
// //                 Learn more
// //               </a>
// //             </li>
// //           </ul>
// //         </div>
// //         <div id="social">
// //           <svg className="icon" role="presentation" aria-hidden="true">
// //             <use href="/icons.svg#social-icon"></use>
// //           </svg>
// //           <h2>Connect with us</h2>
// //           <p>Join the Vite community</p>
// //           <ul>
// //             <li>
// //               <a href="https://github.com/vitejs/vite" target="_blank">
// //                 <svg
// //                   className="button-icon"
// //                   role="presentation"
// //                   aria-hidden="true"
// //                 >
// //                   <use href="/icons.svg#github-icon"></use>
// //                 </svg>
// //                 GitHub
// //               </a>
// //             </li>
// //             <li>
// //               <a href="https://chat.vite.dev/" target="_blank">
// //                 <svg
// //                   className="button-icon"
// //                   role="presentation"
// //                   aria-hidden="true"
// //                 >
// //                   <use href="/icons.svg#discord-icon"></use>
// //                 </svg>
// //                 Discord
// //               </a>
// //             </li>
// //             <li>
// //               <a href="https://x.com/vite_js" target="_blank">
// //                 <svg
// //                   className="button-icon"
// //                   role="presentation"
// //                   aria-hidden="true"
// //                 >
// //                   <use href="/icons.svg#x-icon"></use>
// //                 </svg>
// //                 X.com
// //               </a>
// //             </li>
// //             <li>
// //               <a href="https://bsky.app/profile/vite.dev" target="_blank">
// //                 <svg
// //                   className="button-icon"
// //                   role="presentation"
// //                   aria-hidden="true"
// //                 >
// //                   <use href="/icons.svg#bluesky-icon"></use>
// //                 </svg>
// //                 Bluesky
// //               </a>
// //             </li>
// //           </ul>
// //         </div>
// //       </section>

// //       <div className="ticks"></div>
// //       <section id="spacer"></section>
// //     </>
// //   )
// // }

// // export default App

// //---------------------------------------------------------------------------------------------


// // import {
// //   Bot,
// //   BrainCircuit,
// //   Database,
// //   LayoutDashboard,
// //   Map,
// //   MessageSquare,
// //   Network,
// //   Rocket,
// // } from "lucide-react";

// // const modules = [
// //   {
// //     title: "Project Idea",
// //     description: "Describe your problem statement, objectives, and preferences.",
// //     icon: BrainCircuit,
// //     color: "bg-violet-500",
// //   },
// //   {
// //     title: "Tech Stack",
// //     description: "Get an AI-assisted recommendation for your project.",
// //     icon: Rocket,
// //     color: "bg-sky-500",
// //   },
// //   {
// //     title: "Architecture",
// //     description: "Create and refine your system architecture visually.",
// //     icon: Network,
// //     color: "bg-emerald-500",
// //   },
// //   {
// //     title: "Database Schema",
// //     description: "Plan collections, relationships, and data flow.",
// //     icon: Database,
// //     color: "bg-amber-500",
// //   },
// //   {
// //     title: "Roadmap",
// //     description: "Turn your idea into manageable project milestones.",
// //     icon: Map,
// //     color: "bg-rose-500",
// //   },
// //   {
// //     title: "AI Mentor Chat",
// //     description: "Ask questions whenever you are stuck.",
// //     icon: MessageSquare,
// //     color: "bg-indigo-500",
// //   },
// // ];

// // function App() {
// //   return (
// //     <div className="min-h-screen bg-slate-950 text-slate-100">
// //       <header className="border-b border-slate-800 bg-slate-900/80 px-6 py-4 backdrop-blur">
// //         <div className="mx-auto flex max-w-7xl items-center justify-between">
// //           <div className="flex items-center gap-3">
// //             <div className="rounded-xl bg-violet-600 p-2">
// //               <Bot size={24} />
// //             </div>
// //             <div>
// //               <h1 className="text-lg font-bold">Project Mentor AI</h1>
// //               <p className="text-xs text-slate-400">
// //                 Your engineering project companion
// //               </p>
// //             </div>
// //           </div>

// //           <button className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-medium transition hover:bg-violet-500">
// //             Start a Project
// //           </button>
// //         </div>
// //       </header>

// //       <main className="mx-auto max-w-7xl px-6 py-10">
// //         <section className="mb-10">
// //           <div className="mb-3 flex items-center gap-2 text-violet-400">
// //             <LayoutDashboard size={20} />
// //             <span className="text-sm font-semibold">DASHBOARD</span>
// //           </div>

// //           <h2 className="text-3xl font-bold tracking-tight">
// //             Build your project with a clearer path.
// //           </h2>

// //           <p className="mt-3 max-w-2xl text-slate-400">
// //             AI-powered guidance from your first idea through architecture,
// //             database design, roadmap planning, and viva preparation.
// //           </p>
// //         </section>

// //         <section className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
// //           {modules.map(({ title, description, icon: Icon, color }) => (
// //             <article
// //               key={title}
// //               className="rounded-2xl border border-slate-800 bg-slate-900 p-6 transition hover:-translate-y-1 hover:border-violet-500/70 hover:bg-slate-800"
// //             >
// //               <div className={`mb-5 w-fit rounded-xl p-3 ${color}`}>
// //                 <Icon size={24} />
// //               </div>

// //               <h3 className="text-lg font-semibold">{title}</h3>
// //               <p className="mt-2 text-sm leading-6 text-slate-400">
// //                 {description}
// //               </p>

// //               <button className="mt-5 text-sm font-medium text-violet-400 hover:text-violet-300">
// //                 Open module →
// //               </button>
// //             </article>
// //           ))}
// //         </section>
// //       </main>
// //     </div>
// //   );
// // }

// // export default App;

// import { useEffect, useState } from "react";
// import {
//   Bot,
//   BrainCircuit,
//   Database,
//   LayoutDashboard,
//   Map,
//   MessageSquare,
//   Network,
//   Rocket,
// } from "lucide-react";
// import { checkApiHealth } from "./lib/api";

// const modules = [
//   {
//     title: "Project Idea",
//     description: "Describe your problem statement, objectives, and preferences.",
//     icon: BrainCircuit,
//     color: "bg-violet-500",
//   },
//   {
//     title: "Tech Stack",
//     description: "Get an AI-assisted recommendation for your project.",
//     icon: Rocket,
//     color: "bg-sky-500",
//   },
//   {
//     title: "Architecture",
//     description: "Create and refine your system architecture visually.",
//     icon: Network,
//     color: "bg-emerald-500",
//   },
//   {
//     title: "Database Schema",
//     description: "Plan collections, relationships, and data flow.",
//     icon: Database,
//     color: "bg-amber-500",
//   },
//   {
//     title: "Roadmap",
//     description: "Turn your idea into manageable project milestones.",
//     icon: Map,
//     color: "bg-rose-500",
//   },
//   {
//     title: "AI Mentor Chat",
//     description: "Ask questions whenever you are stuck.",
//     icon: MessageSquare,
//     color: "bg-indigo-500",
//   },
// ];

// function App() {
//   const [apiStatus, setApiStatus] = useState("Checking API...");

//   useEffect(() => {
//     checkApiHealth()
//       .then(() => setApiStatus("API connected"))
//       .catch(() => setApiStatus("API unavailable"));
//   }, []);

//   const isConnected = apiStatus === "API connected";

//   return (
//     <div className="min-h-screen bg-slate-950 text-slate-100">
//       <header className="border-b border-slate-800 bg-slate-900/80 px-6 py-4 backdrop-blur">
//         <div className="mx-auto flex max-w-7xl items-center justify-between">
//           <div className="flex items-center gap-3">
//             <div className="rounded-xl bg-violet-600 p-2">
//               <Bot size={24} />
//             </div>

//             <div>
//               <h1 className="text-lg font-bold">Project Mentor AI</h1>
//               <p className="text-xs text-slate-400">
//                 Your engineering project companion
//               </p>
//             </div>
//           </div>

//           <div className="flex items-center gap-4">
//             <span
//               className={`hidden text-sm sm:block ${
//                 isConnected ? "text-emerald-400" : "text-amber-400"
//               }`}
//             >
//               ● {apiStatus}
//             </span>

//             <button className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-medium transition hover:bg-violet-500">
//               Start a Project
//             </button>
//           </div>
//         </div>
//       </header>

//       <main className="mx-auto max-w-7xl px-6 py-10">
//         <section className="mb-10">
//           <div className="mb-3 flex items-center gap-2 text-violet-400">
//             <LayoutDashboard size={20} />
//             <span className="text-sm font-semibold">DASHBOARD</span>
//           </div>

//           <h2 className="text-3xl font-bold tracking-tight">
//             Build your project with a clearer path.
//           </h2>

//           <p className="mt-3 max-w-2xl text-slate-400">
//             AI-powered guidance from your first idea through architecture,
//             database design, roadmap planning, and viva preparation.
//           </p>
//         </section>

//         <section className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
//           {modules.map(({ title, description, icon: Icon, color }) => (
//             <article
//               key={title}
//               className="rounded-2xl border border-slate-800 bg-slate-900 p-6 transition hover:-translate-y-1 hover:border-violet-500/70 hover:bg-slate-800"
//             >
//               <div className={`mb-5 w-fit rounded-xl p-3 ${color}`}>
//                 <Icon size={24} />
//               </div>

//               <h3 className="text-lg font-semibold">{title}</h3>
//               <p className="mt-2 text-sm leading-6 text-slate-400">
//                 {description}
//               </p>

//               <button className="mt-5 text-sm font-medium text-violet-400 hover:text-violet-300">
//                 Open module →
//               </button>
//             </article>
//           ))}
//         </section>
//       </main>
//     </div>
//   );
// }

// export default App;



import {
  BrowserRouter,
  Link,
  Navigate,
  Route,
  Routes,
  useNavigate,
} from "react-router-dom";
import { Bot, LogOut } from "lucide-react";
import DashboardPage from "./pages/DashboardPage";
import ProjectInputPage from "./pages/ProjectInputPage";
import AuthPage from "./pages/AuthPage";
import ProtectedRoute from "./components/ProtectedRoute";
import useAuthStore from "./store/authStore";
import ProjectsPage from "./pages/ProjectsPage";
import TechStackPage from "./pages/TechStackPage";
import ArchitecturePage from "./pages/ArchitecturePage";
import DatabaseSchemaPage from "./pages/DatabaseSchemaPage";
import RoadmapPage from "./pages/RoadmapPage";
import MentorChatPage from "./pages/MentorChatPage";
import TestingDeploymentPage from "./pages/TestingDeploymentPage";
import VivaPrepPage from "./pages/VivaPrepPage";
import DocumentationPage from "./pages/DocumentationPage";
import ResumeReviewPage from "./pages/ResumeReviewPage";
import AimoGitHubPage from "./pages/AimoGitHubPage";

function Header() {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();

  const handleLogout = () => {
    logout();
    navigate("/auth");
  };

  return (
    <header className="border-b border-slate-800 bg-slate-900/80 px-6 py-4">
      <div className="mx-auto flex max-w-7xl items-center justify-between">
        <Link to="/" className="flex items-center gap-3">
          <div className="rounded-xl bg-violet-600 p-2">
            <Bot size={24} />
          </div>
          <div>
            <h1 className="text-lg font-bold">Project Mentor AI</h1>
            <p className="text-xs text-slate-400">
              Your engineering project companion
            </p>
          </div>
        </Link>

        {/* {user && (
          <div className="flex items-center gap-4">
            <span className="hidden text-sm text-slate-300 sm:block">
              Hi, {user.name}
            </span>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-sm transition hover:border-rose-400 hover:text-rose-300"
            >
              <LogOut size={16} />
              Logout
            </button>
          </div>
        )} */}

        {user && (
  <div className="flex items-center gap-4">
    <Link
      to="/projects/new"
      className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-medium transition hover:bg-violet-500"
    >
      Start a Project
    </Link>

    <span className="hidden text-sm text-slate-300 sm:block">
      Hi, {user.name}
    </span>

    <button
      onClick={handleLogout}
      className="flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-sm transition hover:border-rose-400 hover:text-rose-300"
    >
      <LogOut size={16} />
      Logout
    </button>
  </div>
)}



      </div>
    </header>
  );
}

function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-slate-950 text-slate-100">
        <Header />

        <Routes>
          <Route path="/auth" element={<AuthPage />} />

          <Route
            path="/"
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            }
          />

          {/* <Route
            path="/project-input"
            element={
              <ProtectedRoute>
                <ProjectInputPage />
              </ProtectedRoute>
            }
          /> */}


          <Route
  path="/projects"
  element={
    <ProtectedRoute>
      <ProjectsPage />
    </ProtectedRoute>
  }
/>

<Route
  path="/projects/new"
  element={
    <ProtectedRoute>
      <ProjectInputPage />
    </ProtectedRoute>
  }
/>

<Route
  path="/projects/:projectId"
  element={
    <ProtectedRoute>
      <ProjectInputPage />
    </ProtectedRoute>
  }
/>



            <Route
  path="/tech-stack"
  element={
    <ProtectedRoute>
      <TechStackPage />
    </ProtectedRoute>
  }
/>


<Route
  path="/architecture"
  element={
    <ProtectedRoute>
      <ArchitecturePage />
    </ProtectedRoute>
  }
/>



<Route
  path="/database-schema"
  element={
    <ProtectedRoute>
      <DatabaseSchemaPage />
    </ProtectedRoute>
  }
/>


<Route
  path="/roadmap"
  element={
    <ProtectedRoute>
      <RoadmapPage />
    </ProtectedRoute>
  }
/>


<Route
  path="/mentor-chat"
  element={
    <ProtectedRoute>
      <MentorChatPage />
    </ProtectedRoute>
  }
/>



<Route
  path="/testing-deployment"
  element={
    <ProtectedRoute>
      <TestingDeploymentPage />
    </ProtectedRoute>
  }
/>

<Route
  path="/viva-prep"
  element={
    <ProtectedRoute>
      <VivaPrepPage />
    </ProtectedRoute>
  }
/>


<Route
  path="/documentation"
  element={
    <ProtectedRoute>
      <DocumentationPage />
    </ProtectedRoute>
  }
/>

<Route
  path="/resume-review"
  element={
    <ProtectedRoute>
      <ResumeReviewPage />
    </ProtectedRoute>
  }
/>

<Route
  path="/aimo/github"
  element={
    <ProtectedRoute>
      <AimoGitHubPage />
    </ProtectedRoute>
  }
/>



          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;

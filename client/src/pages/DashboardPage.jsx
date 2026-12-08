// import { Link } from "react-router-dom";
// import {
//   BrainCircuit,
//   Database,
//   Map,
//   MessageSquare,
//   Network,
//   Rocket,
// } from "lucide-react";
// import useProjectStore from "../store/projectStore";

// const modules = [
//   {
//     title: "Project Idea",
//     description: "Add the core details that every AI module will use.",
//     icon: BrainCircuit,
//     color: "bg-violet-500",
//     path: "/project-input",
//     available: true,
//   },
//   {
//     title: "Tech Stack",
//     description: "Get recommendations based on your saved project context.",
//     icon: Rocket,
//     color: "bg-sky-500",
//   },
//   {
//     title: "Architecture",
//     description: "Create an editable architecture diagram.",
//     icon: Network,
//     color: "bg-emerald-500",
//   },
//   {
//     title: "Database Schema",
//     description: "Design data collections and relationships.",
//     icon: Database,
//     color: "bg-amber-500",
//   },
//   {
//     title: "Roadmap",
//     description: "Create milestones and a development plan.",
//     icon: Map,
//     color: "bg-rose-500",
//   },
//   {
//     title: "AI Mentor Chat",
//     description: "Ask project-aware questions at any stage.",
//     icon: MessageSquare,
//     color: "bg-indigo-500",
//   },
// ];

// function DashboardPage() {
//   const { project } = useProjectStore();

//   return (
//     <main className="mx-auto max-w-7xl px-6 py-10">
//       <section className="mb-10">
//         <p className="text-sm font-semibold text-violet-400">DASHBOARD</p>
//         <h2 className="mt-2 text-3xl font-bold">
//           {project.title
//             ? `Working on: ${project.title}`
//             : "Build your project with a clearer path."}
//         </h2>
//         <p className="mt-3 max-w-2xl text-slate-400">
//           Start with your project idea. The later modules will use this shared
//           context to provide focused recommendations.
//         </p>
//       </section>

//       <section className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
//         {modules.map(({ title, description, icon: Icon, color, path, available }) => {
//           const content = (
//             <>
//               <div className={`mb-5 w-fit rounded-xl p-3 ${color}`}>
//                 <Icon size={24} />
//               </div>
//               <h3 className="text-lg font-semibold">{title}</h3>
//               <p className="mt-2 text-sm leading-6 text-slate-400">
//                 {description}
//               </p>
//               <p
//                 className={`mt-5 text-sm font-medium ${
//                   available ? "text-violet-400" : "text-slate-500"
//                 }`}
//               >
//                 {available ? "Open module →" : "Coming next"}
//               </p>
//             </>
//           );

//           return available ? (
//             <Link
//               key={title}
//               to={path}
//               className="rounded-2xl border border-slate-800 bg-slate-900 p-6 transition hover:-translate-y-1 hover:border-violet-500/70 hover:bg-slate-800"
//             >
//               {content}
//             </Link>
//           ) : (
//             <article
//               key={title}
//               className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6"
//             >
//               {content}
//             </article>
//           );
//         })}
//       </section>
//     </main>
//   );
// }

// export default DashboardPage;



import { Link } from "react-router-dom";
import {
  BrainCircuit,
  Database,
  Map,
  MessageSquare,
  Network,
  Rocket,
  ShieldCheck,
  GraduationCap,
  FileText,
  FileSearch,
  GitBranch,
} from "lucide-react";
import useProjectStore from "../store/projectStore";

// const modules = [
//   {
//     title: "Project Idea",
//     description: "Create, open, and manage your saved project contexts.",
//     icon: BrainCircuit,
//     color: "bg-violet-500",
//     path: "/projects",
//     available: true,
//   },
//   {
//   title: "Tech Stack",
//   description: "Get an AI-assisted recommendation for your active project.",
//   icon: Rocket,
//   color: "bg-sky-500",
//   path: "/tech-stack",
//   available: Boolean(currentProject),
//   },
//   {
//     title: "Architecture",
//     description: "Create an editable architecture diagram.",
//     icon: Network,
//     color: "bg-emerald-500",
//   },
//   {
//     title: "Database Schema",
//     description: "Design data collections and relationships.",
//     icon: Database,
//     color: "bg-amber-500",
//   },
//   {
//     title: "Roadmap",
//     description: "Create milestones and a development plan.",
//     icon: Map,
//     color: "bg-rose-500",
//   },
//   {
//     title: "AI Mentor Chat",
//     description: "Ask project-aware questions at any stage.",
//     icon: MessageSquare,
//     color: "bg-indigo-500",
//   },
// ];

function DashboardPage() {
  const currentProject = useProjectStore((state) => state.currentProject);

   const modules = [
    {
      title: "Project Idea",
      description: "Create, open, and manage your saved project contexts.",
      icon: BrainCircuit,
      color: "bg-violet-500",
      path: "/projects",
      available: true,
    },
    {
      title: "Tech Stack",
      description: "Get an AI-assisted recommendation for your active project.",
      icon: Rocket,
      color: "bg-sky-500",
      path: "/tech-stack",
      available: Boolean(currentProject),
    },
    {
  title: "Architecture",
  description: "Create and save an editable system architecture diagram.",
  icon: Network,
  color: "bg-emerald-500",
  path: "/architecture",
  available: Boolean(currentProject),
     },

    {
  title: "Database Schema",
  description: "Generate a MongoDB schema and inspect its relationships.",
  icon: Database,
  color: "bg-amber-500",
  path: "/database-schema",
  available: Boolean(currentProject),
},

    {
  title: "Roadmap",
  description: "Generate milestones and dynamically shift project deadlines.",
  icon: Map,
  color: "bg-rose-500",
  path: "/roadmap",
  available: Boolean(currentProject),
},

   {
  title: "AI Mentor Chat",
  description: "Ask project-aware questions and save the conversation.",
  icon: MessageSquare,
  color: "bg-indigo-500",
  path: "/mentor-chat",
  available: Boolean(currentProject),
},

{
  title: "Testing & Deployment",
  description: "Create QA checks and a free-tier deployment plan.",
  icon: ShieldCheck,
  color: "bg-teal-500",
  path: "/testing-deployment",
  available: Boolean(currentProject),
},

{
  title: "Review & Viva Prep",
  description: "Practice project-specific viva questions and save your progress.",
  icon: GraduationCap,
  color: "bg-fuchsia-600",
  path: "/viva-prep",
  available: Boolean(currentProject),
},

{
  title: "Documentation Prep",
  description: "Generate an editable SRS-style report and export it as PDF.",
  icon: FileText,
  color: "bg-blue-600",
  path: "/documentation",
  available: Boolean(currentProject),
},

{
  title: "Resume Review",
  description: "Score your resume for a target company and role, then identify skill gaps and project ideas.",
  icon: FileSearch,
  color: "bg-cyan-600",
  path: "/resume-review",
  available: true,
},

{
  title: "AIMO GitHub Integration",
  description: "Configure and inspect secure GitHub push and pull request webhook events.",
  icon: GitBranch,
  color: "bg-slate-700",
  path: "/aimo/github",
  available: true,
},

  ];



  return (
    <main className="mx-auto max-w-7xl px-6 py-10">
      <section className="mb-10">
        <p className="text-sm font-semibold text-violet-400">DASHBOARD</p>
        <h2 className="mt-2 text-3xl font-bold">
          {currentProject
            ? `Active project: ${currentProject.title}`
            : "Choose or create a project to begin."}
        </h2>
        <p className="mt-3 max-w-2xl text-slate-400">
          Every later module will save its result against the active project.
        </p>
      </section>

      <section className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {modules.map(({ title, description, icon: Icon, color, path, available }) => {
          const card = (
            <>
              <div className={`mb-5 w-fit rounded-xl p-3 ${color}`}>
                <Icon size={24} />
              </div>
              <h3 className="text-lg font-semibold">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-400">{description}</p>
              <p className={`mt-5 text-sm font-medium ${available ? "text-violet-400" : "text-slate-500"}`}>
                {available ? "Open module →" : "Coming next"}
              </p>
            </>
          );

          return available ? (
            <Link
              key={title}
              to={path}
              className="rounded-2xl border border-slate-800 bg-slate-900 p-6 transition hover:border-violet-500 hover:bg-slate-800"
            >
              {card}
            </Link>
          ) : (
            <article key={title} className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
              {card}
            </article>
          );
        })}
      </section>
    </main>
  );
}

export default DashboardPage;

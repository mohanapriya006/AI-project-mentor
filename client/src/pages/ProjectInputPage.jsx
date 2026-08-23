// import { useState } from "react";
// import { Link } from "react-router-dom";
// import { ArrowLeft, CheckCircle2, Lightbulb } from "lucide-react";
// import useProjectStore from "../store/projectStore";

// function ProjectInputPage() {
//   const { project, updateProject } = useProjectStore();
//   const [formData, setFormData] = useState(project);
//   const [saved, setSaved] = useState(false);

//   const handleChange = (event) => {
//     const { name, value } = event.target;
//     setFormData((current) => ({ ...current, [name]: value }));
//   };

//   const handleSubmit = (event) => {
//     event.preventDefault();
//     updateProject(formData);
//     setSaved(true);
//   };

//   return (
//     <main className="mx-auto max-w-4xl px-6 py-10">
//       <Link
//         to="/"
//         className="mb-8 inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white"
//       >
//         <ArrowLeft size={16} />
//         Back to dashboard
//       </Link>

//       <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 sm:p-8">
//         <div className="mb-8 flex gap-4">
//           <div className="h-fit rounded-xl bg-violet-600 p-3">
//             <Lightbulb size={24} />
//           </div>
//           <div>
//             <p className="text-sm font-semibold text-violet-400">
//               STEP 1 — PROJECT CONTEXT
//             </p>
//             <h2 className="mt-1 text-2xl font-bold">Tell us what you want to build</h2>
//             <p className="mt-2 text-sm leading-6 text-slate-400">
//               This information becomes the shared context for recommendations,
//               diagrams, roadmap planning, and mentor chat.
//             </p>
//           </div>
//         </div>

//         <form onSubmit={handleSubmit} className="space-y-6">
//           <label className="block">
//             <span className="mb-2 block text-sm font-medium">Project title</span>
//             <input
//               required
//               name="title"
//               value={formData.title}
//               onChange={handleChange}
//               placeholder="Example: Smart Campus Navigation System"
//               className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 outline-none placeholder:text-slate-600 focus:border-violet-500"
//             />
//           </label>

//           <label className="block">
//             <span className="mb-2 block text-sm font-medium">
//               Problem statement
//             </span>
//             <textarea
//               required
//               name="problemStatement"
//               value={formData.problemStatement}
//               onChange={handleChange}
//               rows="5"
//               placeholder="What real problem will your project solve, and for whom?"
//               className="w-full resize-y rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 outline-none placeholder:text-slate-600 focus:border-violet-500"
//             />
//           </label>

//           <label className="block">
//             <span className="mb-2 block text-sm font-medium">
//               Main objectives
//             </span>
//             <textarea
//               required
//               name="objectives"
//               value={formData.objectives}
//               onChange={handleChange}
//               rows="4"
//               placeholder="Example: Allow students to find classrooms, view routes, and report accessibility issues."
//               className="w-full resize-y rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 outline-none placeholder:text-slate-600 focus:border-violet-500"
//             />
//           </label>

//           <label className="block">
//             <span className="mb-2 block text-sm font-medium">
//               Technology preferences <span className="text-slate-500">(optional)</span>
//             </span>
//             <input
//               name="techPreferences"
//               value={formData.techPreferences}
//               onChange={handleChange}
//               placeholder="Example: React, Node.js, mobile-first, free-tier only"
//               className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 outline-none placeholder:text-slate-600 focus:border-violet-500"
//             />
//           </label>

//           <div className="flex flex-wrap items-center gap-4">
//             <button
//               type="submit"
//               className="rounded-lg bg-violet-600 px-5 py-3 text-sm font-semibold transition hover:bg-violet-500"
//             >
//               Save project context
//             </button>

//             {saved && (
//               <span className="inline-flex items-center gap-2 text-sm text-emerald-400">
//                 <CheckCircle2 size={18} />
//                 Saved in this browser
//               </span>
//             )}
//           </div>
//         </form>
//       </div>
//     </main>
//   );
// }

// export default ProjectInputPage;




import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, CheckCircle2, Lightbulb } from "lucide-react";
import { projectsApi } from "../lib/api";
import useProjectStore from "../store/projectStore";

const blankProject = {
  title: "",
  problemStatement: "",
  objectives: "",
  techPreferences: "",
};

function ProjectInputPage() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const setCurrentProject = useProjectStore((state) => state.setCurrentProject);

  const [formData, setFormData] = useState(blankProject);
  const [isLoading, setIsLoading] = useState(Boolean(projectId));
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState("");
  const isNewProject = !projectId;

  useEffect(() => {
    if (!projectId) return;

    projectsApi
      .getById(projectId)
      .then((response) => {
        const project = response.data.project;
        setFormData({
          title: project.title,
          problemStatement: project.problemStatement,
          objectives: project.objectives,
          techPreferences: project.techPreferences || "",
        });
        setCurrentProject(project);
      })
      .catch(() => setMessage("Could not load this project."))
      .finally(() => setIsLoading(false));
  }, [projectId, setCurrentProject]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsSaving(true);
    setMessage("");

    try {
      const response = isNewProject
        ? await projectsApi.create(formData)
        : await projectsApi.update(projectId, formData);

      const savedProject = response.data.project;
      setCurrentProject(savedProject);
      setMessage("Project saved successfully.");

      if (isNewProject) {
        navigate(`/projects/${savedProject._id}`, { replace: true });
      }
    } catch (error) {
      setMessage(error.response?.data?.message || "Could not save the project.");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return <main className="mx-auto max-w-4xl px-6 py-10">Loading project...</main>;
  }

  return (
    <main className="mx-auto max-w-4xl px-6 py-10">


      {/* <Link
        to="/projects"
        className="mb-8 inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white"
      >
        <ArrowLeft size={16} />
        My Projects
      </Link> */}

      <div className="mb-8 flex items-center gap-4">
  <Link
    to="/"
    className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white"
  >
    <ArrowLeft size={16} />
    Dashboard
  </Link>

  <Link
    to="/projects"
    className="text-sm text-violet-400 hover:text-violet-300"
  >
    My Projects
  </Link>
   </div>
 
      <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6 sm:p-8">
        <div className="mb-8 flex gap-4">
          <div className="h-fit rounded-xl bg-violet-600 p-3">
            <Lightbulb size={24} />
          </div>
          <div>
            <p className="text-sm font-semibold text-violet-400">
              STEP 1 — PROJECT CONTEXT
            </p>
            <h2 className="mt-1 text-2xl font-bold">
              {isNewProject ? "Create a project" : "Edit project context"}
            </h2>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <label className="block">
            <span className="mb-2 block text-sm font-medium">Project title</span>
            <input
              required
              name="title"
              value={formData.title}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 outline-none focus:border-violet-500"
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-medium">Problem statement</span>
            <textarea
              required
              name="problemStatement"
              value={formData.problemStatement}
              onChange={handleChange}
              rows="5"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 outline-none focus:border-violet-500"
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-medium">Main objectives</span>
            <textarea
              required
              name="objectives"
              value={formData.objectives}
              onChange={handleChange}
              rows="4"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 outline-none focus:border-violet-500"
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-medium">
              Technology preferences <span className="text-slate-500">(optional)</span>
            </span>
            <input
              name="techPreferences"
              value={formData.techPreferences}
              onChange={handleChange}
              placeholder="Example: React, Node.js, free-tier services"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 outline-none focus:border-violet-500"
            />
          </label>

          <div className="flex flex-wrap items-center gap-4">
            <button
              disabled={isSaving}
              type="submit"
              className="rounded-lg bg-violet-600 px-5 py-3 text-sm font-semibold hover:bg-violet-500 disabled:opacity-60"
            >
              {isSaving ? "Saving..." : "Save project"}
            </button>

            {message && (
              <span className="inline-flex items-center gap-2 text-sm text-emerald-400">
                <CheckCircle2 size={18} />
                {message}
              </span>
            )}
          </div>
        </form>
      </section>
    </main>
  );
}

export default ProjectInputPage;
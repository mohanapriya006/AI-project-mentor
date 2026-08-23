import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FolderOpen, Plus, CalendarDays } from "lucide-react";
import { projectsApi } from "../lib/api";
import useProjectStore from "../store/projectStore";

function ProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const setCurrentProject = useProjectStore((state) => state.setCurrentProject);

  useEffect(() => {
    projectsApi
      .list()
      .then((response) => setProjects(response.data.projects))
      .catch(() => setError("Could not load your projects."))
      .finally(() => setIsLoading(false));
  }, []);

  const handleOpen = (project) => {
    setCurrentProject(project);
  };

  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <div className="mb-8 flex flex-wrap items-start justify-between gap-5">
        <div>
          <p className="text-sm font-semibold text-violet-400">PROJECT IDEA</p>
          <h2 className="mt-2 text-3xl font-bold">My Projects</h2>
          <p className="mt-2 text-slate-400">
            Create a new project or continue a project you saved earlier.
          </p>
        </div>

        <Link
          to="/projects/new"
          className="inline-flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-3 text-sm font-semibold hover:bg-violet-500"
        >
          <Plus size={18} />
          New project
        </Link>
      </div>

      {isLoading && <p className="text-slate-400">Loading projects...</p>}

      {error && (
        <p className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-4 text-rose-300">
          {error}
        </p>
      )}

      {!isLoading && !error && projects.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-900 p-10 text-center">
          <FolderOpen className="mx-auto mb-4 text-slate-500" size={38} />
          <h3 className="text-lg font-semibold">No projects yet</h3>
          <p className="mt-2 text-sm text-slate-400">
            Create your first project to begin receiving tailored guidance.
          </p>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {projects.map((project) => (
          <Link
            key={project._id}
            to={`/projects/${project._id}`}
            onClick={() => handleOpen(project)}
            className="rounded-2xl border border-slate-800 bg-slate-900 p-5 transition hover:border-violet-500 hover:bg-slate-800"
          >
            <FolderOpen className="mb-4 text-violet-400" size={28} />
            <h3 className="truncate text-lg font-semibold">{project.title}</h3>

            <div className="mt-4 flex items-center gap-2 text-xs text-slate-500">
              <CalendarDays size={14} />
              Updated {new Date(project.updatedAt).toLocaleDateString()}
            </div>
          </Link>
        ))}
      </div>
    </main>
  );
}

export default ProjectsPage;



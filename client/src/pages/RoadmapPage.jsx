import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  CalendarDays,
  FolderKanban,
  Save,
  Sparkles,
} from "lucide-react";
import { projectsApi } from "../lib/api";
import useProjectStore from "../store/projectStore";

const addDays = (dateValue, days) => {
  const date = new Date(`${dateValue}T00:00:00`);
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
};

const differenceInDays = (firstDate, secondDate) => {
  const first = new Date(`${firstDate}T00:00:00`);
  const second = new Date(`${secondDate}T00:00:00`);
  return Math.round((first - second) / 86400000);
};

function RoadmapPage() {
  const navigate = useNavigate();
  const { currentProject, setCurrentProject } = useProjectStore();

  const [project, setProject] = useState(currentProject);
  const [milestones, setMilestones] = useState([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!currentProject?._id) {
      navigate("/projects");
      return;
    }

    projectsApi.getById(currentProject._id).then((response) => {
      setProject(response.data.project);
      setMilestones(response.data.project.roadmap || []);
      setCurrentProject(response.data.project);
    });
  }, [currentProject?._id, navigate, setCurrentProject]);

  const generateRoadmap = async () => {
    setIsGenerating(true);
    setMessage("");

    try {
      const response = await projectsApi.generateRoadmap(project._id);
      const savedProject = response.data.project;

      setProject(savedProject);
      setMilestones(savedProject.roadmap || []);
      setCurrentProject(savedProject);
      setMessage("Gemini generated and saved your roadmap.");
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Could not generate the roadmap.",
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const updateDate = (index, field, value) => {
    setMilestones((currentMilestones) => {
      const updated = [...currentMilestones];
      const oldEndDate = updated[index].endDate;

      updated[index] = {
        ...updated[index],
        [field]: value,
      };

      if (field === "endDate") {
        const difference = differenceInDays(value, oldEndDate);

        for (let nextIndex = index + 1; nextIndex < updated.length; nextIndex += 1) {
          updated[nextIndex] = {
            ...updated[nextIndex],
            startDate: addDays(updated[nextIndex].startDate, difference),
            endDate: addDays(updated[nextIndex].endDate, difference),
          };
        }
      }

      return updated;
    });
  };

  const saveRoadmap = async () => {
    setIsSaving(true);

    try {
      const response = await projectsApi.saveRoadmap(project._id, milestones);
      setProject(response.data.project);
      setCurrentProject(response.data.project);
      setMessage("Roadmap saved for this project.");
    } catch {
      setMessage("Could not save the roadmap.");
    } finally {
      setIsSaving(false);
    }
  };

  const startDate = milestones.length
    ? new Date(`${milestones[0].startDate}T00:00:00`)
    : null;

  const endDate = milestones.length
    ? new Date(`${milestones[milestones.length - 1].endDate}T00:00:00`)
    : null;

  const totalDays =
    startDate && endDate
      ? Math.max(1, Math.ceil((endDate - startDate) / 86400000))
      : 1;

  return (
    <main className="mx-auto max-w-7xl px-6 py-10">
      <Link
        to="/"
        className="mb-6 inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white"
      >
        <ArrowLeft size={16} />
        Dashboard
      </Link>

      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-rose-400">
            STEP 5 — ROADMAP
          </p>
          <h2 className="mt-2 text-3xl font-bold">{project?.title}</h2>
          <p className="mt-2 text-slate-400">
            Plan your work and shift downstream deadlines automatically.
          </p>
        </div>

        <div className="flex gap-3">
          <button
            onClick={generateRoadmap}
            disabled={isGenerating}
            className="inline-flex items-center gap-2 rounded-lg bg-rose-500 px-4 py-3 text-sm font-bold hover:bg-rose-400 disabled:opacity-60"
          >
            <Sparkles size={18} />
            {isGenerating ? "Generating..." : "Generate roadmap"}
          </button>

          {milestones.length > 0 && (
            <button
              onClick={saveRoadmap}
              disabled={isSaving}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-4 py-3 text-sm font-bold hover:border-rose-400"
            >
              <Save size={18} />
              {isSaving ? "Saving..." : "Save"}
            </button>
          )}
        </div>
      </div>

      <div className="mb-6 flex items-center gap-3 rounded-xl border border-rose-500/30 bg-rose-500/10 px-5 py-4">
        <FolderKanban className="text-rose-400" size={22} />
        <div>
          <p className="text-xs font-semibold text-rose-400">ACTIVE PROJECT</p>
          <p className="font-semibold">{project?.title}</p>
        </div>
      </div>

      {message && (
        <p className="mb-6 rounded-lg border border-rose-500/30 bg-rose-500/10 p-4 text-rose-200">
          {message}
        </p>
      )}

      {milestones.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-900 p-12 text-center">
          <CalendarDays className="mx-auto mb-4 text-rose-400" size={42} />
          <h3 className="text-lg font-semibold">No roadmap generated yet</h3>
          <p className="mt-2 text-sm text-slate-400">
            Generate milestones from your project details.
          </p>
        </div>
      ) : (
        <>
          <section className="mb-8 overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <h3 className="mb-6 font-semibold">Timeline view</h3>

            <div className="min-w-200 space-y-5">
              {milestones.map((milestone, index) => {
                const left =
                  (differenceInDays(milestone.startDate, startDate.toISOString().slice(0, 10)) /
                    totalDays) *
                  100;

                const width =
                  (Math.max(
                    1,
                    differenceInDays(milestone.endDate, milestone.startDate),
                  ) /
                    totalDays) *
                  100;

                return (
                  <div key={milestone.id || index} className="grid grid-cols-[190px_1fr] gap-4">
                    <p className="text-sm font-medium">{milestone.title}</p>

                    <div className="relative h-8 rounded bg-slate-800">
                      <div
                        className="absolute top-0 h-8 rounded bg-rose-500 px-2 text-xs font-bold leading-8 text-white"
                        style={{
                          left: `${left}%`,
                          width: `${Math.max(width, 8)}%`,
                        }}
                      >
                        {milestone.startDate}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="space-y-4">
            {milestones.map((milestone, index) => (
              <article
                key={milestone.id || index}
                className="rounded-2xl border border-slate-800 bg-slate-900 p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h3 className="text-lg font-bold">{milestone.title}</h3>
                    <p className="mt-2 text-sm text-slate-400">
                      {milestone.description}
                    </p>
                  </div>

                  <div className="flex gap-3 text-sm">
                    <label>
                      <span className="mb-1 block text-xs text-slate-500">Start</span>
                      <input
                        type="date"
                        value={milestone.startDate}
                        onChange={(event) =>
                          updateDate(index, "startDate", event.target.value)
                        }
                        className="rounded border border-slate-700 bg-slate-950 px-2 py-1"
                      />
                    </label>

                    <label>
                      <span className="mb-1 block text-xs text-slate-500">End</span>
                      <input
                        type="date"
                        value={milestone.endDate}
                        onChange={(event) =>
                          updateDate(index, "endDate", event.target.value)
                        }
                        className="rounded border border-slate-700 bg-slate-950 px-2 py-1"
                      />
                    </label>
                  </div>
                </div>

                <ul className="mt-4 space-y-1 text-sm text-slate-400">
                  {milestone.tasks?.map((task) => (
                    <li key={task}>• {task}</li>
                  ))}
                </ul>
              </article>
            ))}
          </section>
        </>
      )}
    </main>
  );
}

export default RoadmapPage;
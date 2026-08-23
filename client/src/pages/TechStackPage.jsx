import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Bot, RefreshCw,  FolderKanban, Sparkles } from "lucide-react";
import { projectsApi } from "../lib/api";
import useProjectStore from "../store/projectStore";
import { getTechIcons } from "../lib/techIcons";

function TechStackPage() {
  const navigate = useNavigate();
  const { currentProject, setCurrentProject } = useProjectStore();

  const [project, setProject] = useState(currentProject);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!currentProject?._id) {
      navigate("/projects");
      return;
    }

    projectsApi
      .getById(currentProject._id)
      .then((response) => {
        setProject(response.data.project);
        setCurrentProject(response.data.project);
      })
      .catch(() => setError("Could not load the active project."));
  }, [currentProject?._id, navigate, setCurrentProject]);

  const generateRecommendation = async () => {
    setIsGenerating(true);
    setError("");

    try {
      const response = await projectsApi.generateTechStack(project._id);
      setProject(response.data.project);
      setCurrentProject(response.data.project);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Could not generate the recommendation.",
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const recommendation = project?.techStackRecommendation;

  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <Link
        to="/"
        className="mb-8 inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white"
      >
        <ArrowLeft size={16} />
        Dashboard
      </Link>

      <section className="mb-8 flex flex-wrap items-start justify-between gap-5">
        <div>
          <p className="text-sm font-semibold text-sky-400">STEP 2 — TECH STACK</p>
          <h2 className="mt-2 text-3xl font-bold">{project?.title}</h2>
          <p className="mt-2 text-slate-400">
            Generate a practical, free-tier-first recommendation for this project.
          </p>
        </div>

        <button
          onClick={generateRecommendation}
          disabled={isGenerating || !project}
          className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-4 py-3 text-sm font-semibold hover:bg-sky-500 disabled:opacity-60"
        >
          {isGenerating ? (
            <RefreshCw className="animate-spin" size={18} />
          ) : (
            <Sparkles size={18} />
          )}
          {recommendation ? "Regenerate" : "Generate recommendation"}
        </button>
      </section>


         <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-sky-500/30 bg-sky-500/10 px-5 py-4">
  <div className="flex items-center gap-3">
    <FolderKanban className="text-sky-400" size={24} />
    <div>
      <p className="text-xs font-semibold text-sky-400">ACTIVE PROJECT</p>
      <p className="font-semibold text-white">{project?.title}</p>
    </div>
  </div>

  <Link to="/projects" className="text-sm font-medium text-sky-300 hover:text-white">
    Change project
  </Link>
   </div>

      {error && (
        <p className="mb-6 rounded-lg border border-rose-500/30 bg-rose-500/10 p-4 text-rose-300">
          {error}
        </p>
      )}

      {!recommendation && !error && (
        <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-900 p-10 text-center">
          <Bot className="mx-auto mb-4 text-sky-400" size={40} />
          <h3 className="text-lg font-semibold">Ready to analyze your project</h3>
          <p className="mt-2 text-sm text-slate-400">
            Generate a recommendation using the Project Idea details you saved.
          </p>
        </div>
      )}

      {recommendation && (
        <div className="space-y-6">
          <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <h3 className="text-lg font-semibold">Recommendation overview</h3>
            <p className="mt-3 leading-7 text-slate-300">{recommendation.overview}</p>
          </section>

          {/* <section className="grid gap-4 md:grid-cols-2">
            {recommendation.recommendedStack?.map((item) => (
              <article
                key={item.layer}
                className="rounded-2xl border border-slate-800 bg-slate-900 p-5"
              >
                <p className="text-sm font-semibold text-sky-400">{item.layer}</p>
                <h3 className="mt-1 text-xl font-bold">{item.technology}</h3>
                <p className="mt-3 text-sm leading-6 text-slate-400">{item.reason}</p>

                {item.alternatives?.length > 0 && (
                  <p className="mt-4 text-xs text-slate-500">
                    Alternatives: {item.alternatives.join(", ")}
                  </p>
                )}
              </article>
            ))}
          </section> */}

          <section className="grid gap-4 md:grid-cols-2">
  {recommendation.recommendedStack?.map((item) => {
    const icons = getTechIcons(`${item.layer} ${item.technology}`);

    return (
      <article
        key={item.layer}
        className="rounded-2xl border border-slate-800 bg-slate-900 p-5"
      >
        <p className="text-sm font-semibold text-sky-400">{item.layer}</p>

        <h3 className="mt-1 text-xl font-bold">
          {item.technology}
        </h3>

        <p className="mt-3 text-sm leading-6 text-slate-400">
          {item.reason}
        </p>

        <div className="mt-5 flex min-h-10 items-center gap-3 border-t border-slate-800 pt-4">
          {icons.length > 0 ? (
            icons.map(({ Icon, label, color }) => (
              <span
                key={label}
                title={label}
                className={color}
              >
                <Icon size={28} />
              </span>
            ))
          ) : (
            <span className="text-xs text-slate-500">
              Technology logo unavailable
            </span>
          )}
        </div>

        {item.alternatives?.length > 0 && (
          <p className="mt-4 text-xs text-slate-500">
            Alternatives: {item.alternatives.join(", ")}
          </p>
        )}
      </article>
    );
         })}
        </section>


          <section className="grid gap-6 md:grid-cols-2">
            <article className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
              <h3 className="font-semibold">Free-tier services</h3>
              <ul className="mt-4 space-y-2 text-sm text-slate-400">
                {recommendation.freeTierServices?.map((item) => (
                  <li key={item}>• {item}</li>
                ))}
              </ul>
            </article>

            <article className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
              <h3 className="font-semibold">Development priorities</h3>
              <ul className="mt-4 space-y-2 text-sm text-slate-400">
                {recommendation.developmentPriorities?.map((item) => (
                  <li key={item}>• {item}</li>
                ))}
              </ul>
            </article>
          </section>
        </div>
      )}
    </main>
  );
}

export default TechStackPage;
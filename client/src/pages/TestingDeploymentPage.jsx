import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle2,
  Cloud,
  FolderKanban,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { projectsApi } from "../lib/api";
import useProjectStore from "../store/projectStore";

function TestingDeploymentPage() {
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

    projectsApi.getById(currentProject._id).then((response) => {
      setProject(response.data.project);
      setCurrentProject(response.data.project);
    });
  }, [currentProject?._id, navigate, setCurrentProject]);

  const generatePlan = async () => {
    setError("");
    setIsGenerating(true);

    try {
      const response = await projectsApi.generateTestingDeployment(project._id);
      setProject(response.data.project);
      setCurrentProject(response.data.project);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Could not generate the testing and deployment plan.",
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const plan = project?.testingDeployment;

  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <Link
        to="/"
        className="mb-6 inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white"
      >
        <ArrowLeft size={16} />
        Dashboard
      </Link>

      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-teal-400">
            STEP 6 — TESTING & DEPLOYMENT
          </p>
          <h2 className="mt-2 text-3xl font-bold">{project?.title}</h2>
          <p className="mt-2 text-slate-400">
            Generate a testing checklist and free-tier deployment plan.
          </p>
        </div>

        <button
          onClick={generatePlan}
          disabled={isGenerating || !project}
          className="inline-flex items-center gap-2 rounded-lg bg-teal-500 px-4 py-3 text-sm font-bold text-slate-950 hover:bg-teal-400 disabled:opacity-60"
        >
          <Sparkles size={18} />
          {isGenerating ? "Generating..." : "Generate plan"}
        </button>
      </div>

      <div className="mb-6 flex items-center gap-3 rounded-xl border border-teal-500/30 bg-teal-500/10 px-5 py-4">
        <FolderKanban className="text-teal-400" size={22} />
        <div>
          <p className="text-xs font-semibold text-teal-400">ACTIVE PROJECT</p>
          <p className="font-semibold">{project?.title}</p>
        </div>
      </div>

      {error && (
        <p className="mb-6 rounded-lg border border-rose-500/30 bg-rose-500/10 p-4 text-rose-300">
          {error}
        </p>
      )}

      {!plan && !error && (
        <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-900 p-12 text-center">
          <ShieldCheck className="mx-auto mb-4 text-teal-400" size={42} />
          <h3 className="text-lg font-semibold">Plan your quality and deployment</h3>
          <p className="mt-2 text-sm text-slate-400">
            Generate test cases, environment variables, and deployment steps.
          </p>
        </div>
      )}

      {plan && (
        <div className="space-y-6">
          <section className="grid gap-5 md:grid-cols-2">
            {plan.testingStrategy?.map((item) => (
              <article
                key={item.category}
                className="rounded-2xl border border-slate-800 bg-slate-900 p-6"
              >
                <ShieldCheck className="mb-4 text-teal-400" size={25} />
                <h3 className="font-bold">{item.category} testing</h3>
                <ul className="mt-4 space-y-2 text-sm text-slate-400">
                  {item.tests?.map((test) => (
                    <li key={test}>• {test}</li>
                  ))}
                </ul>
              </article>
            ))}
          </section>

          <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <div className="mb-5 flex items-center gap-2">
              <Cloud className="text-teal-400" size={22} />
              <h3 className="font-bold">Free-tier deployment path</h3>
            </div>

            <div className="grid gap-5 md:grid-cols-3">
              {plan.deploymentSteps?.map((item) => (
                <article key={item.service} className="rounded-xl bg-slate-800 p-4">
                  <p className="font-semibold text-teal-300">{item.service}</p>
                  <p className="mt-1 text-xs text-slate-500">{item.purpose}</p>
                  <ol className="mt-4 space-y-2 text-sm text-slate-300">
                    {item.steps?.map((step, index) => (
                      <li key={step}>
                        {index + 1}. {step}
                      </li>
                    ))}
                  </ol>
                </article>
              ))}
            </div>
          </section>

          <section className="grid gap-5 md:grid-cols-2">
            <article className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
              <h3 className="font-bold">Environment variables</h3>
              <div className="mt-4 space-y-3">
                {plan.environmentVariables?.map((item) => (
                  <div key={item.name} className="rounded-lg bg-slate-800 p-3">
                    <code className="text-sm text-teal-300">{item.name}</code>
                    <p className="mt-1 text-xs text-slate-400">
                      {item.where}: {item.note}
                    </p>
                  </div>
                ))}
              </div>
            </article>

            <article className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
              <h3 className="font-bold">Final launch checklist</h3>
              <ul className="mt-4 space-y-3">
                {plan.finalChecklist?.map((item) => (
                  <li key={item} className="flex gap-2 text-sm text-slate-300">
                    <CheckCircle2 className="shrink-0 text-teal-400" size={18} />
                    {item}
                  </li>
                ))}
              </ul>
            </article>
          </section>
        </div>
      )}
    </main>
  );
}

export default TestingDeploymentPage;
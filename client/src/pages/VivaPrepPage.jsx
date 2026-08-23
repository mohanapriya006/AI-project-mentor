import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  FolderKanban,
  GraduationCap,
  Sparkles,
} from "lucide-react";
import { projectsApi } from "../lib/api";
import useProjectStore from "../store/projectStore";

const difficultyStyles = {
  Easy: "bg-emerald-500/15 text-emerald-300",
  Medium: "bg-amber-500/15 text-amber-300",
  Hard: "bg-rose-500/15 text-rose-300",
};

function VivaPrepPage() {
  const navigate = useNavigate();
  const { currentProject, setCurrentProject } = useProjectStore();

  const [project, setProject] = useState(currentProject);
  const [openQuestion, setOpenQuestion] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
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

  const generateQuestions = async () => {
    setIsGenerating(true);
    setError("");

    try {
      const response = await projectsApi.generateVivaQuestions(project._id);
      setProject(response.data.project);
      setCurrentProject(response.data.project);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Could not generate the viva preparation.",
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const togglePracticed = async (questionId) => {
    const updatedPreparation = {
      ...project.vivaPreparation,
      questions: project.vivaPreparation.questions.map((question) =>
        question.id === questionId
          ? { ...question, practiced: !question.practiced }
          : question,
      ),
    };

    setProject((current) => ({
      ...current,
      vivaPreparation: updatedPreparation,
    }));

    setIsSaving(true);

    try {
      const response = await projectsApi.saveVivaProgress(
        project._id,
        updatedPreparation,
      );

      setProject(response.data.project);
      setCurrentProject(response.data.project);
    } catch {
      setError("Could not save your practice progress.");
    } finally {
      setIsSaving(false);
    }
  };

  const questions = project?.vivaPreparation?.questions || [];
  const practicedCount = questions.filter((question) => question.practiced).length;

  return (
    <main className="mx-auto max-w-5xl px-6 py-10">
      <Link
        to="/"
        className="mb-6 inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white"
      >
        <ArrowLeft size={16} />
        Dashboard
      </Link>

      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-fuchsia-400">
            REVIEW & VIVA PREP
          </p>
          <h2 className="mt-2 text-3xl font-bold">{project?.title}</h2>
          <p className="mt-2 text-slate-400">
            Practice against questions based on your actual project design.
          </p>
        </div>

        <button
          onClick={generateQuestions}
          disabled={isGenerating || !project}
          className="inline-flex items-center gap-2 rounded-lg bg-fuchsia-600 px-4 py-3 text-sm font-bold hover:bg-fuchsia-500 disabled:opacity-60"
        >
          <Sparkles size={18} />
          {isGenerating ? "Generating..." : "Generate questions"}
        </button>
      </div>

      <div className="mb-6 flex items-center justify-between gap-4 rounded-xl border border-fuchsia-500/30 bg-fuchsia-500/10 px-5 py-4">
        <div className="flex items-center gap-3">
          <FolderKanban className="text-fuchsia-400" size={22} />
          <div>
            <p className="text-xs font-semibold text-fuchsia-400">ACTIVE PROJECT</p>
            <p className="font-semibold">{project?.title}</p>
          </div>
        </div>

        {questions.length > 0 && (
          <p className="text-sm text-fuchsia-200">
            {practicedCount}/{questions.length} practiced
          </p>
        )}
      </div>

      {error && (
        <p className="mb-6 rounded-lg border border-rose-500/30 bg-rose-500/10 p-4 text-rose-300">
          {error}
        </p>
      )}

      {questions.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-900 p-12 text-center">
          <GraduationCap className="mx-auto mb-4 text-fuchsia-400" size={42} />
          <h3 className="text-lg font-semibold">Prepare for your project defense</h3>
          <p className="mt-2 text-sm text-slate-400">
            Generate questions from your project context, architecture, and schema.
          </p>
        </div>
      ) : (
        <section className="space-y-4">
          {questions.map((question, index) => {
            const isOpen = openQuestion === question.id;

            return (
              <article
                key={question.id || index}
                className={`rounded-2xl border bg-slate-900 ${
                  question.practiced
                    ? "border-emerald-500/40"
                    : "border-slate-800"
                }`}
              >
                <button
                  onClick={() =>
                    setOpenQuestion(isOpen ? null : question.id)
                  }
                  className="flex w-full items-center justify-between gap-4 p-5 text-left"
                >
                  <div>
                    <div className="mb-2 flex flex-wrap gap-2">
                      <span className="rounded-full bg-slate-800 px-2 py-1 text-xs text-slate-400">
                        {question.category}
                      </span>
                      <span
                        className={`rounded-full px-2 py-1 text-xs ${
                          difficultyStyles[question.difficulty] ||
                          difficultyStyles.Medium
                        }`}
                      >
                        {question.difficulty}
                      </span>
                    </div>

                    <h3 className="font-semibold">
                      {index + 1}. {question.question}
                    </h3>
                  </div>

                  <ChevronDown
                    className={`shrink-0 transition ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {isOpen && (
                  <div className="border-t border-slate-800 p-5">
                    <p className="text-xs font-bold uppercase tracking-wide text-fuchsia-400">
                      Strong answer
                    </p>
                    <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-slate-300">
                      {question.answer}
                    </p>

                    <p className="mt-5 text-xs font-bold uppercase tracking-wide text-amber-400">
                      Likely follow-up
                    </p>
                    <p className="mt-2 text-sm text-slate-400">
                      {question.followUp}
                    </p>

                    <button
                      onClick={() => togglePracticed(question.id)}
                      disabled={isSaving}
                      className={`mt-5 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold ${
                        question.practiced
                          ? "bg-emerald-500/15 text-emerald-300"
                          : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                      }`}
                    >
                      <CheckCircle2 size={17} />
                      {question.practiced ? "Practiced" : "Mark as practiced"}
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </section>
      )}
    </main>
  );
}

export default VivaPrepPage;
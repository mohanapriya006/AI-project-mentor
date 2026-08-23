import { useState } from "react";
import { ArrowLeft, CheckCircle2, FileSearch, Lightbulb, LoaderCircle, Sparkles, Target } from "lucide-react";
import { Link } from "react-router-dom";
import { resumeApi } from "../lib/api";

const initialForm = { company: "", role: "", jobDescription: "", resumeText: "" };

function ResumeReviewPage() {
  const [form, setForm] = useState(initialForm);
  const [analysis, setAnalysis] = useState(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const updateField = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setIsLoading(true);
    try {
      const response = await resumeApi.analyze(form);
      setAnalysis(response.data.analysis);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not analyse your resume.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <Link to="/" className="mb-6 inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white">
        <ArrowLeft size={16} /> Dashboard
      </Link>

      <section className="mb-8">
        <p className="text-sm font-semibold text-cyan-400">CAREER TOOLS</p>
        <h2 className="mt-2 text-3xl font-bold">Resume review for a specific role</h2>
        <p className="mt-3 max-w-2xl text-slate-400">
          Paste your resume, choose a company and role, then get an evidence-based fit score, missing-skill checklist, and project ideas to strengthen your application.
        </p>
      </section>

      <form onSubmit={submit} className="space-y-5 rounded-2xl border border-slate-800 bg-slate-900 p-6">
        <div className="grid gap-5 md:grid-cols-2">
          <label className="text-sm font-medium text-slate-200">
            Target company
            <input name="company" value={form.company} onChange={updateField} required placeholder="e.g. Microsoft" className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-white outline-none focus:border-cyan-400" />
          </label>
          <label className="text-sm font-medium text-slate-200">
            Target role
            <input name="role" value={form.role} onChange={updateField} required placeholder="e.g. Frontend Developer Intern" className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-white outline-none focus:border-cyan-400" />
          </label>
        </div>
        <label className="block text-sm font-medium text-slate-200">
          Job description <span className="font-normal text-slate-500">(optional, but recommended)</span>
          <textarea name="jobDescription" value={form.jobDescription} onChange={updateField} rows="5" placeholder="Paste the job description for a more precise comparison." className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-white outline-none focus:border-cyan-400" />
        </label>
        <label className="block text-sm font-medium text-slate-200">
          Resume text
          <textarea name="resumeText" value={form.resumeText} onChange={updateField} required rows="12" placeholder="Paste the complete text from your resume here." className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-white outline-none focus:border-cyan-400" />
        </label>
        {error && <p className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-300">{error}</p>}
        <button disabled={isLoading} className="inline-flex items-center gap-2 rounded-lg bg-cyan-400 px-5 py-3 font-bold text-slate-950 transition hover:bg-cyan-300 disabled:opacity-60">
          {isLoading ? <LoaderCircle className="animate-spin" size={18} /> : <Sparkles size={18} />}
          {isLoading ? "Reviewing resume..." : "Review my resume"}
        </button>
      </form>

      {analysis && <section className="mt-8 space-y-6">
        <div className="grid gap-6 lg:grid-cols-[220px_1fr]">
          <article className="flex flex-col items-center justify-center rounded-2xl border border-cyan-500/30 bg-cyan-500/10 p-6 text-center">
            <p className="text-sm font-semibold text-cyan-300">ROLE FIT SCORE</p>
            <p className="mt-2 text-6xl font-black text-white">{analysis.score}<span className="text-2xl text-slate-400">/100</span></p>
            <p className="mt-3 text-sm text-slate-300">{analysis.summary}</p>
          </article>
          <article className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <h3 className="flex items-center gap-2 font-bold"><Target className="text-cyan-400" size={20} /> Score breakdown</h3>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {analysis.scoreBreakdown?.map((item) => <div key={item.label} className="rounded-xl bg-slate-800 p-4">
                <div className="flex justify-between gap-3 font-semibold"><span>{item.label}</span><span className="text-cyan-300">{item.score}/{item.outOf}</span></div>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-700"><div className="h-full rounded-full bg-cyan-400" style={{ width: `${Math.min(100, (item.score / item.outOf) * 100)}%` }} /></div>
                <p className="mt-3 text-sm text-slate-400">{item.reason}</p>
              </div>)}
            </div>
          </article>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <article className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <h3 className="flex items-center gap-2 font-bold"><CheckCircle2 className="text-emerald-400" size={20} /> Strengths to keep prominent</h3>
            <ul className="mt-4 space-y-3">{analysis.strengths?.map((item) => <li key={item} className="text-sm text-slate-300">• {item}</li>)}</ul>
          </article>
          <article className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <h3 className="flex items-center gap-2 font-bold"><FileSearch className="text-amber-400" size={20} /> Missing skills or evidence</h3>
            <div className="mt-4 space-y-3">{analysis.missingSkills?.map((item) => <div key={item.skill} className="rounded-xl bg-slate-800 p-4"><div className="flex items-center justify-between gap-3"><p className="font-semibold">{item.skill}</p><span className="rounded-full bg-amber-400/15 px-2 py-1 text-xs font-semibold text-amber-300">{item.priority}</span></div><p className="mt-2 text-sm text-slate-400">{item.why}</p><p className="mt-2 text-sm text-cyan-300">Show it: {item.howToShow}</p></div>)}</div>
          </article>
        </div>

        <article className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <h3 className="flex items-center gap-2 font-bold"><Lightbulb className="text-violet-400" size={20} /> Projects that would improve your fit</h3>
          <div className="mt-5 grid gap-5 lg:grid-cols-2">{analysis.projectSuggestions?.map((project) => <div key={project.title} className="rounded-xl border border-slate-700 bg-slate-800 p-5"><h4 className="font-bold text-violet-300">{project.title}</h4><p className="mt-2 text-sm text-slate-400">{project.why}</p><p className="mt-4 text-xs font-bold uppercase tracking-wide text-slate-500">Build highlights</p><ul className="mt-2 space-y-1 text-sm text-slate-300">{project.features?.map((feature) => <li key={feature}>• {feature}</li>)}</ul><p className="mt-4 text-xs font-bold uppercase tracking-wide text-slate-500">Skills demonstrated</p><p className="mt-2 text-sm text-cyan-300">{project.skills?.join(" • ")}</p><p className="mt-4 rounded-lg bg-slate-900 p-3 text-sm text-slate-300">Resume bullet template: {project.resumeBullet}</p></div>)}</div>
        </article>

        <div className="grid gap-6 lg:grid-cols-2">
          <article className="rounded-2xl border border-slate-800 bg-slate-900 p-6"><h3 className="font-bold">Resume edits</h3><ul className="mt-4 space-y-3 text-sm text-slate-300">{analysis.resumeEdits?.map((item) => <li key={item}>• {item}</li>)}</ul></article>
          <article className="rounded-2xl border border-slate-800 bg-slate-900 p-6"><h3 className="font-bold">Your next steps</h3><ol className="mt-4 space-y-3 text-sm text-slate-300">{analysis.nextSteps?.map((item, index) => <li key={item}><span className="mr-2 font-bold text-cyan-300">{index + 1}.</span>{item}</li>)}</ol></article>
        </div>
      </section>}
    </main>
  );
}

export default ResumeReviewPage;

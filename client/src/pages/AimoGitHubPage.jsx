import { useEffect, useState } from "react";
import { ArrowLeft, GitBranch, RefreshCw, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";
import api from "../lib/api";

const severityStyles = {
  CRITICAL: "border-rose-500/40 bg-rose-500/10 text-rose-300",
  HIGH: "border-orange-500/40 bg-orange-500/10 text-orange-300",
  MEDIUM: "border-amber-500/40 bg-amber-500/10 text-amber-300",
  LOW: "border-sky-500/40 bg-sky-500/10 text-sky-300",
  INFO: "border-slate-700 bg-slate-800 text-slate-300",
};

function AimoGitHubPage() {
  const [status, setStatus] = useState(null);
  const [error, setError] = useState("");
  const [isRefreshing, setIsRefreshing] = useState(false);

  const refreshStatus = async () => {
    setIsRefreshing(true);
    setError("");
    try {
      const response = await api.get("/github/status");
      setStatus(response.data);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not load GitHub integration status.");
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    api.get("/github/status")
      .then((response) => setStatus(response.data))
      .catch((requestError) => {
        setError(requestError.response?.data?.message || "Could not load GitHub integration status.");
      });
  }, []);

  return (
    <main className="mx-auto max-w-5xl px-6 py-10">
      <Link to="/" className="mb-8 inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white">
        <ArrowLeft size={16} /> Dashboard
      </Link>

      <section className="mb-8 rounded-2xl border border-slate-800 bg-slate-900 p-7">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-violet-600 p-3"><GitBranch size={25} /></div>
          <div>
            <p className="text-sm font-semibold text-violet-400">AIMO · PHASE 4</p>
            <h2 className="text-2xl font-bold">Validated multi-agent review</h2>
          </div>
        </div>
        <p className="mt-5 max-w-3xl leading-7 text-slate-300">
          AIMO combines duplicate findings, verifies reported files and changed lines, then asks a validation agent to check whether each finding is supported by the diff.
        </p>
      </section>

      {error && <p role="alert" className="mb-6 rounded-lg border border-rose-500/30 bg-rose-500/10 p-4 text-rose-300">{error}</p>}

      <section className="grid gap-5 md:grid-cols-2">
        <article className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <div className="flex items-center gap-2 font-semibold"><ShieldCheck className="text-emerald-400" size={20} /> Server configuration</div>
          <p className="mt-4 text-sm text-slate-400">
            {status?.configured
              ? "Webhook secret is configured. The server can verify signed GitHub deliveries."
              : "Webhook secret is not configured. Add GITHUB_WEBHOOK_SECRET to the server environment and restart the API."}
          </p>
          <p className="mt-3 text-sm text-slate-400">
            {status?.githubTokenConfigured
              ? "GitHub API token is configured for private repository access."
              : "No GitHub API token is configured; extraction works only for repositories accessible without authentication."}
          </p>
          <p className="mt-3 text-sm text-slate-400">
            {status?.geminiConfigured
              ? "Gemini API key is configured for the review agents."
              : "Gemini API key is missing. Set GEMINI_API_KEY on the server to run AI review."}
          </p>
          <p className="mt-3 text-sm text-slate-400">
            {status?.repositoryConfigured && status?.accessControlConfigured
              ? "Repository allowlist and owner-only dashboard access are configured."
              : "Set AIMO_GITHUB_REPOSITORY and AIMO_ALLOWED_EMAIL on the server to scope events and protect review results."}
          </p>
          <p className="mt-4 text-xs text-slate-500">Endpoint: <code>{status?.endpoint || "/api/github/webhook"}</code></p>
          <p className="mt-2 text-xs text-slate-500">Subscribe GitHub to pull_request and push events. For local development, expose the API with a secure tunnel and use its public URL.</p>
        </article>

        <article className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-semibold">Recent deliveries</h3>
            <button onClick={refreshStatus} disabled={isRefreshing} className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-xs text-slate-300 hover:border-violet-500 disabled:opacity-50">
              <RefreshCw size={14} className={isRefreshing ? "animate-spin" : ""} /> Refresh
            </button>
          </div>
          {!status?.recentEvents?.length ? (
            <p className="mt-4 text-sm text-slate-400">No supported GitHub events received in this server session.</p>
          ) : (
            <ul className="mt-4 space-y-3">
              {status.recentEvents.map((event, index) => (
                <li key={`${event.repository}-${event.headSha}-${index}`} className="rounded-lg border border-slate-800 p-3 text-sm">
                  <p className="font-medium">{event.repository} · {event.kind === "push" ? "push" : `PR #${event.number} ${event.action}`}</p>
                  <p className="mt-1 text-slate-400">{event.title || event.ref || "Commit received"}</p>
                  <p className={`mt-2 text-xs ${event.extractionStatus === "complete" ? "text-emerald-300" : event.extractionStatus === "failed" ? "text-rose-300" : "text-amber-300"}`}>
                    {event.extractionStatus === "complete"
                      ? `${event.totalChangedFiles} changed file(s) extracted`
                      : event.extractionStatus === "failed"
                        ? `Extraction failed: ${event.error}`
                        : event.extractionStatus === "unavailable"
                          ? "No previous commit available; use a pull request to review this change"
                          : "Fetching changed files from GitHub…"}
                  </p>
                  {event.extractionStatus === "complete" && (
                    <p className={`mt-2 text-xs ${["complete", "partial"].includes(event.analysisStatus) ? "text-emerald-300" : event.analysisStatus === "failed" ? "text-rose-300" : "text-amber-300"}`}>
                      {event.analysisStatus === "complete"
                        ? event.aiReview?.validation?.status === "failed"
                          ? "Validation failed; unverified findings are withheld"
                          : "Review and finding validation complete"
                        : event.analysisStatus === "partial"
                          ? "Review partially complete; one or more agents failed"
                          : event.analysisStatus === "processing"
                            ? "Four review agents are analyzing the diff…"
                            : event.analysisStatus === "failed"
                              ? `AI review failed: ${event.analysisMessage || "check server logs"}`
                              : event.analysisMessage || "Waiting for AI review"}
                    </p>
                  )}
                  {event.changedFiles?.length > 0 && (
                    <ul className="mt-3 space-y-1 border-t border-slate-800 pt-3 text-xs text-slate-400">
                      {event.changedFiles.map((file) => (
                        <li key={file.filename} className="flex flex-wrap justify-between gap-2">
                          <code>{file.filename}</code>
                          <span>+{file.additions} / −{file.deletions}{file.patchAvailable ? " · diff available" : " · diff unavailable"}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                  {event.aiReview?.agents?.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {event.aiReview.agents.map((agent) => (
                        <span key={agent.id} className={`rounded-full border px-2.5 py-1 text-[11px] ${agent.status === "complete" ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300" : "border-rose-500/30 bg-rose-500/10 text-rose-300"}`}>
                          {agent.name}: {agent.status}
                        </span>
                      ))}
                    </div>
                  )}
                  {event.aiReview?.validation && (
                    <p className={`mt-3 text-xs ${event.aiReview.validation.status === "failed" ? "text-rose-300" : "text-slate-400"}`}>
                      Validation: {event.aiReview.validation.status} · {event.aiReview.validation.acceptedCount} accepted · {event.aiReview.validation.rejectedCount} rejected · {event.aiReview.validation.duplicatesRemoved} duplicates merged
                      {event.aiReview.validation.message ? ` — ${event.aiReview.validation.message}` : ""}
                    </p>
                  )}
                  {event.aiReview?.findings?.length > 0 && (
                    <div className="mt-4 space-y-3 border-t border-slate-800 pt-4">
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Validated findings · {event.aiReview.findings.length}</p>
                      {event.aiReview.findings.map((finding, findingIndex) => (
                        <article key={`${finding.agent}-${finding.file}-${finding.line}-${findingIndex}`} className={`rounded-lg border p-3 ${severityStyles[finding.severity] || severityStyles.INFO}`}>
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="text-sm font-semibold">{finding.title}</p>
                            <span className="text-[10px] font-bold">{finding.severity} · {finding.confidence}</span>
                          </div>
                          <p className="mt-1 text-xs opacity-80">{finding.file}{finding.line ? `:${finding.line}` : ""} · {(finding.agents || [finding.agent]).join(", ")}</p>
                          {finding.evidence && <p className="mt-2 text-sm leading-5">{finding.evidence}</p>}
                          {finding.suggestion && <p className="mt-2 text-sm leading-5"><strong>Suggestion:</strong> {finding.suggestion}</p>}
                          {finding.validationReason && <p className="mt-2 text-xs opacity-70">Validated: {finding.validationReason}</p>}
                        </article>
                      ))}
                      {event.aiReview.contextTruncated && <p className="text-xs text-amber-300">The diff was shortened to fit the AI review context limit.</p>}
                    </div>
                  )}
                  {(event.filesTruncated || event.patchesTruncated) && <p className="mt-2 text-xs text-amber-300">Some file or patch data was limited for memory safety.</p>}
                  {event.url && <a className="mt-3 inline-block text-xs text-sky-300 hover:text-sky-200" href={event.url} target="_blank" rel="noreferrer">Open pull request ↗</a>}
                </li>
              ))}
            </ul>
          )}
          {status?.persistence && <p className="mt-4 text-xs text-slate-500">{status.persistence}</p>}
          <p className="mt-3 text-xs text-slate-500">AI findings are suggestions for human review. AIMO does not change code or merge pull requests.</p>
        </article>
      </section>
    </main>
  );
}

export default AimoGitHubPage;

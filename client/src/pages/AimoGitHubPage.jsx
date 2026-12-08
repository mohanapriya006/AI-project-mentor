import { useEffect, useState } from "react";
import { ArrowLeft, GitBranch, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";
import api from "../lib/api";

function AimoGitHubPage() {
  const [status, setStatus] = useState(null);
  const [error, setError] = useState("");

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
            <p className="text-sm font-semibold text-violet-400">AIMO · PHASE 1</p>
            <h2 className="text-2xl font-bold">GitHub webhook foundation</h2>
          </div>
        </div>
        <p className="mt-5 max-w-3xl leading-7 text-slate-300">
          This phase securely receives GitHub push and pull request events. Code analysis and review comments are planned for Phase 2.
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
          <p className="mt-4 text-xs text-slate-500">Endpoint: <code>{status?.endpoint || "/api/github/webhook"}</code></p>
          <p className="mt-2 text-xs text-slate-500">Subscribe GitHub to pull_request and push events. For local development, expose the API with a secure tunnel and use its public URL.</p>
        </article>

        <article className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <h3 className="font-semibold">Recent deliveries</h3>
          {!status?.recentEvents?.length ? (
            <p className="mt-4 text-sm text-slate-400">No supported GitHub events received in this server session.</p>
          ) : (
            <ul className="mt-4 space-y-3">
              {status.recentEvents.map((event, index) => (
                <li key={`${event.repository}-${event.headSha}-${index}`} className="rounded-lg border border-slate-800 p-3 text-sm">
                  <p className="font-medium">{event.repository} · {event.kind === "push" ? "push" : `PR #${event.number} ${event.action}`}</p>
                  <p className="mt-1 text-slate-400">{event.title || event.ref || "Commit received"}</p>
                  <p className="mt-2 text-xs text-amber-300">Received · code review comes in Phase 2</p>
                </li>
              ))}
            </ul>
          )}
          {status?.persistence && <p className="mt-4 text-xs text-slate-500">{status.persistence}</p>}
        </article>
      </section>
    </main>
  );
}

export default AimoGitHubPage;

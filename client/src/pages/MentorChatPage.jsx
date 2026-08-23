import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Bot, FolderKanban, Send, User } from "lucide-react";
import { projectsApi } from "../lib/api";
import useProjectStore from "../store/projectStore";

function MentorChatPage() {
  const navigate = useNavigate();
  const { currentProject } = useProjectStore();

  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState("");

  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (!currentProject?._id) {
      navigate("/projects");
      return;
    }

    projectsApi
      .getChatMessages(currentProject._id)
      .then((response) => setMessages(response.data.messages))
      .catch(() => setError("Could not load chat history."));
  }, [currentProject?._id, navigate]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isSending]);

  const sendMessage = async (event) => {
    event.preventDefault();

    if (!input.trim() || isSending) return;

    const message = input.trim();
    setInput("");
    setError("");
    setIsSending(true);

    setMessages((current) => [
      ...current,
      {
        role: "user",
        content: message,
        createdAt: new Date().toISOString(),
      },
    ]);

    try {
      const response = await projectsApi.sendChatMessage(
        currentProject._id,
        message,
      );

      setMessages(response.data.messages);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Could not send your message.",
      );
    } finally {
      setIsSending(false);
    }
  };

  return (
    <main className="mx-auto flex h-[calc(100vh-73px)] max-w-5xl flex-col px-6 py-6">
      <Link
        to="/"
        className="mb-5 inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white"
      >
        <ArrowLeft size={16} />
        Dashboard
      </Link>

      <section className="mb-5 flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-indigo-400">
            AI MENTOR CHAT
          </p>
          <h2 className="mt-1 text-2xl font-bold">Ask about your project</h2>
        </div>

        <div className="flex items-center gap-3 rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-4 py-3">
          <FolderKanban className="text-indigo-400" size={20} />
          <div>
            <p className="text-xs text-indigo-300">ACTIVE PROJECT</p>
            <p className="text-sm font-semibold">{currentProject?.title}</p>
          </div>
        </div>
      </section>

      <section className="min-h-0 flex-1 overflow-y-auto rounded-2xl border border-slate-800 bg-slate-900 p-5">
        {messages.length === 0 && (
          <div className="mt-20 text-center">
            <Bot className="mx-auto mb-4 text-indigo-400" size={42} />
            <h3 className="text-lg font-semibold">Your project-aware mentor is ready</h3>
            <p className="mt-2 text-sm text-slate-400">
              Ask about your architecture, schema, roadmap, or implementation.
            </p>
          </div>
        )}

        <div className="space-y-5">
          {messages.map((message, index) => {
            const isUser = message.role === "user";

            return (
              <div
                key={`${message.createdAt}-${index}`}
                className={`flex gap-3 ${isUser ? "justify-end" : "justify-start"}`}
              >
                {!isUser && (
                  <div className="h-fit rounded-lg bg-indigo-600 p-2">
                    <Bot size={18} />
                  </div>
                )}

                <div
                  className={`max-w-[80%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-6 ${
                    isUser
                      ? "bg-violet-600 text-white"
                      : "bg-slate-800 text-slate-200"
                  }`}
                >
                  {message.content}
                </div>

                {isUser && (
                  <div className="h-fit rounded-lg bg-slate-700 p-2">
                    <User size={18} />
                  </div>
                )}
              </div>
            );
          })}

          {isSending && (
            <div className="flex gap-3">
              <div className="h-fit rounded-lg bg-indigo-600 p-2">
                <Bot size={18} />
              </div>
              <div className="rounded-2xl bg-slate-800 px-4 py-3 text-sm text-slate-400">
                Thinking about your project...
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </section>

      {error && (
        <p className="mt-3 rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-300">
          {error}
        </p>
      )}

      <form onSubmit={sendMessage} className="mt-4 flex gap-3">
        <input
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="Ask about this project..."
          className="flex-1 rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 outline-none placeholder:text-slate-500 focus:border-indigo-500"
        />

        <button
          disabled={isSending || !input.trim()}
          type="submit"
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 font-semibold hover:bg-indigo-500 disabled:opacity-60"
        >
          <Send size={18} />
          Send
        </button>
      </form>
    </main>
  );
}

export default MentorChatPage;
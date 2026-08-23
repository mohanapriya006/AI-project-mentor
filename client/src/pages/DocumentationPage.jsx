import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  FileText,
  FolderKanban,
  Plus,
  Printer,
  Save,
  Sparkles,
} from "lucide-react";
import { projectsApi } from "../lib/api";
import useProjectStore from "../store/projectStore";

function DocumentationPage() {
  const navigate = useNavigate();
  const { currentProject, setCurrentProject } = useProjectStore();

  const [project, setProject] = useState(currentProject);
  const [documentation, setDocumentation] = useState({ sections: [] });
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!currentProject?._id) {
      navigate("/projects");
      return;
    }

    projectsApi.getById(currentProject._id).then((response) => {
      const loadedProject = response.data.project;

      setProject(loadedProject);
      setDocumentation(loadedProject.documentation || { sections: [] });
      setCurrentProject(loadedProject);
    });
  }, [currentProject?._id, navigate, setCurrentProject]);

  const generateDocument = async () => {
    setIsGenerating(true);
    setMessage("");

    try {
      const response = await projectsApi.generateDocumentation(project._id);
      const savedProject = response.data.project;

      setProject(savedProject);
      setDocumentation(savedProject.documentation);
      setCurrentProject(savedProject);
      setMessage("Documentation generated and saved.");
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Could not generate documentation.",
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const updateSection = (index, content) => {
    setDocumentation((current) => ({
      ...current,
      sections: current.sections.map((section, sectionIndex) =>
        sectionIndex === index ? { ...section, content } : section,
      ),
    }));
  };

  const addSection = () => {
    const title = window.prompt("Section title:", "New Section");

    if (!title?.trim()) return;

    setDocumentation((current) => ({
      ...current,
      sections: [
        ...current.sections,
        {
          id: crypto.randomUUID(),
          title: title.trim(),
          content: "",
        },
      ],
    }));
  };

  const saveDocument = async () => {
    setIsSaving(true);

    try {
      const response = await projectsApi.saveDocumentation(
        project._id,
        documentation,
      );

      setProject(response.data.project);
      setCurrentProject(response.data.project);
      setMessage("Documentation saved for this project.");
    } catch {
      setMessage("Could not save documentation.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <main className="mx-auto max-w-5xl px-6 py-10">
      <Link
        to="/"
        className="mb-6 inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white print:hidden"
      >
        <ArrowLeft size={16} />
        Dashboard
      </Link>

      <div className="mb-6 flex flex-wrap items-start justify-between gap-4 print:hidden">
        <div>
          <p className="text-sm font-semibold text-blue-400">
            DOCUMENTATION PREP
          </p>
          <h2 className="mt-2 text-3xl font-bold">{project?.title}</h2>
          <p className="mt-2 text-slate-400">
            Generate, edit, save, and print your project documentation.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={generateDocument}
            disabled={isGenerating}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-3 text-sm font-bold hover:bg-blue-500 disabled:opacity-60"
          >
            <Sparkles size={18} />
            {isGenerating ? "Generating..." : "Generate document"}
          </button>

          {documentation.sections.length > 0 && (
            <>
              <button
                onClick={saveDocument}
                disabled={isSaving}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-4 py-3 text-sm font-bold hover:border-blue-400"
              >
                <Save size={18} />
                {isSaving ? "Saving..." : "Save"}
              </button>

              <button
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 rounded-lg border border-blue-500/50 px-4 py-3 text-sm font-bold text-blue-300 hover:bg-blue-500/10"
              >
                <Printer size={18} />
                Export PDF
              </button>
            </>
          )}
        </div>
      </div>

      <div className="mb-6 flex items-center gap-3 rounded-xl border border-blue-500/30 bg-blue-500/10 px-5 py-4 print:hidden">
        <FolderKanban className="text-blue-400" size={22} />
        <div>
          <p className="text-xs font-semibold text-blue-400">ACTIVE PROJECT</p>
          <p className="font-semibold">{project?.title}</p>
        </div>
      </div>

      {message && (
        <p className="mb-6 rounded-lg border border-blue-500/30 bg-blue-500/10 p-4 text-blue-200 print:hidden">
          {message}
        </p>
      )}

      {documentation.sections.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-900 p-12 text-center print:hidden">
          <FileText className="mx-auto mb-4 text-blue-400" size={42} />
          <h3 className="text-lg font-semibold">Start your project report</h3>
          <p className="mt-2 text-sm text-slate-400">
            Gemini will prepare an editable SRS-style document draft.
          </p>
        </div>
      ) : (
        <article className="rounded-2xl border border-slate-800 bg-white p-8 text-slate-900 print:border-0 print:p-0">
          <header className="mb-10 border-b border-slate-300 pb-6">
            <h1 className="text-3xl font-bold">{project?.title}</h1>
            <p className="mt-2 text-slate-600">Software Requirements Specification</p>
          </header>

          <div className="space-y-8">
            {documentation.sections.map((section, index) => (
              <section key={section.id || index}>
                <h2 className="mb-3 text-xl font-bold">{section.title}</h2>

                <textarea
                  value={section.content}
                  onChange={(event) => updateSection(index, event.target.value)}
                  rows={Math.max(5, Math.ceil(section.content.length / 95))}
                  className="w-full resize-y border-0 bg-transparent p-0 leading-7 outline-none print:hidden"
                />

                <p className="hidden whitespace-pre-wrap leading-7 print:block">
                  {section.content}
                </p>
              </section>
            ))}
          </div>

          <button
            onClick={addSection}
            className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-500 print:hidden"
          >
            <Plus size={17} />
            Add custom section
          </button>
        </article>
      )}
    </main>
  );
}

export default DocumentationPage;
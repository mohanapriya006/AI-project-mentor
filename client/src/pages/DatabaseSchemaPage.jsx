import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Background,
  Controls,
  Handle,
  MiniMap,
  Position,
  ReactFlow,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import {
  ArrowLeft,
  Database,
  FolderKanban,
  Gauge,
  Sparkles,
} from "lucide-react";
import { projectsApi } from "../lib/api";
import useProjectStore from "../store/projectStore";
import "./architecture.css";

function SchemaNode({ data }) {
  return (
    <div className="w-60 overflow-hidden rounded-xl border-2 border-sky-300 bg-white shadow-xl">
      <Handle type="target" position={Position.Left} />

      <div className="bg-sky-600 px-4 py-3 text-white">
        <p className="font-bold">{data.name}</p>
        <p className="text-xs text-sky-100">{data.description}</p>
      </div>

      <div className="space-y-1 px-4 py-3">
        {data.fields.slice(0, 6).map((field) => (
          <div key={field.name} className="flex justify-between gap-3 text-xs">
            <span className="font-semibold text-slate-800">
              {field.name}
              {field.required && <span className="ml-1 text-rose-500">*</span>}
            </span>
            <span className="text-slate-500">{field.type}</span>
          </div>
        ))}
      </div>

      {data.indexes?.length > 0 && (
        <div className="border-t border-slate-200 bg-slate-50 px-4 py-2 text-[10px] text-slate-500">
          Index: {data.indexes[0]}
        </div>
      )}

      <Handle type="source" position={Position.Right} />
    </div>
  );
}

const nodeTypes = {
  schemaNode: SchemaNode,
};

const riskStyles = {
  High: "border-rose-500/40 bg-rose-500/10 text-rose-200",
  Medium: "border-amber-500/40 bg-amber-500/10 text-amber-200",
  Low: "border-emerald-500/40 bg-emerald-500/10 text-emerald-200",
};

function DatabaseSchemaPage() {
  const navigate = useNavigate();
  const { currentProject, setCurrentProject } = useProjectStore();

  const [project, setProject] = useState(currentProject);
  const [isGenerating, setIsGenerating] = useState(false);
  const [showLoadAnalysis, setShowLoadAnalysis] = useState(false);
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
      .catch(() => setError("Could not load the selected project."));
  }, [currentProject?._id, navigate, setCurrentProject]);

  const generateSchema = async () => {
    setIsGenerating(true);
    setError("");

    try {
      const response = await projectsApi.generateDatabaseSchema(project._id);
      setProject(response.data.project);
      setCurrentProject(response.data.project);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Could not generate the database schema.",
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const schema = project?.databaseSchema;

  const nodes =
    schema?.collections?.map((collection, index) => ({
      id: collection.id,
      type: "schemaNode",
      position: {
        x: 80 + (index % 3) * 310,
        y: 70 + Math.floor(index / 3) * 350,
      },
      data: collection,
    })) || [];

  const edges =
    schema?.relationships
      ?.map((relationship, index) => ({
        id: `relationship-${index}`,
        source: relationship.source,
        target: relationship.target,
        label: relationship.label,
        animated: true,
      }))
      .filter(
        (edge) =>
          nodes.some((node) => node.id === edge.source) &&
          nodes.some((node) => node.id === edge.target),
      ) || [];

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
          <p className="text-sm font-semibold text-amber-400">
            STEP 4 — DATABASE SCHEMA
          </p>
          <h2 className="mt-2 text-3xl font-bold">{project?.title}</h2>
          <p className="mt-2 text-slate-400">
            Generate and inspect a MongoDB schema designed for this project.
          </p>
        </div>

        <button
          onClick={generateSchema}
          disabled={isGenerating || !project}
          className="inline-flex items-center gap-2 rounded-lg bg-amber-500 px-4 py-3 text-sm font-bold text-slate-950 hover:bg-amber-400 disabled:opacity-60"
        >
          <Sparkles size={18} />
          {isGenerating ? "Gemini is designing..." : "Generate schema"}
        </button>
      </div>

      <div className="mb-6 flex items-center gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 px-5 py-4">
        <FolderKanban className="text-amber-400" size={22} />
        <div>
          <p className="text-xs font-semibold text-amber-400">ACTIVE PROJECT</p>
          <p className="font-semibold">{project?.title}</p>
        </div>
      </div>

      {error && (
        <p className="mb-6 rounded-lg border border-rose-500/30 bg-rose-500/10 p-4 text-rose-300">
          {error}
        </p>
      )}

      {!schema && !error && (
        <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-900 p-12 text-center">
          <Database className="mx-auto mb-4 text-amber-400" size={42} />
          <h3 className="text-lg font-semibold">Ready to design your data model</h3>
          <p className="mt-2 text-sm text-slate-400">
            Gemini will use your project idea, objectives, and recommended stack.
          </p>
        </div>
      )}

      {schema && (
        <>
          <section className="mb-6 rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <h3 className="font-semibold">Schema overview</h3>
            <p className="mt-3 text-slate-400">{schema.overview}</p>
          </section>

          <div className="mb-6 h-[650px] overflow-hidden rounded-2xl border border-slate-800 bg-slate-900">
            
            {/* <ReactFlow nodes={nodes} edges={edges} nodeTypes={nodeTypes} fitView>
              <Background color="#475569" gap={18} />
              <Controls position="bottom-left" />
              <MiniMap
                position="bottom-right"
                nodeColor="#38bdf8"
                nodeStrokeWidth={3}
              />
            </ReactFlow> */}

            <ReactFlow
  className="architecture-canvas"
  nodes={nodes}
  edges={edges}
  nodeTypes={nodeTypes}
  attributionPosition="bottom-center"
  snapToGrid
  snapGrid={[16, 16]}
  fitView
>
  <Background color="#475569" gap={18} />

  <Controls
    position="bottom-left"
    showInteractive={false}
  />

  <MiniMap
    position="bottom-right"
    nodeColor="#38bdf8"
    nodeStrokeWidth={3}
    pannable
    zoomable
  />
  
</ReactFlow>


          </div>

          <button
            onClick={() => setShowLoadAnalysis((current) => !current)}
            className="mb-5 inline-flex items-center gap-2 rounded-lg border border-slate-700 px-4 py-3 text-sm font-semibold hover:border-amber-400"
          >
            <Gauge size={18} />
            {showLoadAnalysis ? "Hide load simulation" : "Simulate load"}
          </button>

          {showLoadAnalysis && (
            <section className="grid gap-4 md:grid-cols-3">
              {schema.loadAnalysis?.map((item) => (
                <article
                  key={item.collection}
                  className={`rounded-xl border p-5 ${
                    riskStyles[item.risk] || riskStyles.Low
                  }`}
                >
                  <p className="text-xs font-bold uppercase">{item.risk} risk</p>
                  <h3 className="mt-2 text-lg font-bold">{item.collection}</h3>
                  <p className="mt-3 text-sm">{item.reason}</p>
                  <p className="mt-4 border-t border-current/20 pt-3 text-sm font-semibold">
                    Fix: {item.mitigation}
                  </p>
                </article>
              ))}
            </section>
          )}
        </>
      )}
    </main>
  );
}

export default DatabaseSchemaPage;
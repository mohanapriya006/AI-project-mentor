

// import { useCallback, useEffect, useState } from "react";
// import { Link, useNavigate } from "react-router-dom";
// import {
//   addEdge,
//   Background,
//   Controls,
//   Handle,
//   MiniMap,
//   Position,
//   ReactFlow,
//   useEdgesState,
//   useNodesState,
// } from "@xyflow/react";
// import "@xyflow/react/dist/style.css";
// import {
//   ArrowLeft,
//   Bot,
//   ChevronDown,
//   FolderKanban,
//   Plus,
//   Save,
//   Sparkles,
//   Eraser,
//   Trash2,
// } from "lucide-react";
// import { projectsApi } from "../lib/api";
// import useProjectStore from "../store/projectStore";
// import "./architecture.css";

// function ArchitectureNode({ data }) {
//   return (
//     <div
//       className="min-w-48 rounded-xl border-2 border-slate-300 bg-white px-4 py-3 shadow-lg"
//       style={{ color: "#0f172a" }}
//     >
//       <Handle
//         type="target"
//         position={Position.Left}
//         style={{ background: "#10b981", width: 10, height: 10 }}
//       />

//       <p className="text-sm font-bold text-slate-950">{data.label}</p>

//       {data.description && (
//         <p className="mt-1 text-xs leading-5 text-slate-600">
//           {data.description}
//         </p>
//       )}

//       <Handle
//         type="source"
//         position={Position.Right}
//         style={{ background: "#10b981", width: 10, height: 10 }}
//       />
//     </div>
//   );
// }

// const nodeTypes = {
//   architectureNode: ArchitectureNode,
// };

// const starterArchitecture = {
//   nodes: [
//     {
//       id: "browser",
//       type: "architectureNode",
//       position: { x: 50, y: 180 },
//       data: {
//         label: "Student Browser",
//         description: "Accesses the Project Mentor AI dashboard",
//       },
//     },
//     {
//       id: "frontend",
//       type: "architectureNode",
//       position: { x: 350, y: 180 },
//       data: {
//         label: "React Frontend",
//         description: "Dashboard, forms, React Flow, and Zustand state",
//       },
//     },
//     {
//       id: "backend",
//       type: "architectureNode",
//       position: { x: 650, y: 180 },
//       data: {
//         label: "Node.js API",
//         description: "Express API, JWT security, and Gemini requests",
//       },
//     },
//     {
//       id: "database",
//       type: "architectureNode",
//       position: { x: 970, y: 80 },
//       data: {
//         label: "MongoDB Atlas",
//         description: "Users, projects, recommendations, and diagrams",
//       },
//     },
//     {
//       id: "gemini",
//       type: "architectureNode",
//       position: { x: 970, y: 310 },
//       data: {
//         label: "Gemini AI",
//         description: "Tech-stack and architecture recommendations",
//       },
//     },
//   ],
//   edges: [
//     { id: "browser-frontend", source: "browser", target: "frontend", animated: true },
//     { id: "frontend-backend", source: "frontend", target: "backend", animated: true },
//     { id: "backend-database", source: "backend", target: "database" },
//     { id: "backend-gemini", source: "backend", target: "gemini" },
//   ],
// };

// const normaliseNodes = (nodes) =>
//   nodes.map((node) => ({
//     ...node,
//     type: "architectureNode",
//     data: {
//       label: node.data?.label || "Component",
//       description: node.data?.description || "",
//     },
//   }));

// function ArchitecturePage() {
//   const navigate = useNavigate();
//   const { currentProject, setCurrentProject } = useProjectStore();

//   const [projects, setProjects] = useState([]);
//   const [nodes, setNodes, onNodesChange] = useNodesState([]);
//   const [edges, setEdges, onEdgesChange] = useEdgesState([]);
//   const [isLoading, setIsLoading] = useState(true);
//   const [isSaving, setIsSaving] = useState(false);
//   const [isGenerating, setIsGenerating] = useState(false);
//   const [message, setMessage] = useState("");

//   const [selectedNodeIds, setSelectedNodeIds] = useState([]);

//   // These live INSIDE the component now, so they can see selectedNodeIds,
//   // setNodes, setEdges, setSelectedNodeIds, and setMessage.
//   const deleteSelectedNodes = () => {
//     if (selectedNodeIds.length === 0) {
//       setMessage("Select a node first, then choose Delete selected.");
//       return;
//     }

//     setNodes((currentNodes) =>
//       currentNodes.filter((node) => !selectedNodeIds.includes(node.id)),
//     );

//     setEdges((currentEdges) =>
//       currentEdges.filter(
//         (edge) =>
//           !selectedNodeIds.includes(edge.source) &&
//           !selectedNodeIds.includes(edge.target),
//       ),
//     );

//     setSelectedNodeIds([]);
//     setMessage("Selected component removed. Press Save to keep this change.");
//   };

//   const clearCanvas = () => {
//     const confirmed = window.confirm(
//       "Create a fresh blank canvas? This removes all nodes and connections after you save.",
//     );

//     if (!confirmed) return;

//     setNodes([]);
//     setEdges([]);
//     setSelectedNodeIds([]);
//     setMessage("Fresh blank canvas created. Add components, then press Save.");
//   };

//   useEffect(() => {
//     projectsApi.list().then((response) => setProjects(response.data.projects));
//   }, []);

//   useEffect(() => {
//     if (!currentProject?._id) {
//       navigate("/projects");
//       return;
//     }

//     setIsLoading(true);

//     projectsApi
//       .getById(currentProject._id)
//       .then((response) => {
//         const project = response.data.project;
//         setCurrentProject(project);

//         if (project.architecture?.nodes?.length) {
//           setNodes(normaliseNodes(project.architecture.nodes));
//           setEdges(project.architecture.edges || []);
//         } else {
//           setNodes(starterArchitecture.nodes);
//           setEdges(starterArchitecture.edges);
//         }
//       })
//       .catch(() => setMessage("Could not load this project's architecture."))
//       .finally(() => setIsLoading(false));
//   }, [currentProject?._id, navigate, setCurrentProject, setNodes, setEdges]);

//   const onConnect = useCallback(
//     (connection) => {
//       setEdges((currentEdges) =>
//         addEdge({ ...connection, animated: true }, currentEdges),
//       );
//     },
//     [setEdges],
//   );

//   const changeProject = (event) => {
//     const selected = projects.find((project) => project._id === event.target.value);

//     if (selected) {
//       setMessage("");
//       setCurrentProject({ _id: selected._id, title: selected.title });
//     }
//   };

//   const addNode = () => {
//     const label = window.prompt("New component name:", "New Component");

//     if (!label?.trim()) return;

//     setNodes((currentNodes) => [
//       ...currentNodes,
//       {
//         id: crypto.randomUUID(),
//         type: "architectureNode",
//         position: {
//           x: 250 + currentNodes.length * 30,
//           y: 100 + currentNodes.length * 30,
//         },
//         data: {
//           label: label.trim(),
//           description: "Custom system component",
//         },
//       },
//     ]);
//   };

//   const renameNode = (_, node) => {
//     const label = window.prompt("Component name:", node.data.label);

//     if (!label?.trim()) return;

//     setNodes((currentNodes) =>
//       currentNodes.map((currentNode) =>
//         currentNode.id === node.id
//           ? {
//               ...currentNode,
//               data: { ...currentNode.data, label: label.trim() },
//             }
//           : currentNode,
//       ),
//     );
//   };

//   const saveArchitecture = async () => {
//     setIsSaving(true);
//     setMessage("");

//     try {
//       const response = await projectsApi.saveArchitecture(currentProject._id, {
//         nodes,
//         edges,
//       });

//       setCurrentProject(response.data.project);
//       setMessage("Architecture saved for this project.");
//     } catch {
//       setMessage("Could not save the architecture.");
//     } finally {
//       setIsSaving(false);
//     }
//   };

//   const generateWithGemini = async () => {
//     setIsGenerating(true);
//     setMessage("");

//     try {
//       const response = await projectsApi.generateArchitecture(currentProject._id);
//       const project = response.data.project;

//       setCurrentProject(project);
//       setNodes(normaliseNodes(project.architecture.nodes));
//       setEdges(project.architecture.edges);
//       setMessage("Gemini generated and saved this architecture.");
//     } catch (error) {
//       setMessage(
//         error.response?.data?.message ||
//           "Could not generate an architecture with Gemini.",
//       );
//     } finally {
//       setIsGenerating(false);
//     }
//   };

//   if (isLoading) {
//     return <main className="p-8">Loading architecture...</main>;
//   }

//   return (
//     <main className="mx-auto flex h-[calc(100vh-73px)] max-w-7xl flex-col overflow-hidden px-6 py-6">
//       <div className="mb-4 flex items-center justify-between">
//         <Link
//           to="/"
//           className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white"
//         >
//           <ArrowLeft size={16} />
//           Dashboard
//         </Link>

//         <Link to="/projects" className="text-sm text-emerald-400 hover:text-emerald-300">
//           My Projects
//         </Link>
//       </div>

//       <section className="mb-4 flex flex-wrap items-center justify-between gap-4">
//         <div>
//           <p className="text-sm font-semibold text-emerald-400">
//             STEP 3 — ARCHITECTURE
//           </p>
//           <h2 className="mt-1 text-2xl font-bold">Interactive system design</h2>
//         </div>

//         <div className="flex items-center gap-3 rounded-xl border border-slate-700 bg-slate-900 px-4 py-3">
//           <FolderKanban className="text-emerald-400" size={20} />

//           <div>
//             <p className="text-xs text-slate-400">ACTIVE PROJECT</p>
//             <div className="relative">
//               <select
//                 value={currentProject?._id || ""}
//                 onChange={changeProject}
//                 className="appearance-none bg-transparent pr-6 text-sm font-semibold text-white outline-none"
//               >
//                 {projects.map((project) => (
//                   <option key={project._id} value={project._id} className="bg-slate-900">
//                     {project.title}
//                   </option>
//                 ))}
//               </select>
//               <ChevronDown
//                 size={14}
//                 className="pointer-events-none absolute right-0 top-1 text-slate-400"
//               />
//             </div>
//           </div>
//         </div>
//       </section>

//       <div className="mb-4 flex flex-wrap items-center gap-3">
//         <button
//           onClick={generateWithGemini}
//           disabled={isGenerating}
//           className="inline-flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-semibold hover:bg-violet-500 disabled:opacity-60"
//         >
//           <Sparkles size={17} />
//           {isGenerating ? "Gemini is designing..." : "Generate with Gemini"}
//         </button>

//         <button
//           onClick={addNode}
//           className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-4 py-2.5 text-sm font-semibold hover:border-emerald-400"
//         >
//           <Plus size={17} />
//           Add component
//         </button>

//         <button
//           onClick={deleteSelectedNodes}
//           className="inline-flex items-center gap-2 rounded-lg border border-rose-500/50 px-4 py-2.5 text-sm font-semibold text-rose-300 hover:bg-rose-500/10"
//         >
//           <Trash2 size={17} />
//           Delete selected
//         </button>

//         <button
//           onClick={clearCanvas}
//           className="inline-flex items-center gap-2 rounded-lg border border-amber-500/50 px-4 py-2.5 text-sm font-semibold text-amber-300 hover:bg-amber-500/10"
//         >
//           <Eraser size={17} />
//           Fresh canvas
//         </button>

//         <button
//           onClick={saveArchitecture}
//           disabled={isSaving}
//           className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold hover:bg-emerald-500 disabled:opacity-60"
//         >
//           <Save size={17} />
//           {isSaving ? "Saving..." : "Save"}
//         </button>

//         <span className="text-xs text-slate-500">
//           Drag nodes • Connect handles • Double-click a node to rename
//         </span>
//       </div>

//       {message && (
//         <p className="mb-3 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-sm text-emerald-300">
//           {message}
//         </p>
//       )}

//       <div className="min-h-0 flex-1 overflow-hidden rounded-2xl border border-slate-800 bg-slate-900">
//         <ReactFlow
//           className="architecture-canvas"
//           nodes={nodes}
//           edges={edges}
//           nodeTypes={nodeTypes}
//           onNodesChange={onNodesChange}
//           onEdgesChange={onEdgesChange}
//           onConnect={onConnect}
//           onNodeDoubleClick={renameNode}
//           attributionPosition="bottom-center"
//           snapToGrid
//           snapGrid={[16, 16]}
//           fitView
//           deleteKeyCode={["Backspace", "Delete"]}
//           onSelectionChange={({ nodes: selectedNodes }) =>
//             setSelectedNodeIds(selectedNodes.map((node) => node.id))
//           }
//         >
//           <Background color="#475569" gap={18} />

//           <MiniMap
//             position="bottom-right"
//             nodeColor="#34d399"
//             nodeStrokeWidth={3}
//             pannable
//             zoomable
//           />

//           <Controls position="bottom-left" showInteractive={false} />
//         </ReactFlow>
//       </div>
//     </main>
//   );
// }

// export default ArchitecturePage;



import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  addEdge,
  Background,
  Controls,
  Handle,
  MiniMap,
  Position,
  ReactFlow,
  useEdgesState,
  useNodesState,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import {
  ArrowLeft,
  Bot,
  ChevronDown,
  FolderKanban,
  Plus,
  Save,
  Sparkles,
  Eraser,
  Trash2,
} from "lucide-react";
import { projectsApi } from "../lib/api";
import useProjectStore from "../store/projectStore";
import "./architecture.css";

function ArchitectureNode({ data }) {
  return (
    <div
      className="min-w-48 rounded-xl border-2 border-slate-300 bg-white px-4 py-3 shadow-lg"
      style={{ color: "#0f172a" }}
    >
      <Handle
        type="target"
        position={Position.Left}
        style={{ background: "#10b981", width: 10, height: 10 }}
      />

      <p className="text-sm font-bold text-slate-950">{data.label}</p>

      {data.description && (
        <p className="mt-1 text-xs leading-5 text-slate-600">
          {data.description}
        </p>
      )}

      <Handle
        type="source"
        position={Position.Right}
        style={{ background: "#10b981", width: 10, height: 10 }}
      />
    </div>
  );
}

const nodeTypes = {
  architectureNode: ArchitectureNode,
};

const starterArchitecture = {
  nodes: [
    {
      id: "browser",
      type: "architectureNode",
      position: { x: 50, y: 180 },
      data: {
        label: "Student Browser",
        description: "Accesses the Project Mentor AI dashboard",
      },
    },
    {
      id: "frontend",
      type: "architectureNode",
      position: { x: 350, y: 180 },
      data: {
        label: "React Frontend",
        description: "Dashboard, forms, React Flow, and Zustand state",
      },
    },
    {
      id: "backend",
      type: "architectureNode",
      position: { x: 650, y: 180 },
      data: {
        label: "Node.js API",
        description: "Express API, JWT security, and Gemini requests",
      },
    },
    {
      id: "database",
      type: "architectureNode",
      position: { x: 970, y: 80 },
      data: {
        label: "MongoDB Atlas",
        description: "Users, projects, recommendations, and diagrams",
      },
    },
    {
      id: "gemini",
      type: "architectureNode",
      position: { x: 970, y: 310 },
      data: {
        label: "Gemini AI",
        description: "Tech-stack and architecture recommendations",
      },
    },
  ],
  edges: [
    { id: "browser-frontend", source: "browser", target: "frontend", animated: true },
    { id: "frontend-backend", source: "frontend", target: "backend", animated: true },
    { id: "backend-database", source: "backend", target: "database" },
    { id: "backend-gemini", source: "backend", target: "gemini" },
  ],
};

const normaliseNodes = (nodes) =>
  nodes.map((node) => ({
    ...node,
    type: "architectureNode",
    data: {
      label: node.data?.label || "Component",
      description: node.data?.description || "",
    },
  }));

function ArchitecturePage() {
  const navigate = useNavigate();
  const { currentProject, setCurrentProject } = useProjectStore();

  const [projects, setProjects] = useState([]);
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [message, setMessage] = useState("");

  const [selectedNodeIds, setSelectedNodeIds] = useState([]);

  // These live INSIDE the component now, so they can see selectedNodeIds,
  // setNodes, setEdges, setSelectedNodeIds, and setMessage.
  const deleteSelectedNodes = () => {
    if (selectedNodeIds.length === 0) {
      setMessage("Select a node first, then choose Delete selected.");
      return;
    }

    setNodes((currentNodes) =>
      currentNodes.filter((node) => !selectedNodeIds.includes(node.id)),
    );

    setEdges((currentEdges) =>
      currentEdges.filter(
        (edge) =>
          !selectedNodeIds.includes(edge.source) &&
          !selectedNodeIds.includes(edge.target),
      ),
    );

    setSelectedNodeIds([]);
    setMessage("Selected component removed. Press Save to keep this change.");
  };

  const clearCanvas = () => {
    const confirmed = window.confirm(
      "Create a fresh blank canvas? This removes all nodes and connections after you save.",
    );

    if (!confirmed) return;

    setNodes([]);
    setEdges([]);
    setSelectedNodeIds([]);
    setMessage("Fresh blank canvas created. Add components, then press Save.");
  };

  useEffect(() => {
    projectsApi.list().then((response) => setProjects(response.data.projects));
  }, []);

  useEffect(() => {
    if (!currentProject?._id) {
      navigate("/projects");
      return;
    }

    setIsLoading(true);

    projectsApi
      .getById(currentProject._id)
      .then((response) => {
        const project = response.data.project;
        setCurrentProject(project);

        if (project.architecture?.nodes?.length) {
          setNodes(normaliseNodes(project.architecture.nodes));
          setEdges(project.architecture.edges || []);
        } else {
          setNodes(starterArchitecture.nodes);
          setEdges(starterArchitecture.edges);
        }
      })
      .catch(() => setMessage("Could not load this project's architecture."))
      .finally(() => setIsLoading(false));
  }, [currentProject?._id, navigate, setCurrentProject, setNodes, setEdges]);

  const onConnect = useCallback(
    (connection) => {
      setEdges((currentEdges) =>
        addEdge({ ...connection, animated: true }, currentEdges),
      );
    },
    [setEdges],
  );

  // Memoized, and only calls setSelectedNodeIds when the selection actually
  // changed. Without this, ReactFlow re-invokes the handler with a fresh
  // array reference on every render, which triggers another render, forever
  // ("Maximum update depth exceeded").
  const onSelectionChange = useCallback(({ nodes: selectedNodes }) => {
    setSelectedNodeIds((current) => {
      const newIds = selectedNodes.map((node) => node.id);

      const isSame =
        current.length === newIds.length &&
        current.every((id, index) => id === newIds[index]);

      return isSame ? current : newIds;
    });
  }, []);

  const changeProject = (event) => {
    const selected = projects.find((project) => project._id === event.target.value);

    if (selected) {
      setMessage("");
      setCurrentProject({ _id: selected._id, title: selected.title });
    }
  };

  const addNode = () => {
    const label = window.prompt("New component name:", "New Component");

    if (!label?.trim()) return;

    setNodes((currentNodes) => [
      ...currentNodes,
      {
        id: crypto.randomUUID(),
        type: "architectureNode",
        position: {
          x: 250 + currentNodes.length * 30,
          y: 100 + currentNodes.length * 30,
        },
        data: {
          label: label.trim(),
          description: "Custom system component",
        },
      },
    ]);
  };

  const renameNode = (_, node) => {
    const label = window.prompt("Component name:", node.data.label);

    if (!label?.trim()) return;

    setNodes((currentNodes) =>
      currentNodes.map((currentNode) =>
        currentNode.id === node.id
          ? {
              ...currentNode,
              data: { ...currentNode.data, label: label.trim() },
            }
          : currentNode,
      ),
    );
  };

  const saveArchitecture = async () => {
    setIsSaving(true);
    setMessage("");

    try {
      const response = await projectsApi.saveArchitecture(currentProject._id, {
        nodes,
        edges,
      });

      setCurrentProject(response.data.project);
      setMessage("Architecture saved for this project.");
    } catch {
      setMessage("Could not save the architecture.");
    } finally {
      setIsSaving(false);
    }
  };

  const generateWithGemini = async () => {
    setIsGenerating(true);
    setMessage("");

    try {
      const response = await projectsApi.generateArchitecture(currentProject._id);
      const project = response.data.project;

      setCurrentProject(project);
      setNodes(normaliseNodes(project.architecture.nodes));
      setEdges(project.architecture.edges);
      setMessage("Generated and saved this architecture.");
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
          "Could not generate an architecture.",
      );
    } finally {
      setIsGenerating(false);
    }
  };

  if (isLoading) {
    return <main className="p-8">Loading architecture...</main>;
  }

  return (
    <main className="mx-auto flex h-[calc(100vh-73px)] max-w-7xl flex-col overflow-hidden px-6 py-6">
      <div className="mb-4 flex items-center justify-between">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white"
        >
          <ArrowLeft size={16} />
          Dashboard
        </Link>

        <Link to="/projects" className="text-sm text-emerald-400 hover:text-emerald-300">
          My Projects
        </Link>
      </div>

      <section className="mb-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-emerald-400">
            STEP 3 — ARCHITECTURE
          </p>
          <h2 className="mt-1 text-2xl font-bold">Interactive system design</h2>
        </div>

        <div className="flex items-center gap-3 rounded-xl border border-slate-700 bg-slate-900 px-4 py-3">
          <FolderKanban className="text-emerald-400" size={20} />

          <div>
            <p className="text-xs text-slate-400">ACTIVE PROJECT</p>
            <div className="relative">
              <select
                value={currentProject?._id || ""}
                onChange={changeProject}
                className="appearance-none bg-transparent pr-6 text-sm font-semibold text-white outline-none"
              >
                {projects.map((project) => (
                  <option key={project._id} value={project._id} className="bg-slate-900">
                    {project.title}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={14}
                className="pointer-events-none absolute right-0 top-1 text-slate-400"
              />
            </div>
          </div>
        </div>
      </section>

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <button
          onClick={generateWithGemini}
          disabled={isGenerating}
          className="inline-flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-semibold hover:bg-violet-500 disabled:opacity-60"
        >
          <Sparkles size={17} />
          {isGenerating ? "Designing Architecture..." : "Generate the Architecture"}
        </button>

        <button
          onClick={addNode}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-4 py-2.5 text-sm font-semibold hover:border-emerald-400"
        >
          <Plus size={17} />
          Add component
        </button>

        <button
          onClick={deleteSelectedNodes}
          className="inline-flex items-center gap-2 rounded-lg border border-rose-500/50 px-4 py-2.5 text-sm font-semibold text-rose-300 hover:bg-rose-500/10"
        >
          <Trash2 size={17} />
          Delete selected
        </button>

        <button
          onClick={clearCanvas}
          className="inline-flex items-center gap-2 rounded-lg border border-amber-500/50 px-4 py-2.5 text-sm font-semibold text-amber-300 hover:bg-amber-500/10"
        >
          <Eraser size={17} />
          Fresh canvas
        </button>

        <button
          onClick={saveArchitecture}
          disabled={isSaving}
          className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold hover:bg-emerald-500 disabled:opacity-60"
        >
          <Save size={17} />
          {isSaving ? "Saving..." : "Save"}
        </button>

        <span className="text-xs text-slate-500">
          Drag nodes • Connect handles • Double-click a node to rename
        </span>
      </div>

      {message && (
        <p className="mb-3 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-sm text-emerald-300">
          {message}
        </p>
      )}

      <div className="min-h-0 flex-1 overflow-hidden rounded-2xl border border-slate-800 bg-slate-900">
        <ReactFlow
          className="architecture-canvas"
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onNodeDoubleClick={renameNode}
          attributionPosition="bottom-center"
          snapToGrid
          snapGrid={[16, 16]}
          fitView
          deleteKeyCode={["Backspace", "Delete"]}
          onSelectionChange={onSelectionChange}
        >
          <Background color="#475569" gap={18} />

          <MiniMap
            position="bottom-right"
            nodeColor="#34d399"
            nodeStrokeWidth={3}
            pannable
            zoomable
          />

          <Controls position="bottom-left" showInteractive={false} />
        </ReactFlow>
      </div>
    </main>
  );
}

export default ArchitecturePage;
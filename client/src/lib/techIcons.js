import {
  SiExpress,
  SiGoogle,
  SiJavascript,
  SiJsonwebtokens,
  SiMongodb,
  SiMongoose,
  SiNodedotjs,
  SiReact,
  SiRender,
  SiTailwindcss,
  SiTypescript,
  SiVercel,
} from "react-icons/si";

const techIcons = [
  { terms: ["react"], label: "React", Icon: SiReact, color: "text-cyan-400" },
  { terms: ["node"], label: "Node.js", Icon: SiNodedotjs, color: "text-green-500" },
  { terms: ["express"], label: "Express", Icon: SiExpress, color: "text-slate-100" },
  { terms: ["mongo"], label: "MongoDB", Icon: SiMongodb, color: "text-green-400" },
  { terms: ["mongoose"], label: "Mongoose", Icon: SiMongoose, color: "text-red-400" },
  { terms: ["tailwind"], label: "Tailwind CSS", Icon: SiTailwindcss, color: "text-sky-400" },
  { terms: ["vercel"], label: "Vercel", Icon: SiVercel, color: "text-white" },
  { terms: ["render"], label: "Render", Icon: SiRender, color: "text-violet-400" },
  { terms: ["gemini", "google ai"], label: "Gemini", Icon: SiGoogle, color: "text-blue-400" },
  { terms: ["jwt", "json web token"], label: "JWT", Icon: SiJsonwebtokens, color: "text-pink-400" },
  { terms: ["typescript"], label: "TypeScript", Icon: SiTypescript, color: "text-blue-500" },
  { terms: ["javascript"], label: "JavaScript", Icon: SiJavascript, color: "text-yellow-300" },
];

export const getTechIcons = (technology = "") => {
  const text = technology.toLowerCase();

  return techIcons.filter((item) =>
    item.terms.some((term) => text.includes(term)),
  );
};
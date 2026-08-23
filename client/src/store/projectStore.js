// import { create } from "zustand";
// import { persist } from "zustand/middleware";

// const useProjectStore = create(
//   persist(
//     (set) => ({
//       project: {
//         title: "",
//         problemStatement: "",
//         objectives: "",
//         techPreferences: "",
//       },

//       updateProject: (updates) =>
//         set((state) => ({
//           project: { ...state.project, ...updates },
//         })),

//       resetProject: () =>
//         set({
//           project: {
//             title: "",
//             problemStatement: "",
//             objectives: "",
//             techPreferences: "",
//           },
//         }),
//     }),
//     {
//       name: "project-mentor-project",
//     },
//   ),
// );

// export default useProjectStore;



import { create } from "zustand";
import { persist } from "zustand/middleware";

const useProjectStore = create(
  persist(
    (set) => ({
      currentProject: null,

      setCurrentProject: (project) => set({ currentProject: project }),
      clearCurrentProject: () => set({ currentProject: null }),
    }),
    {
      name: "project-mentor-current-project",
    },
  ),
);

export default useProjectStore;
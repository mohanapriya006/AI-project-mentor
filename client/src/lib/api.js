

// import axios from "axios";

// const api = axios.create({
//   baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
// });

// api.interceptors.request.use((config) => {
//   const storedAuth = localStorage.getItem("project-mentor-auth");

//   if (storedAuth) {
//     const { state } = JSON.parse(storedAuth);

//     if (state?.token) {
//       config.headers.Authorization = `Bearer ${state.token}`;
//     }
//   }

//   return config;
// });

// export const authApi = {
//   register: (data) => api.post("/auth/register", data),
//   login: (data) => api.post("/auth/login", data),
//   getCurrentUser: () => api.get("/auth/me"),
// };

// export const checkApiHealth = () => api.get("/health");

// export default api;


import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
});

api.interceptors.request.use((config) => {
  const savedAuth = localStorage.getItem("project-mentor-auth");

  if (savedAuth) {
    const { state } = JSON.parse(savedAuth);

    if (state?.token) {
      config.headers.Authorization = `Bearer ${state.token}`;
    }
  }

  return config;
});

export const authApi = {
  register: (data) => api.post("/auth/register", data),
  login: (data) => api.post("/auth/login", data),
};

export const projectsApi = {
  list: () => api.get("/projects"),
  create: (data) => api.post("/projects", data),
  getById: (projectId) => api.get(`/projects/${projectId}`),
  update: (projectId, data) => api.patch(`/projects/${projectId}`, data),
  generateTechStack: (projectId) =>
  api.post(`/projects/${projectId}/tech-stack/generate`),
  saveArchitecture: (projectId, data) =>
  api.patch(`/projects/${projectId}/architecture`, data),
  generateArchitecture: (projectId) =>
  api.post(`/projects/${projectId}/architecture/generate`),
  generateDatabaseSchema: (projectId) =>
  api.post(`/projects/${projectId}/database-schema/generate`),
  generateRoadmap: (projectId) =>
  api.post(`/projects/${projectId}/roadmap/generate`),

saveRoadmap: (projectId, milestones) =>
  api.patch(`/projects/${projectId}/roadmap`, { milestones }),

getChatMessages: (projectId) => api.get(`/projects/${projectId}/chat`),

sendChatMessage: (projectId, message) =>
  api.post(`/projects/${projectId}/chat`, { message }),

generateTestingDeployment: (projectId) =>
  api.post(`/projects/${projectId}/testing-deployment/generate`),

generateVivaQuestions: (projectId) =>
  api.post(`/projects/${projectId}/viva/generate`),

saveVivaProgress: (projectId, vivaPreparation) =>
  api.patch(`/projects/${projectId}/viva`, { vivaPreparation }),

generateDocumentation: (projectId) =>
  api.post(`/projects/${projectId}/documentation/generate`),

saveDocumentation: (projectId, documentation) =>
  api.patch(`/projects/${projectId}/documentation`, { documentation }),

};

export const resumeApi = {
  analyze: (data) => api.post("/resume/analyze", data),
};

export default api;

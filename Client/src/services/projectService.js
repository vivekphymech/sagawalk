
const getProjectKey = (projectId) => `ai_app_builder_project_${projectId}`;

const getProject = (projectId) => {
  const projectKey = getProjectKey(projectId);
  const project = localStorage.getItem(projectKey);
  return project ? JSON.parse(project) : [];
};

const saveProject = (projectId, project) => {
  const projectKey = getProjectKey(projectId);
  localStorage.setItem(projectKey, JSON.stringify(project));
};

const addComponent = (projectId, component) => {
  const project = getProject(projectId);
  if (!project.find(c => c.id === component.id)) {
    project.push(component);
    saveProject(projectId, project);
  }
};

const removeComponent = (projectId, componentId) => {
  let project = getProject(projectId);
  project = project.filter(c => c.id !== componentId);
  saveProject(projectId, project);
};

const clearProject = (projectId) => {
  const projectKey = getProjectKey(projectId);
  localStorage.removeItem(projectKey);
};

const migrateProject = (oldProjectId, newProjectId) => {
  const project = getProject(oldProjectId);
  if (project.length > 0) {
    saveProject(newProjectId, project);
    clearProject(oldProjectId);
  }
};

export const projectService = {
  getProject,
  addComponent,
  removeComponent,
  clearProject,
  migrateProject,
};

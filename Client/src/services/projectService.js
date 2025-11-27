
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
  const componentWithId = { ...component, id: component.id || crypto.randomUUID() };
  
  // Check for duplicates based on content if id was auto-generated, or id if provided
  const isDuplicate = project.some(c => 
    (component.id && c.id === component.id) || 
    (!component.id && c.name === component.name && c.type === component.type)
  );

  if (!isDuplicate) {
    project.push(componentWithId);
    saveProject(projectId, project);
  }
  return project;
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

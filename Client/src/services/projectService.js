
const PROJECT_KEY = 'ai_app_builder_project';

const getProject = () => {
  const project = localStorage.getItem(PROJECT_KEY);
  return project ? JSON.parse(project) : [];
};

const saveProject = (project) => {
  localStorage.setItem(PROJECT_KEY, JSON.stringify(project));
};

const addComponent = (component) => {
  const project = getProject();
  if (!project.find(c => c.id === component.id)) {
    project.push(component);
    saveProject(project);
  }
};

const removeComponent = (componentId) => {
  let project = getProject();
  project = project.filter(c => c.id !== componentId);
  saveProject(project);
};

const clearProject = () => {
  localStorage.removeItem(PROJECT_KEY);
};

export const projectService = {
  getProject,
  addComponent,
  removeComponent,
  clearProject,
};

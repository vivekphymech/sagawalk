/**
 * Project Service - Manages component cart for projects
 * 
 * Uses localStorage with project/conversation IDs.
 * Temp IDs (temp_xxx) are used before a Firestore conversation exists.
 * Once user sends first message, components migrate to the real conversation ID.
 */

const getProjectKey = (projectId) => `ai_app_builder_project_${projectId}`;

// Allowed component types
const ALLOWED_TYPES = ['button', 'card', 'tabbar', 'auth', 'navigation', 'form', 'list'];

// Basic validation - simple and synchronous
const validateComponent = (component) => {
  if (!component.type || !ALLOWED_TYPES.includes(component.type)) {
    console.warn('[ProjectService] Invalid component type:', component.type);
    return false;
  }
  if (!component.name || typeof component.name !== 'string') {
    console.warn('[ProjectService] Invalid component name');
    return false;
  }
  return true;
};

const getProject = (projectId) => {
  console.log(`[ProjectService] 🔍 getProject called with projectId: "${projectId}"`);
  if (!projectId) {
    console.log(`[ProjectService] ⚠️ No projectId provided, returning empty array`);
    return [];
  }

  const projectKey = getProjectKey(projectId);
  console.log(`[ProjectService] 🔑 Looking for key: "${projectKey}"`);

  try {
    const project = localStorage.getItem(projectKey);
    const parsed = project ? JSON.parse(project) : [];
    console.log(`[ProjectService] 📦 Found ${parsed.length} components for "${projectId}"`);
    if (parsed.length > 0) {
      console.log(`[ProjectService] 📋 Components:`, parsed.map(c => ({ name: c.name, type: c.type, hasCode: !!c.code })));
    }
    return parsed;
  } catch (error) {
    console.error('[ProjectService] Failed to parse project:', error);
    return [];
  }
};

const saveProject = (projectId, project) => {
  if (!projectId) return;

  const projectKey = getProjectKey(projectId);
  localStorage.setItem(projectKey, JSON.stringify(project));
};

const addComponent = (projectId, component) => {
  console.log(`[ProjectService] ➕ addComponent called:`);
  console.log(`[ProjectService]   - projectId: "${projectId}"`);
  console.log(`[ProjectService]   - component name: "${component.name}"`);
  console.log(`[ProjectService]   - component type: "${component.type}"`);
  console.log(`[ProjectService]   - has code: ${!!component.code}`);

  if (!projectId) {
    console.error('[ProjectService] ❌ No project ID provided');
    return [];
  }

  // Basic validation
  if (!validateComponent(component)) {
    console.error('[ProjectService] ❌ Component validation failed for:', component);
    return getProject(projectId);
  }

  const project = getProject(projectId);
  console.log(`[ProjectService]   - existing components count: ${project.length}`);
  console.log(`[ProjectService]   - existing components:`, project.map(c => `${c.name} (${c.type})`));

  const componentWithId = {
    ...component,
    id: component.id || crypto.randomUUID(),
    addedAt: Date.now()
  };

  // Check for duplicates
  const isDuplicate = project.some(c =>
    (component.id && c.id === component.id) ||
    (!component.id && c.name === component.name && c.type === component.type)
  );

  if (!isDuplicate) {
    project.push(componentWithId);
    saveProject(projectId, project);
    console.log(`[ProjectService] ✅ Component added: "${componentWithId.name}" (total: ${project.length})`);

    // Verify it was saved correctly
    const verifyProject = getProject(projectId);
    console.log(`[ProjectService] 🔍 Verification - saved components: ${verifyProject.length}`);
    console.log(`[ProjectService] 🔍 Verification - names:`, verifyProject.map(c => c.name));
  } else {
    console.log(`[ProjectService] ⚠️ Duplicate component skipped: "${component.name}"`);
  }

  return project;
};

const removeComponent = (projectId, componentId) => {
  let project = getProject(projectId);
  project = project.filter(c => c.id !== componentId);
  saveProject(projectId, project);
  return project;
};

const clearProject = (projectId) => {
  if (!projectId) return;
  const projectKey = getProjectKey(projectId);
  localStorage.removeItem(projectKey);
};

const migrateProject = (oldProjectId, newProjectId) => {
  if (!oldProjectId || !newProjectId) return;

  const project = getProject(oldProjectId);
  if (project.length > 0) {
    saveProject(newProjectId, project);
    clearProject(oldProjectId);
    console.log('[ProjectService] Migrated', project.length, 'components from', oldProjectId, 'to', newProjectId);
  }
};

export const projectService = {
  getProject,
  addComponent,
  removeComponent,
  clearProject,
  migrateProject,
};

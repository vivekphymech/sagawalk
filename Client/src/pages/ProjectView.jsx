import React, { useEffect, useState } from 'react';
import { projectService } from '../services/projectService';

const ProjectView = () => {
  const [project, setProject] = useState([]);

  useEffect(() => {
    setProject(projectService.getProject());
  }, []);

  const handleRemoveComponent = (componentId) => {
    projectService.removeComponent(componentId);
    setProject(projectService.getProject());
  };

  const handleClearProject = () => {
    projectService.clearProject();
    setProject([]);
  };

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold mb-6">My Project</h1>
      {project.length === 0 ? (
        <p>Your project is empty. Add components from the catalog.</p>
      ) : (
        <div>
          <button
            onClick={handleClearProject}
            className="mb-4 bg-red-500 text-white py-2 px-4 rounded-md hover:bg-red-600 transition-colors"
          >
            Clear Project
          </button>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {project.map(component => (
              <div key={component.id} className="border rounded-lg p-4 shadow-md">
                <h3 className="font-bold text-lg">{component.name}</h3>
                <p className="text-sm text-gray-600">{component.category}</p>
                <button
                  onClick={() => handleRemoveComponent(component.id)}
                  className="mt-4 w-full bg-red-500 text-white py-2 rounded-md hover:bg-red-600 transition-colors"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ProjectView;

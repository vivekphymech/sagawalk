import React, { useEffect, useState } from 'react';
import { componentService } from '../services/componentService';
import { projectService } from '../services/projectService';

const ComponentCard = ({ component }) => {
  const handleAddComponent = () => {
    projectService.addComponent(component);
    alert(`${component.name} added to project!`);
  };

  return (
    <div className="border rounded-lg p-4 shadow-md hover:shadow-lg transition-shadow">
      <div className="h-32 bg-gray-200 rounded-md mb-4 flex items-center justify-center">
        <span className="text-gray-500">Thumbnail</span>
      </div>
      <h3 className="font-bold text-lg">{component.name}</h3>
      <p className="text-sm text-gray-600">{component.category}</p>
      <div className="mt-2 flex flex-wrap gap-1">
        {component.patterns?.map(tag => (
          <span key={tag} className="bg-gray-200 text-gray-800 text-xs font-medium mr-2 px-2.5 py-0.5 rounded-full">
            {tag}
          </span>
        ))}
      </div>
      <button
        onClick={handleAddComponent}
        className="mt-4 w-full bg-blue-500 text-white py-2 rounded-md hover:bg-blue-600 transition-colors"
      >
        Add to Project
      </button>
    </div>
  );
};

const Catalog = () => {
  const [components, setComponents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchComponents = async () => {
      try {
        setLoading(true);
        const data = await componentService.getComponents();
        setComponents(data);
        setError(null);
      } catch (err) {
        setError('Failed to load components. Please try again later.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchComponents();
  }, []);

  if (loading) {
    return <div className="text-center p-8">Loading Components...</div>;
  }

  if (error) {
    return <div className="text-center p-8 text-red-500">{error}</div>;
  }

  return (
    <div className="container mx-auto p-4">
      
      <h1 className="text-3xl font-bold mb-6">Component Catalog</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {components.map(component => (
          <ComponentCard key={component.id} component={component} />
        ))}
      </div>
    </div>
  );
};

export default Catalog;

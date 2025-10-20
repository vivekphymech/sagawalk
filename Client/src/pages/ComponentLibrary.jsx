import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { componentService } from '../services/componentService';
import { projectService } from '../services/projectService';

export default function ComponentLibrary() {
  const { projectId } = useParams();
  const [components, setComponents] = useState([]);

  useEffect(() => {
    const fetchComponents = async () => {
      try {
        const data = await componentService.getComponents();
        setComponents(data);
      } catch (error) {
        console.error('Error fetching components:', error);
      }
    };

    fetchComponents();
  }, []);

  const handleAddToCart = (component) => {
    projectService.addComponent(projectId, component);
  };

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Component Library</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {components.map((component) => (
          <div key={component.id} className="border p-4 rounded-lg">
            <h2 className="text-xl font-semibold">{component.name}</h2>
            <p>{component.description}</p>
            <button
              onClick={() => handleAddToCart(component)}
              className="mt-4 bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
            >
              Add to Cart
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
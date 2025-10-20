import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { projectService } from '../services/projectService';

export default function Cart() {
  const { projectId } = useParams();
  const [cart, setCart] = useState([]);

  useEffect(() => {
    const project = projectService.getProject(projectId);
    setCart(project);
  }, [projectId]);

  const handleRemoveFromCart = (componentId) => {
    projectService.removeComponent(projectId, componentId);
    const project = projectService.getProject(projectId);
    setCart(project);
  };

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Cart</h1>
      {cart.length === 0 ? (
        <p>Your cart is empty.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {cart.map((component) => (
            <div key={component.id} className="border p-4 rounded-lg">
              <h2 className="text-xl font-semibold">{component.name}</h2>
              <p>{component.description}</p>
              <button
                onClick={() => handleRemoveFromCart(component.id)}
                className="mt-4 bg-red-500 hover:bg-red-700 text-white font-bold py-2 px-4 rounded"
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
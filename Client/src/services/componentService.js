import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

const getComponents = async () => {
  try {
    const response = await axios.get(`${API_URL}/components`);
    return response.data;
  } catch (error) {
    console.error('Error fetching components:', error);
    throw error;
  }
};

export const componentService = {
  getComponents,
};

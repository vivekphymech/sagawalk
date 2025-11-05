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

const getComponentsV2 = async () => {
  try {
    const response = await axios.get(`${API_URL}/components/v2`);
    return response.data;
  } catch (error) {
    console.error('Error fetching components:', error);
    throw error;
  }
};

const getComponentsV3 = async () => {
  try {
    const response = await axios.get(`${API_URL}/components/v3`);
    return response.data;
  } catch (error) {
    console.error('Error fetching components:', error);
    throw error;
  }
};

export const componentService = {
  getComponents,
  getComponentsV2,
  getComponentsV3,
};

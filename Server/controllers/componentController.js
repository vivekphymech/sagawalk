const admin = require('firebase-admin');
const fs = require('fs').promises;
const path = require('path');

const getComponents = async (req, res) => {
  try {
    const db = admin.firestore();
    const componentsCollection = db.collection('components');
    const snapshot = await componentsCollection.get();

    if (snapshot.empty) {
      return res.status(404).json({ message: 'No components found' });
    }

    const components = [];
    snapshot.forEach(doc => {
      components.push(doc.data());
    });

    res.status(200).json(components);
  } catch (error) {
    console.error('Error fetching components from Firestore:', error);
    res.status(500).json({ message: 'Internal Server Error' });
  }
};

const getComponentsV2 = async (req, res) => {
  try {
    const componentsPath = path.join(__dirname, '..', 'data', 'componentsV2.json');
    const componentsJson = await fs.readFile(componentsPath, 'utf8');
    const components = JSON.parse(componentsJson);
    res.status(200).json(components);
  } catch (error) {
    console.error('Error fetching components from JSON file:', error);
    res.status(500).json({ message: 'Internal Server Error' });
  }
};

const getComponentsV3 = async (req, res) => {
  try {
    const componentsPath = path.join(__dirname, '..', 'data', 'componentsV3.json');
    const componentsJson = await fs.readFile(componentsPath, 'utf8');
    const components = JSON.parse(componentsJson);
    res.status(200).json(components);
  } catch (error) {
    console.error('Error fetching components from JSON file:', error);
    res.status(500).json({ message: 'Internal Server Error' });
  }
};

module.exports = { getComponents, getComponentsV2, getComponentsV3 };

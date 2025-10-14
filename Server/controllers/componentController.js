const admin = require('firebase-admin');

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

module.exports = { getComponents };


const admin = require('firebase-admin');
const fs = require('fs').promises;
const path = require('path');

// IMPORTANT: Path to your service account key
const serviceAccount = require('../config/firebase-service-key.json');

// Initialize Firebase Admin SDK
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

async function seedComponents() {
  try {
    // Read the components.json file
    const componentsPath = path.join(__dirname, '..', 'data', 'components.json');
    const componentsJson = await fs.readFile(componentsPath, 'utf8');
    const components = JSON.parse(componentsJson);

    const collectionRef = db.collection('components');
    const batch = db.batch();

    // Clear existing documents in the collection to avoid duplicates
    const snapshot = await collectionRef.get();
    snapshot.docs.forEach(doc => {
      batch.delete(doc.ref);
    });
    await batch.commit();
    console.log('Cleared existing components collection.');

    // Create a new batch for seeding
    const seedBatch = db.batch();
    components.forEach(component => {
      const docRef = collectionRef.doc(component.id); // Use component id as document id
      seedBatch.set(docRef, component);
    });

    await seedBatch.commit();
    console.log(`Successfully seeded ${components.length} components.`);

  } catch (error) {
    console.error('Error seeding Firestore:', error);
  }
}

seedComponents().then(() => {
  console.log('Seeding process finished.');
  process.exit(0);
}).catch(() => {
    process.exit(1);
});

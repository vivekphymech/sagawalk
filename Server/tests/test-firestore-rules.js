const admin = require('firebase-admin');
const { initializeApp } = require('firebase/app');
const { getFirestore, doc, getDoc, setDoc, updateDoc, deleteDoc } = require('firebase/firestore');
const { getAuth, signInWithCustomToken, signOut } = require('firebase/auth');

// Initialize Admin SDK
const serviceAccount = require('../config/firebase-service-key.json');
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const adminDb = admin.firestore();

// Initialize Client SDK
const firebaseConfig = {
  apiKey: process.env.FIREBASE_API_KEY || '',
  authDomain: process.env.FIREBASE_AUTH_DOMAIN || 'sagawalk-40918.firebaseapp.com',
  projectId: process.env.FIREBASE_PROJECT_ID || 'sagawalk-40918'
};
const clientApp = initializeApp(firebaseConfig);
const clientDb = getFirestore(clientApp);
const clientAuth = getAuth(clientApp);

async function cleanUp() {
  console.log("Cleaning up test documents...");
  const collections = [
    'users/test_user_1/integrations',
    'users/test_user_1/convexProjects',
    'users/test_user_2/integrations',
    'users/test_user_2/convexProjects',
  ];
  for (const col of collections) {
    try {
      const snap = await adminDb.collection(col).get();
      for (const doc of snap.docs) {
        await doc.ref.delete();
      }
    } catch (e) {
      // Ignore if collection doesn't exist
    }
  }
  
  try {
    const msgSnap1 = await adminDb.collection('conversations/test_conv_1/messages').get();
    for (const doc of msgSnap1.docs) {
      await doc.ref.delete();
    }
  } catch (e) {}
  
  await adminDb.doc('users/test_user_1').delete().catch(() => {});
  await adminDb.doc('users/test_user_2').delete().catch(() => {});
  await adminDb.doc('conversations/test_conv_1').delete().catch(() => {});
  await adminDb.doc('conversations/test_conv_2').delete().catch(() => {});
  await adminDb.doc('appRecreationCache/test_conv_1').delete().catch(() => {});
  await adminDb.doc('components/test_comp_1').delete().catch(() => {});
  await adminDb.doc('payment_orders/test_order_1').delete().catch(() => {});
  await adminDb.doc('payment_history/test_hist_1').delete().catch(() => {});
  console.log("Clean up done.");
}

async function runTests() {
  let passed = 0;
  let failed = 0;
  
  function assert(condition, message) {
    if (condition) {
      console.log(`✅ PASS: ${message}`);
      passed++;
    } else {
      console.error(`❌ FAIL: ${message}`);
      failed++;
    }
  }

  async function expectPermissionDenied(promise, message) {
    try {
      await promise;
      assert(false, `${message} (Expected Permission Denied, but it SUCCEEDED)`);
    } catch (err) {
      if (err.code === 'permission-denied' || err.message.includes('permission-denied') || err.message.includes('PERMISSION_DENIED')) {
        assert(true, `${message} (Permission Denied as expected)`);
      } else {
        assert(false, `${message} (Expected Permission Denied, but got error: ${err.message})`);
      }
    }
  }

  async function expectSuccess(promise, message) {
    try {
      await promise;
      assert(true, `${message} (Succeeded as expected)`);
    } catch (err) {
      assert(false, `${message} (Expected success, but failed with: ${err.message})`);
    }
  }

  try {
    await cleanUp();

    // Set up initial state with Admin SDK (bypasses rules)
    await adminDb.doc('users/test_user_1').set({
      id: 'test_user_1',
      email: 'user1@test.com',
      name: 'User One',
      displayName: 'User One',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });

    await adminDb.doc('conversations/test_conv_1').set({
      userId: 'test_user_1',
      title: 'Test Conv 1',
      messageCount: 0,
      hasGeneratedApp: false
    });

    // Generate Custom Tokens
    console.log("Generating custom tokens...");
    const token1 = await admin.auth().createCustomToken('test_user_1');
    const token2 = await admin.auth().createCustomToken('test_user_2');

    // 1. Test Unauthenticated Access
    console.log("\n--- Testing Unauthenticated Access ---");
    await signOut(clientAuth);
    await expectPermissionDenied(
      getDoc(doc(clientDb, 'conversations', 'test_conv_1')),
      "Unauthenticated read to conversation"
    );
    await expectPermissionDenied(
      setDoc(doc(clientDb, 'conversations', 'test_conv_2'), {
        userId: 'test_user_1',
        title: 'Unauthenticated Conv',
        messageCount: 0,
        hasGeneratedApp: false
      }),
      "Unauthenticated create to conversations"
    );

    // 2. Test Authenticated Owner (User 1) Access
    console.log("\n--- Testing Authenticated Owner (User 1) ---");
    await signInWithCustomToken(clientAuth, token1);
    
    await expectSuccess(
      getDoc(doc(clientDb, 'conversations', 'test_conv_1')),
      "Owner read conversation"
    );

    await expectSuccess(
      updateDoc(doc(clientDb, 'conversations', 'test_conv_1'), {
        title: 'New Title by Owner'
      }),
      "Owner update conversation allowed fields"
    );

    // 3. Test Authenticated Non-Owner (User 2) Access
    console.log("\n--- Testing Authenticated Non-Owner (User 2) ---");
    await signInWithCustomToken(clientAuth, token2);

    await expectPermissionDenied(
      getDoc(doc(clientDb, 'conversations', 'test_conv_1')),
      "Non-owner read conversation"
    );

    await expectPermissionDenied(
      updateDoc(doc(clientDb, 'conversations', 'test_conv_1'), {
        title: 'Stolen Title'
      }),
      "Non-owner update conversation"
    );

    await expectPermissionDenied(
      deleteDoc(doc(clientDb, 'conversations', 'test_conv_1')),
      "Non-owner delete conversation"
    );

    // 4. Test User 1 attempting to transfer userId (Conversation theft)
    console.log("\n--- Testing Field Modification Safeguards ---");
    await signInWithCustomToken(clientAuth, token1);
    
    await expectPermissionDenied(
      updateDoc(doc(clientDb, 'conversations', 'test_conv_1'), {
        userId: 'test_user_2'
      }),
      "Owner attempts to reassign conversation userId (conv theft)"
    );

    // 5. Test User 1 modifying subscription or usage client-side
    await expectPermissionDenied(
      setDoc(doc(clientDb, 'users', 'test_user_1'), {
        id: 'test_user_1',
        email: 'user1@test.com',
        subscription: 'premium'
      }),
      "Owner attempts to write client-restricted 'subscription' field on create"
    );

    await expectPermissionDenied(
      updateDoc(doc(clientDb, 'users', 'test_user_1'), {
        subscription: 'premium'
      }),
      "Owner attempts to write client-restricted 'subscription' field on update"
    );

    await expectSuccess(
      updateDoc(doc(clientDb, 'users', 'test_user_1'), {
        displayName: 'User One Custom Name'
      }),
      "Owner updates allowed profile fields (displayName)"
    );

    // 6. Message subcollection authorization
    console.log("\n--- Testing Message Subcollection ---");
    await signInWithCustomToken(clientAuth, token2);
    await expectPermissionDenied(
      setDoc(doc(clientDb, 'conversations/test_conv_1/messages', 'msg_1'), {
        role: 'user',
        content: 'hello'
      }),
      "Non-owner write message to conversation"
    );

    await signInWithCustomToken(clientAuth, token1);
    await expectSuccess(
      setDoc(doc(clientDb, 'conversations/test_conv_1/messages', 'msg_1'), {
        role: 'user',
        content: 'hello'
      }),
      "Owner write valid message to conversation"
    );

    await expectPermissionDenied(
      setDoc(doc(clientDb, 'conversations/test_conv_1/messages', 'msg_2'), {
        role: 'admin',
        content: 'hello'
      }),
      "Owner write invalid message (invalid role)"
    );

    await expectPermissionDenied(
      updateDoc(doc(clientDb, 'conversations/test_conv_1/messages', 'msg_1'), {
        role: 'assistant'
      }),
      "Owner updates immutable message field (role)"
    );

    // 7. Test client write-blocking for other collections
    console.log("\n--- Testing Server-Only Collections ---");
    await expectPermissionDenied(
      setDoc(doc(clientDb, 'appRecreationCache', 'test_conv_1'), {
        data: 'cache'
      }),
      "Client write to appRecreationCache"
    );

    await expectPermissionDenied(
      setDoc(doc(clientDb, 'components', 'test_comp_1'), {
        name: 'New Component'
      }),
      "Client write to components"
    );

    await expectPermissionDenied(
      setDoc(doc(clientDb, 'payment_orders', 'test_order_1'), {
        userId: 'test_user_1',
        amount: 100
      }),
      "Client write to payment_orders"
    );

    await expectPermissionDenied(
      setDoc(doc(clientDb, 'payment_history', 'test_hist_1'), {
        userId: 'test_user_1',
        status: 'success'
      }),
      "Client write to payment_history"
    );

  } catch (err) {
    console.error("Test execution error:", err);
  } finally {
    await cleanUp();
    console.log(`\n=== Test Summary ===`);
    console.log(`Passed: ${passed}`);
    console.log(`Failed: ${failed}`);
    process.exit(failed > 0 ? 1 : 0);
  }
}

runTests();

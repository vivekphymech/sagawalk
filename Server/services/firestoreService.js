const admin = require('firebase-admin');

// Get Firestore instance
const getDB = () => admin.firestore();

// ================================
// USER OPERATIONS (Server-side)
// ================================

const userService = {
  // Create or update user from authentication
  async createOrUpdateUserFromAuth(userRecord) {
    const db = getDB();
    try {
      const userRef = db.collection('users').doc(userRecord.uid);
      const userDoc = await userRef.get();
      
      if (userDoc.exists) {
        // Update existing user
        await userRef.update({
          email: userRecord.email,
          name: userRecord.displayName || userRecord.email,
          profilePicture: userRecord.photoURL || null,
          lastLoginAt: admin.firestore.FieldValue.serverTimestamp(),
          updatedAt: admin.firestore.FieldValue.serverTimestamp()
        });
        console.log('User updated successfully from auth');
      } else {
        // Create new user
        await userRef.set({
          id: userRecord.uid,
          email: userRecord.email,
          name: userRecord.displayName || userRecord.email,
          profilePicture: userRecord.photoURL || null,
          createdAt: admin.firestore.FieldValue.serverTimestamp(),
          lastLoginAt: admin.firestore.FieldValue.serverTimestamp(),
          preferences: {
            theme: 'dark',
            autoSave: true
          },
          totalConversations: 0,
          updatedAt: admin.firestore.FieldValue.serverTimestamp()
        });
        console.log('New user created from auth');
      }
    } catch (error) {
      console.error('Error creating/updating user from auth:', error);
      throw error;
    }
  },

  // Get user profile
  async getUserProfile(userId) {
    const db = getDB();
    try {
      const userDoc = await db.collection('users').doc(userId).get();
      
      if (userDoc.exists) {
        return { id: userDoc.id, ...userDoc.data() };
      } else {
        return null;
      }
    } catch (error) {
      console.error('Error getting user profile:', error);
      throw error;
    }
  }
};

// ================================
// CONVERSATION OPERATIONS (Server-side)
// ================================

const conversationService = {
  // Create new conversation
  async createConversation(userId, firstPrompt) {
    const db = getDB();
    try {
      const conversationRef = await db.collection('conversations').add({
        userId,
        title: this.generateTitle(firstPrompt),
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        messageCount: 0,
        hasGeneratedApp: false
      });

      console.log('New conversation created:', conversationRef.id);
      
      // Update user's conversation count
      const userRef = db.collection('users').doc(userId);
      const userDoc = await userRef.get();
      if (userDoc.exists) {
        await userRef.update({
          totalConversations: admin.firestore.FieldValue.increment(1),
          updatedAt: admin.firestore.FieldValue.serverTimestamp()
        });
      }

      return conversationRef.id;
    } catch (error) {
      console.error('Error creating conversation:', error);
      throw error;
    }
  },

  // Get conversation messages for app recreation
  async getConversationForRecreation(conversationId) {
    const db = getDB();
    try {
      // Get conversation details
      const conversationDoc = await db.collection('conversations').doc(conversationId).get();
      
      if (!conversationDoc.exists) {
        throw new Error('Conversation not found');
      }

      // Get all AI responses in chronological order
      const messagesSnapshot = await db.collection('conversations')
        .doc(conversationId)
        .collection('messages')
        .where('role', '==', 'assistant')
        .orderBy('timestamp', 'asc')
        .get();

      const aiResponses = [];
      messagesSnapshot.forEach((doc) => {
        const data = doc.data();
        aiResponses.push({
          id: doc.id,
          content: data.content, // Raw AI response with XML
          timestamp: data.timestamp,
          metadata: data.metadata
        });
      });

      return {
        conversation: { id: conversationDoc.id, ...conversationDoc.data() },
        aiResponses
      };
    } catch (error) {
      console.error('Error getting conversation for recreation:', error);
      throw error;
    }
  },

  // Mark conversation as having generated app
  async markConversationAsGenerated(conversationId) {
    const db = getDB();
    try {
      await db.collection('conversations').doc(conversationId).update({
        hasGeneratedApp: true,
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      });
      console.log('Conversation marked as having generated app');
    } catch (error) {
      console.error('Error marking conversation as generated:', error);
      throw error;
    }
  },

  // Generate title from prompt
  generateTitle(prompt) {
    if (prompt.length <= 50) return prompt;
    
    const words = prompt.split(' ').slice(0, 8).join(' ');
    return words + (prompt.length > words.length ? '...' : '');
  }
};

// ================================
// MESSAGE OPERATIONS (Server-side)
// ================================

const messageService = {
  // Add message to conversation
  async addMessage(conversationId, messageData) {
    const db = getDB();
    try {
      const messageRef = await db.collection('conversations')
        .doc(conversationId)
        .collection('messages')
        .add({
          conversationId,
          ...messageData,
          timestamp: admin.firestore.FieldValue.serverTimestamp()
        });

      // Update conversation metadata
      await db.collection('conversations').doc(conversationId).update({
        messageCount: admin.firestore.FieldValue.increment(1),
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      });

      console.log('Message added:', messageRef.id);
      return messageRef.id;
    } catch (error) {
      console.error('Error adding message:', error);
      throw error;
    }
  },

  // Update message with completion status
  async updateMessageWithAppGeneration(conversationId, messageId, generationData) {
    const db = getDB();
    try {
      await db.collection('conversations')
        .doc(conversationId)
        .collection('messages')
        .doc(messageId)
        .update({
          appGenerated: generationData
        });
      
      console.log('Message updated with app generation data');
    } catch (error) {
      console.error('Error updating message:', error);
      throw error;
    }
  }
};

// ================================
// APP RECREATION OPERATIONS
// ================================

const appRecreationService = {
  // Process conversation for app recreation
  async recreateAppFromConversation(conversationId, userId) {
    try {
      // Verify user owns the conversation
      const { conversation, aiResponses } = await conversationService.getConversationForRecreation(conversationId);
      
      if (conversation.userId !== userId) {
        throw new Error('User does not own this conversation');
      }

      console.log(`[RECREATE-${conversationId}] Starting app recreation for user ${userId}`);
      console.log(`[RECREATE-${conversationId}] Found ${aiResponses.length} AI responses to process`);

      // Return the AI responses for processing by E2B parser
      return {
        conversationId,
        userId,
        conversationTitle: conversation.title,
        aiResponses: aiResponses.map(response => response.content), // Just the raw content
        totalResponses: aiResponses.length
      };

    } catch (error) {
      console.error(`[RECREATE-${conversationId}] Error in app recreation:`, error);
      throw error;
    }
  },

  // Store recreation result
  async storeRecreationResult(conversationId, result) {
    const db = getDB();
    try {
      await db.collection('appRecreationCache').doc(conversationId).set({
        conversationId,
        userId: result.userId,
        currentSandbox: {
          expoUrl: result.expoUrl,
          createdAt: admin.firestore.FieldValue.serverTimestamp(),
          expiresAt: new Date(Date.now() + 30 * 60 * 1000), // 30 minutes from now
          isActive: true,
          requestId: result.requestId
        },
        recreation: {
          lastRecreatedAt: admin.firestore.FieldValue.serverTimestamp(),
          recreationCount: admin.firestore.FieldValue.increment(1),
          totalMessages: result.totalResponses,
          buildTime: result.buildTime,
          status: 'ready'
        },
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      }, { merge: true });

      console.log(`[RECREATE-${conversationId}] Recreation result stored in cache`);
    } catch (error) {
      console.error(`[RECREATE-${conversationId}] Error storing recreation result:`, error);
      throw error;
    }
  },

  // Get cached recreation
  async getCachedRecreation(conversationId) {
    const db = getDB();
    try {
      const cacheDoc = await db.collection('appRecreationCache').doc(conversationId).get();
      
      if (!cacheDoc.exists) {
        return null;
      }

      const data = cacheDoc.data();
      const now = new Date();
      
      // Check if cache is still valid
      if (data.currentSandbox && data.currentSandbox.expiresAt.toDate() > now) {
        return data;
      } else {
        // Cache expired, remove it
        await cacheDoc.ref.delete();
        return null;
      }
    } catch (error) {
      console.error('Error getting cached recreation:', error);
      return null;
    }
  }
};

// ================================
// UTILITY FUNCTIONS
// ================================

const firestoreUtils = {
  // Verify conversation ownership
  async verifyConversationOwnership(conversationId, userId) {
    const db = getDB();
    try {
      const conversationDoc = await db.collection('conversations').doc(conversationId).get();
      return conversationDoc.exists && conversationDoc.data().userId === userId;
    } catch (error) {
      console.error('Error verifying conversation ownership:', error);
      return false;
    }
  },

  // Clean up expired recreation cache
  async cleanupExpiredCache() {
    const db = getDB();
    try {
      const now = new Date();
      const expiredQuery = await db.collection('appRecreationCache')
        .where('currentSandbox.expiresAt', '<', now)
        .get();

      const batch = db.batch();
      expiredQuery.forEach((doc) => {
        batch.delete(doc.ref);
      });

      await batch.commit();
      console.log(`Cleaned up ${expiredQuery.size} expired cache entries`);
    } catch (error) {
      console.error('Error cleaning up expired cache:', error);
    }
  }
};

module.exports = {
  userService,
  conversationService,
  messageService,
  appRecreationService,
  firestoreUtils
};

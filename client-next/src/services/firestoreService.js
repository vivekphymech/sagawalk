import { 
  collection, 
  doc, 
  addDoc, 
  getDoc, 
  getDocs, 
  setDoc, 
  updateDoc, 
  deleteDoc,
  query, 
  where, 
  orderBy, 
  limit,
  onSnapshot,
  serverTimestamp,
  writeBatch
} from 'firebase/firestore';
import { db } from '../firebase/firebaseconfig';

// ================================
// USER OPERATIONS
// ================================

export const userService = {
  // Create or update user profile
  async createOrUpdateUser(userId, userData) {
    try {
      const userRef = doc(db, 'users', userId);
      const userDoc = await getDoc(userRef);

      // Explicit allowlist — prevents mass-assignment of sensitive fields
      const ALLOWED_USER_FIELDS = ['email', 'name', 'displayName', 'profilePicture', 'photoURL'];
      const safeData = {};
      for (const key of ALLOWED_USER_FIELDS) {
        if (key in userData) safeData[key] = userData[key];
      }

      if (userDoc.exists()) {
        // Update existing user — only safe fields
        await updateDoc(userRef, {
          ...safeData,
          lastLoginAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        });
        console.log('User updated successfully');
      } else {
        // Create new user — only safe fields
        await setDoc(userRef, {
          id: userId,
          ...safeData,
          createdAt: serverTimestamp(),
          lastLoginAt: serverTimestamp(),
          preferences: {
            theme: 'dark',
            autoSave: true
          },
          totalConversations: 0,
          updatedAt: serverTimestamp()
        });
        console.log('New user created successfully');
      }
    } catch (error) {
      console.error('Error creating/updating user:', error);
      throw error;
    }
  },

  // Get user profile
  async getUserProfile(userId) {
    try {
      const userRef = doc(db, 'users', userId);
      const userDoc = await getDoc(userRef);
      
      if (userDoc.exists()) {
        return { id: userDoc.id, ...userDoc.data() };
      } else {
        console.log('No user profile found');
        return null;
      }
    } catch (error) {
      console.error('Error getting user profile:', error);
      throw error;
    }
  },

  // Update user preferences
  async updatePreferences(userId, preferences) {
    try {
      const userRef = doc(db, 'users', userId);
      await updateDoc(userRef, {
        preferences,
        updatedAt: serverTimestamp()
      });
      console.log('User preferences updated');
    } catch (error) {
      console.error('Error updating preferences:', error);
      throw error;
    }
  }
};

// ================================
// CONVERSATION OPERATIONS
// ================================

export const conversationService = {
  // Create new conversation
  async createConversation(userId, firstPrompt) {
    try {
      const conversationRef = await addDoc(collection(db, 'conversations'), {
        userId,
        title: this.generateTitle(firstPrompt),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        messageCount: 0,
        hasGeneratedApp: false
      });

      console.log('New conversation created:', conversationRef.id);
      
      // Update user's conversation count
      const userRef = doc(db, 'users', userId);
      const userDoc = await getDoc(userRef);
      if (userDoc.exists()) {
        await updateDoc(userRef, {
          totalConversations: (userDoc.data().totalConversations || 0) + 1,
          updatedAt: serverTimestamp()
        });
      }

      return conversationRef.id;
    } catch (error) {
      console.error('Error creating conversation:', error);
      throw error;
    }
  },

  // Get user's conversations (simplified to avoid composite index)
  async getUserConversations(userId, limitCount = 20) {
    try {
      const q = query(
        collection(db, 'conversations'),
        where('userId', '==', userId)
      );
      
      const querySnapshot = await getDocs(q);
      const allConversations = [];
      
      querySnapshot.forEach((doc) => {
        allConversations.push({ id: doc.id, ...doc.data() });
      });
      
      // Sort and limit client-side to avoid composite index requirement
      const sortedConversations = allConversations
        .sort((a, b) => {
          const aTime = a.updatedAt?.toDate?.() || a.updatedAt || new Date(0);
          const bTime = b.updatedAt?.toDate?.() || b.updatedAt || new Date(0);
          return bTime - aTime;
        })
        .slice(0, limitCount);
      
      return sortedConversations;
    } catch (error) {
      console.error('Error getting conversations:', error);
      throw error;
    }
  },

  // Get single conversation
  async getConversation(conversationId) {
    try {
      const conversationRef = doc(db, 'conversations', conversationId);
      const conversationDoc = await getDoc(conversationRef);
      
      if (conversationDoc.exists()) {
        return { id: conversationDoc.id, ...conversationDoc.data() };
      } else {
        return null;
      }
    } catch (error) {
      console.error('Error getting conversation:', error);
      throw error;
    }
  },

  // Update conversation (mark as having generated app)
  async updateConversation(conversationId, updates) {
    try {
      const conversationRef = doc(db, 'conversations', conversationId);

      // Explicit allowlist — prevents overwriting userId or other critical fields
      const ALLOWED_CONVERSATION_UPDATES = ['hasGeneratedApp', 'title', 'messageCount'];
      const safeUpdates = {};
      for (const key of ALLOWED_CONVERSATION_UPDATES) {
        if (key in updates) safeUpdates[key] = updates[key];
      }

      await updateDoc(conversationRef, {
        ...safeUpdates,
        updatedAt: serverTimestamp()
      });
      console.log('Conversation updated');
    } catch (error) {
      console.error('Error updating conversation:', error);
      throw error;
    }
  },

  // Delete conversation and all its messages
  async deleteConversation(conversationId) {
    try {
      const batch = writeBatch(db);
      
      // Delete all messages first
      const messagesQuery = query(
        collection(db, 'conversations', conversationId, 'messages')
      );
      const messagesSnapshot = await getDocs(messagesQuery);
      
      messagesSnapshot.forEach((messageDoc) => {
        batch.delete(messageDoc.ref);
      });
      
      // Delete conversation
      const conversationRef = doc(db, 'conversations', conversationId);
      batch.delete(conversationRef);
      
      await batch.commit();
      console.log('Conversation and messages deleted');
    } catch (error) {
      console.error('Error deleting conversation:', error);
      throw error;
    }
  },

  // Generate conversation title from first prompt
  generateTitle(prompt) {
    if (prompt.length <= 50) return prompt;
    
    // Extract key words and create meaningful title
    const words = prompt.split(' ').slice(0, 8).join(' ');
    return words + (prompt.length > words.length ? '...' : '');
  },

  // Listen to conversations in real-time (simplified to avoid composite index)
  listenToUserConversations(userId, callback, limitCount = 20) {
    const q = query(
      collection(db, 'conversations'),
      where('userId', '==', userId)
    );
    
    return onSnapshot(q, (querySnapshot) => {
      const allConversations = [];
      querySnapshot.forEach((doc) => {
        allConversations.push({ id: doc.id, ...doc.data() });
      });
      
      // Sort and limit client-side to avoid composite index requirement
      const sortedConversations = allConversations
        .sort((a, b) => {
          const aTime = a.updatedAt?.toDate?.() || a.updatedAt || new Date(0);
          const bTime = b.updatedAt?.toDate?.() || b.updatedAt || new Date(0);
          return bTime - aTime;
        })
        .slice(0, limitCount);
        
      callback(sortedConversations);
    });
  }
};

// ================================
// MESSAGE OPERATIONS
// ================================

export const messageService = {
  // Add message to conversation
  async addMessage(conversationId, messageData) {
    try {
      // Explicit allowlist — only known fields are written to Firestore
      const ALLOWED_MESSAGE_FIELDS = [
        'role', 'content', 'rawResponse',
        'introText', 'conclusionText', 'processingSteps',
        'metadata', 'appGenerated'
      ];
      const safeMessage = {};
      for (const key of ALLOWED_MESSAGE_FIELDS) {
        if (key in messageData) safeMessage[key] = messageData[key];
      }

      const messageRef = await addDoc(
        collection(db, 'conversations', conversationId, 'messages'),
        {
          conversationId,
          ...safeMessage,
          timestamp: serverTimestamp()
        }
      );

      // Update conversation metadata
      const conversationRef = doc(db, 'conversations', conversationId);
      const conversationDoc = await getDoc(conversationRef);
      
      if (conversationDoc.exists()) {
        const currentCount = conversationDoc.data().messageCount || 0;
        await updateDoc(conversationRef, {
          messageCount: currentCount + 1,
          updatedAt: serverTimestamp()
        });
      }

      console.log('Message added:', messageRef.id);
      return messageRef.id;
    } catch (error) {
      console.error('Error adding message:', error);
      throw error;
    }
  },

  // Get all messages from conversation
  async getConversationMessages(conversationId) {
    try {
      const q = query(
        collection(db, 'conversations', conversationId, 'messages'),
        orderBy('timestamp', 'asc')
      );
      
      const querySnapshot = await getDocs(q);
      const messages = [];
      
      querySnapshot.forEach((doc) => {
        messages.push({ id: doc.id, ...doc.data() });
      });
      
      return messages;
    } catch (error) {
      console.error('Error getting messages:', error);
      throw error;
    }
  },

  // Update message (for marking app generation complete)
  async updateMessage(conversationId, messageId, updates) {
    try {
      const messageRef = doc(db, 'conversations', conversationId, 'messages', messageId);
      // Explicit allowlist for message updates
      const ALLOWED_UPDATE_FIELDS = [
        'appGenerated', 'isComplete', 'processingSteps', 'metadata', 'conclusionText'
      ];
      const safeUpdates = {};
      for (const key of ALLOWED_UPDATE_FIELDS) {
        if (key in updates) safeUpdates[key] = updates[key];
      }
      await updateDoc(messageRef, safeUpdates);
      console.log('Message updated');
    } catch (error) {
      console.error('Error updating message:', error);
      throw error;
    }
  },

  // Listen to messages in real-time
  listenToConversationMessages(conversationId, callback) {
    const q = query(
      collection(db, 'conversations', conversationId, 'messages'),
      orderBy('timestamp', 'asc')
    );
    
    return onSnapshot(q, (querySnapshot) => {
      const messages = [];
      querySnapshot.forEach((doc) => {
        messages.push({ id: doc.id, ...doc.data() });
      });
      callback(messages);
    });
  },

  // Get AI responses for app recreation
  async getAIResponsesForRecreation(conversationId) {
    try {
      const q = query(
        collection(db, 'conversations', conversationId, 'messages'),
        where('role', '==', 'assistant'),
        orderBy('timestamp', 'asc')
      );
      
      const querySnapshot = await getDocs(q);
      const aiResponses = [];
      
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        aiResponses.push({
          id: doc.id,
          content: data.content, // Raw AI response with XML
          timestamp: data.timestamp,
          metadata: data.metadata
        });
      });
      
      return aiResponses;
    } catch (error) {
      console.error('Error getting AI responses:', error);
      throw error;
    }
  }
};

// ================================
// UTILITY FUNCTIONS
// ================================

export const firestoreUtils = {
  // Check if user owns conversation
  async verifyConversationOwnership(conversationId, userId) {
    try {
      const conversation = await conversationService.getConversation(conversationId);
      return conversation && conversation.userId === userId;
    } catch (error) {
      console.error('Error verifying ownership:', error);
      return false;
    }
  },

  // Get conversations with generated apps (simplified to avoid composite index)
  async getConversationsWithApps(userId) {
    try {
      // First get all user conversations
      const q = query(
        collection(db, 'conversations'),
        where('userId', '==', userId)
      );
      
      const querySnapshot = await getDocs(q);
      const allConversations = [];
      
      querySnapshot.forEach((doc) => {
        allConversations.push({ id: doc.id, ...doc.data() });
      });
      
      // Filter and sort client-side to avoid composite index requirement
      const conversationsWithApps = allConversations
        .filter(conv => conv.hasGeneratedApp === true)
        .sort((a, b) => {
          const aTime = a.updatedAt?.toDate?.() || a.updatedAt || new Date(0);
          const bTime = b.updatedAt?.toDate?.() || b.updatedAt || new Date(0);
          return bTime - aTime;
        });
      
      return conversationsWithApps;
    } catch (error) {
      console.error('Error getting conversations with apps:', error);
      throw error;
    }
  },

  // Search conversations by title
  async searchConversations(userId, searchTerm) {
    try {
      // Note: Firestore doesn't support full-text search
      // This is a simple prefix search - consider using Algolia for advanced search
      const conversations = await conversationService.getUserConversations(userId, 100);
      
      return conversations.filter(conv => 
        conv.title.toLowerCase().includes(searchTerm.toLowerCase())
      );
    } catch (error) {
      console.error('Error searching conversations:', error);
      throw error;
    }
  }
};

export default {
  userService,
  conversationService,
  messageService,
  firestoreUtils
};

"use client";

import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { conversationService, messageService } from '@/services/firestoreService';
import { projectService } from '@/services/projectService';
import { rateLimiter } from '@/utils/validation';
import { auth } from '@/firebase/firebaseconfig';

const GenerationContext = createContext();
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

const describePrompt = (prompt) => {
  const cleaned = String(prompt || 'your app').replace(/\s+/g, ' ').trim();
  return cleaned || 'your app';
};

export const useGeneration = () => useContext(GenerationContext);

export const GenerationProvider = ({ children }) => {
  const [messages, setMessages] = useState([
    { id: 1, role: "assistant", text: "Welcome! Let's build something beautiful. I'm here to help you create amazing mobile applications with just simple descriptions. What would you like to build today?" }
  ]);
  const messagesRef = useRef(messages);
  // Keep ref in sync with state
  useEffect(() => { messagesRef.current = messages; }, [messages]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentRequestId, setCurrentRequestId] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [error, setError] = useState(null);
  const [buildError, setBuildError] = useState(null);
  const [isOnline, setIsOnline] = useState(typeof navigator !== 'undefined' ? navigator.onLine : true);
  const [currentConversationId, setCurrentConversationId] = useState(null);
  const [streamedFiles, setStreamedFiles] = useState([]);
  const [convexEnabled, setConvexEnabled] = useState(false);


  const [isLoadingConversation, setIsLoadingConversation] = useState(false);
  const [isRestoring, setIsRestoring] = useState(false);
  const restoreAbortRef = useRef(null); // Abort stale restorations

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const restoreProjectState = async (conversationId, user) => {
    // Abort any previous restoration to prevent stale URLs from overwriting current state
    if (restoreAbortRef.current) {
      restoreAbortRef.current.abort();
      console.log('🚫 Aborted previous project restoration');
    }
    const abortController = new AbortController();
    restoreAbortRef.current = abortController;

    console.log('🔄 Restoring project state for conversation:', conversationId);
    setIsRestoring(true);
    setBuildError(null); // Clear any old build errors
    setPreviewUrl(null); // Clear preview to show loading state
    let hasReceivedBuildError = false;
    try {
      const token = await user.getIdToken();
      const response = await fetch(`${API_BASE_URL}/api/recreate-app/${conversationId}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        signal: abortController.signal
      });

      if (!response.ok) throw new Error('Failed to restore project');

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        // Check if aborted between reads
        if (abortController.signal.aborted) {
          reader.cancel();
          return;
        }

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop();

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6));
              if (data.type === 'build_error') {
                hasReceivedBuildError = true;
                setBuildError(data.message || 'Build error detected');
              }
              if (data.type === 'complete' && !abortController.signal.aborted) {
                console.log('✅ Project state restored:', data.expoUrl);
                setPreviewUrl(data.expoUrl);
                if (!hasReceivedBuildError) {
                  setBuildError(null);
                }
              }
            } catch (e) {
              // Ignore parse errors
            }
          }
        }
      }
    } catch (err) {
      if (err.name === 'AbortError') {
        console.log('🚫 Project restoration aborted (new chat or prompt started)');
        return;
      }
      console.error('❌ Error restoring project:', err);
    } finally {
      // Only clear restoring state if THIS controller is still the current one
      if (restoreAbortRef.current === abortController) {
        setIsRestoring(false);
      }
    }
  };

  const loadConversationFromHistory = async (conversationId, user) => {
    setIsLoadingConversation(true);
    setError(null);
    try {
      const token = await user.getIdToken();
      const response = await axios.get(`/api/conversations/${conversationId}/messages`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.data.messages && response.data.messages.length > 0) {
        const loadedMessages = response.data.messages.map((msg, index) => ({
          id: msg.id || `msg-${index}`,
          role: msg.role,
          text: msg.content,
          content: msg.content,
          // Restore structured display data for proper chat formatting
          introText: msg.introText || '',
          conclusionText: msg.conclusionText || '',
          processingSteps: msg.processingSteps || [],
          expoUrl: msg.appGenerated?.expoUrl || null,
          timestamp: msg.timestamp,
          isComplete: true
        }));
        setMessages(loadedMessages);
        setCurrentConversationId(conversationId);

        // Trigger project restoration in background
        restoreProjectState(conversationId, user);
      } else {
        setError('No messages found in this conversation');
      }
    } catch (error) {
      console.error('Error loading conversation from history:', error);
      setError('Failed to load conversation. Please try again.');
    } finally {
      setIsLoadingConversation(false);
    }
  };


  const handleprompt = async (input, user) => {
    if (!input.trim() || isGenerating || !user) return;

    if (!isOnline) {
      setError('You are offline. Please check your internet connection and try again.');
      return;
    }

    try {
      rateLimiter.checkLimit(user.uid, 30, 60000);
    } catch (rateLimitError) {
      setError(rateLimitError.message);
      return;
    }

    const userMessage = { id: Date.now(), role: "user", text: input };
    const assistantMessageId = Date.now() + 1;

    setMessages(prev => [...prev, userMessage]);
    setIsGenerating(true);
    setError(null);
    setBuildError(null); // Clear previous build errors
    setPreviewUrl(null); // Clear preview to show loading state and force a clean reload
    setStreamedFiles([]); // Reset streamed files for new generation

    // Abort any background restoration so it can't overwrite our new previewUrl
    if (restoreAbortRef.current) {
      restoreAbortRef.current.abort();
      restoreAbortRef.current = null;
      setIsRestoring(false);
    }

    let conversationIdToUse = currentConversationId;

    // Fallback: Check sessionStorage if currentConversationId is missing
    if (!conversationIdToUse) {
      const tempId = sessionStorage.getItem('tempProjectId');
      if (tempId) {
        conversationIdToUse = tempId;
        setCurrentConversationId(tempId);
      }
    }

    // ⭐ IMPORTANT: Get components BEFORE any conversation ID changes
    // This ensures we retrieve components from the temp ID before migration
    const originalIdForComponents = conversationIdToUse;
    let projectComponents = projectService.getProject(originalIdForComponents);
    console.log(`[GenerationContext] 🧩 Retrieved components for ID "${originalIdForComponents}":`, projectComponents?.length || 0);
    if (projectComponents && projectComponents.length > 0) {
      console.log(`[GenerationContext] 📦 Component names:`, projectComponents.map(c => c.name));
      console.log(`[GenerationContext] 📦 Components have code:`, projectComponents.map(c => c.code ? `${c.name}: YES (${c.code.length} chars)` : `${c.name}: NO`));
    }

    try {
      if (!conversationIdToUse || conversationIdToUse.startsWith('temp_')) {
        const newConversationId = await conversationService.createConversation(user.uid, input);
        if (conversationIdToUse && conversationIdToUse.startsWith('temp_')) {
          projectService.migrateProject(conversationIdToUse, newConversationId);
          sessionStorage.removeItem('tempProjectId');
        }
        conversationIdToUse = newConversationId;
        setCurrentConversationId(newConversationId);
      }

      await messageService.addMessage(conversationIdToUse, {
        role: 'user',
        content: input
      });
    } catch (dbError) {
      console.error('Error saving user message:', dbError);
      // setError(errorHandlers.handleFirestoreError(dbError));
    }

    try {
      // Use the components we already retrieved (before migration)
      const project = projectComponents;
      console.log(`[GenerationContext] 🚀 Sending ${project ? project.length : 0} components to server`);

      // Get the user's ID token for authentication
      const token = await user.getIdToken();

      const response = await fetch(`${API_BASE_URL}/api/stream-prompt`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ prompt: input, components: project, conversationId: conversationIdToUse, convexEnabled })
      });

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error('Authentication required. Please log in again.');
        } else if (response.status === 429) {
          throw new Error('Too many requests. Please wait a moment before trying again.');
        }
        throw new Error('Network response was not ok');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let rawResponseText = '';
      let completionData = null;
      let assistantMessageSaved = false;
      let hasReceivedBuildError = false;
      let currentAssistantMessage = {
        id: assistantMessageId,
        role: "assistant",
        text: '',
        introText: '',
        isStreaming: true,
        processingSteps: [],
        backendSteps: [],
        selfHealingState: null,
        selfHealingError: null,
        selfHealingDetails: null,
      };

      setMessages(prev => [...prev, currentAssistantMessage]);

      const saveAssistantMessage = (completeData, rawResponse = '') => {
        if (!conversationIdToUse || !completeData || assistantMessageSaved) return;
        assistantMessageSaved = true;

        const currentMsg = messagesRef.current.find(msg => msg.id === assistantMessageId);
        if (!currentMsg) return;

        const cleanResponse = (currentMsg.text || '') + (currentMsg.conclusionText ? `\n\n${currentMsg.conclusionText}` : '');
        messageService.addMessage(conversationIdToUse, {
          role: 'assistant',
          content: cleanResponse,
          rawResponse,
          introText: currentMsg.introText || '',
          conclusionText: currentMsg.conclusionText || '',
          processingSteps: currentMsg.processingSteps || [],
          metadata: {
            model: 'gemini-2.5-flash',
            responseTime: Date.now() - parseInt(assistantMessageId),
            streamedLength: currentMsg.text?.length || 0,
            completeLength: cleanResponse.length
          },
          appGenerated: {
            isComplete: true,
            generationTime: Date.now() - parseInt(assistantMessageId),
            expoUrl: completeData.expoUrl
          }
        }).then(() => {
          conversationService.updateConversation(conversationIdToUse, {
            hasGeneratedApp: true
          });
        }).catch(saveError => {
          assistantMessageSaved = false;
          console.error('Error saving assistant message:', saveError);
        });
      };

      const finishGeneration = (data) => {
        completionData = data;
        setCurrentRequestId(data.requestId);
        setPreviewUrl(data.expoUrl);
        setMessages(prev => prev.map(msg => {
          if (msg.id !== assistantMessageId) return msg;

          // Use model-streamed conclusion if available; otherwise a clean generic fallback
          let finalConclusion = msg.conclusionText || '';
          if (!finalConclusion) {
            if (data.message && data.message.includes('Auto-healed')) {
              finalConclusion = data.message;
            } else {
              const files = data.appSummary?.files || 0;
              const convexFiles = data.appSummary?.convexFiles || 0;
              const hasConvex = convexFiles > 0;
              finalConclusion = files > 0
                ? `Generated ${files} file${files === 1 ? '' : 's'}${hasConvex ? ' with Convex backend' : ''}. Your app is ready!`
                : 'Your app is ready!';
            }
          }

          return {
            ...msg,
            isStreaming: false,
            isComplete: true,
            isStatus: false,
            statusMessage: null,
            conclusionText: finalConclusion,
            expoUrl: data.expoUrl
          };
        }));
        setIsGenerating(false);
      };

      while (true) {
        const { done, value } = await reader.read();

        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop();

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6));

              switch (data.type) {
                case 'self_healing_start':
                  // Clear the buildError so it is hidden on the phone preview during self-healing
                  setBuildError(null);
                  // Show a clean "Build error detected" card — no raw error details shown
                  setMessages(prev => prev.map(msg =>
                    msg.id === assistantMessageId
                      ? {
                          ...msg,
                          selfHealingState: 'error_detected',
                          selfHealingError: null,
                          selfHealingDetails: null,
                          selfHealingActiveFile: null,
                          statusMessage: null,
                          isStatus: false,
                          conclusionText: ''
                        }
                      : msg
                  ));
                  break;
                case 'self_healing_progress':
                  setMessages(prev => prev.map(msg =>
                    msg.id === assistantMessageId
                      ? {
                          ...msg,
                          selfHealingState: 'healing',
                          statusMessage: null,
                          isStatus: false
                        }
                      : msg
                  ));
                  break;
                case 'self_healing_success':
                  // Card disappears, healed files will show as processing steps
                  setBuildError(null);
                  setMessages(prev => prev.map(msg =>
                    msg.id === assistantMessageId
                      ? {
                          ...msg,
                          selfHealingState: null,
                          selfHealingError: null,
                          selfHealingDetails: null,
                          selfHealingActiveFile: null,
                          statusMessage: null,
                          isStatus: false
                        }
                      : msg
                  ));
                  break;
                case 'self_healing_failure':
                  // Card disappears silently, remaining errors only shown in phone preview
                  setBuildError(data.errorDetails);
                  setMessages(prev => prev.map(msg =>
                    msg.id === assistantMessageId
                      ? {
                          ...msg,
                          selfHealingState: null,
                          selfHealingError: null,
                          selfHealingDetails: null,
                          selfHealingActiveFile: null,
                          statusMessage: null,
                          isStatus: false
                        }
                      : msg
                  ));
                  break;
                case 'status':
                  setMessages(prev => prev.map(msg =>
                    msg.id === assistantMessageId
                      ? { ...msg, statusMessage: data.message, isStatus: true }
                      : msg
                  ));
                  break;
                case 'intro':
                  setMessages(prev => prev.map(msg => {
                    if (msg.id === assistantMessageId) {
                      // Append the new intro chunk to existing introText
                      const updatedIntroText = (msg.introText || '') + data.content;
                      return {
                        ...msg,
                        introText: updatedIntroText,
                        text: updatedIntroText,
                        currentPhase: 'intro',
                        statusMessage: null,
                        isStatus: false
                      };
                    }
                    return msg;
                  }));
                  break;
                case 'conclusion':
                  setMessages(prev => prev.map(msg => {
                    if (msg.id === assistantMessageId) {
                      return {
                        ...msg,
                        conclusionText: (msg.conclusionText || '') + data.content,
                        currentPhase: 'conclusion',
                        statusMessage: null,
                        isStatus: false
                      };
                    }
                    return msg;
                  }));
                  break;
                case 'phase':
                  setMessages(prev => prev.map(msg =>
                    msg.id === assistantMessageId
                      ? { ...msg, currentPhase: data.to }
                      : msg
                  ));
                  break;
                case 'text':
                  const cleanContent = data.content.replace(/<sagawalkArtifact[\s\S]*?<\/sagawalkArtifact>/g, '').trim();
                  if (cleanContent) {
                    setMessages(prev => prev.map(msg =>
                      msg.id === assistantMessageId
                        ? { ...msg, text: (msg.text || '') + cleanContent, isStatus: false }
                        : msg
                    ));
                  }
                  break;
                case 'processing':
                  setMessages(prev => prev.map(msg =>
                    msg.id === assistantMessageId
                      ? {
                        ...msg,
                        processingSteps: [...(msg.processingSteps || []), {
                          id: Date.now() + Math.random(),
                          message: data.message,
                          type: data.processingType,
                          timestamp: new Date().toISOString()
                        }],
                        currentPhase: 'operations',
                        statusMessage: null,
                        isStatus: false,
                        selfHealingActiveFile: data.processingType === 'file' ? data.filePath : msg.selfHealingActiveFile
                      }
                      : msg
                  ));
                  break;
                case 'file_created':
                  if (data.file) {
                    setStreamedFiles(prev => {
                      // De-duplicate by path (keep latest version)
                      const filtered = prev.filter(f => f.path !== data.file.path);
                      return [...filtered, data.file];
                    });
                  }
                  break;
                // Convex deployment SSE events
                case 'convex_setup':
                case 'convex_deploying':
                  setMessages(prev => prev.map(msg =>
                    msg.id === assistantMessageId
                      ? {
                        ...msg,
                        backendSteps: [...(msg.backendSteps || []), {
                          id: Date.now() + Math.random(),
                          message: `🔥 ${data.message}`,
                          type: 'convex',
                          timestamp: new Date().toISOString()
                        }]
                      }
                      : msg
                  ));
                  break;
                case 'convex_deployed':
                  setMessages(prev => prev.map(msg =>
                    msg.id === assistantMessageId
                      ? {
                        ...msg,
                        convexUrl: data.convexUrl,
                        backendSteps: [...(msg.backendSteps || []), {
                          id: Date.now() + Math.random(),
                          message: `✅ ${data.message}`,
                          type: 'convex',
                          timestamp: new Date().toISOString()
                        }]
                      }
                      : msg
                  ));
                  break;
                case 'convex_error':
                  hasReceivedBuildError = true;
                  setBuildError(data.details || data.message || 'Convex deployment error');
                  setMessages(prev => prev.map(msg =>
                    msg.id === assistantMessageId
                      ? {
                        ...msg,
                        backendSteps: [...(msg.backendSteps || []), {
                          id: Date.now() + Math.random(),
                          message: `⚠️ ${data.message}`,
                          type: 'convex',
                          timestamp: new Date().toISOString()
                        }]
                      }
                      : msg
                  ));
                  break;
                case 'complete':
                  if (!hasReceivedBuildError) {
                    setBuildError(null);
                  }
                  finishGeneration(data);
                  break;
                case 'raw_response_chunk':
                  rawResponseText += data.content || '';
                  break;
                case 'raw_response_complete':
                  saveAssistantMessage(completionData, rawResponseText);
                  break;
                case 'build_error':
                  // Remaining build errors only go to phone preview — no chat UI clutter
                  hasReceivedBuildError = true;
                  setBuildError(data.message || 'Build error detected');
                  break;
                case 'usage_limit':
                  setError(data.message || 'Usage limit reached. Please upgrade your plan.');
                  setMessages(prev => prev.map(msg =>
                    msg.id === assistantMessageId
                      ? { ...msg, text: data.message, isStreaming: false, isError: true }
                      : msg
                  ));
                  setIsGenerating(false);
                  break;
                case 'error':
                  hasReceivedBuildError = true;
                  setBuildError(data.message || 'An error occurred during build');
                  setMessages(prev => prev.map(msg =>
                    msg.id === assistantMessageId
                      ? { ...msg, text: data.message, isStreaming: false, isError: true, isStatus: false, statusMessage: null }
                      : msg
                  ));
                  setIsGenerating(false);
                  break;
              }
            } catch (parseError) {
              console.error('Error parsing SSE data:', parseError);
            }
          }
        }
      }
      const finalLine = buffer.trim();
      if (finalLine.startsWith('data: ')) {
        try {
          const data = JSON.parse(finalLine.slice(6));
          if (data.type === 'complete') {
            if (!hasReceivedBuildError) {
              setBuildError(null);
            }
            finishGeneration(data);
          } else if (data.type === 'raw_response_chunk') {
            rawResponseText += data.content || '';
          } else if (data.type === 'raw_response_complete') {
            saveAssistantMessage(completionData, rawResponseText);
          }
        } catch (parseError) {
          console.error('Error parsing final SSE data:', parseError);
        }
      }
      if (completionData && !assistantMessageSaved) {
        saveAssistantMessage(completionData, rawResponseText);
      }
    } catch (error) {
      console.error('Error with streaming:', error);
      setMessages(prev => prev.map(msg =>
        msg.id === assistantMessageId
          ? { id: assistantMessageId, role: "assistant", text: "Sorry, there was an error generating your app. Please try again.", isError: true }
          : msg
      ));
    } finally {
      setIsGenerating(false);
    }
  };

  const value = {
    messages,
    setMessages,
    isGenerating,
    currentRequestId,
    previewUrl,
    setPreviewUrl,
    error,
    setError,
    buildError,
    setBuildError,
    isOnline,
    handleprompt,
    currentConversationId,
    setCurrentConversationId,
    loadConversationFromHistory,
    isLoadingConversation,
    isRestoring,
    streamedFiles,
    setStreamedFiles,
    convexEnabled,
    setConvexEnabled
  };

  return (
    <GenerationContext.Provider value={value}>
      {children}
    </GenerationContext.Provider>
  );
};

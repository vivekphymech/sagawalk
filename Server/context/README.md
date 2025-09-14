# AI Context System for App Builder

This AI Context System provides comprehensive conversation history, code state tracking, and execution result awareness for your AI app builder. It enables the AI to maintain context across multiple interactions, making it work like a true agent that remembers previous conversations, code changes, and execution results.

## Features

- **Conversation History**: Maintains full conversation history with the AI
- **Code State Tracking**: Tracks all files, their contents, and modifications
- **Execution History**: Stores all command executions with stdout/stderr
- **Context-Aware Responses**: AI responses consider previous context
- **Session Management**: Support for multiple concurrent sessions
- **Persistent Storage**: Context persisted to disk for resume capability
- **Error Handling**: Comprehensive error tracking and recovery

## Architecture

### Core Components

1. **AIContextManager** - Central context management
2. **ContextAwareMessageProcessor** - Enhanced message processing with context capture
3. **ContextAwareE2BManager** - E2B integration with context awareness
4. **Context API Routes** - RESTful endpoints for context operations

## API Endpoints

### Session Management

#### Start/Resume Session
```
POST /api/context/session/{sessionId}/start
```

Body:
```json
{
  "projectInfo": {
    "name": "My React App",
    "type": "react-native"
  },
  "userPreferences": {
    "framework": "expo",
    "styling": "tailwind"
  }
}
```

Response:
```json
{
  "success": true,
  "sessionId": "session_123",
  "isNewSession": false,
  "context": {
    "messageCount": 5,
    "codeFiles": 12,
    "executions": 8
  }
}
```

#### Context-Aware Chat
```
POST /api/context/session/{sessionId}/chat
```

Body:
```json
{
  "message": "Fix the login button styling issue",
  "includeFullContext": true
}
```

Response:
```json
{
  "success": true,
  "response": "I see from the previous conversation that you're having issues with the login button. Looking at the current code state, I can see the Button.tsx file has...",
  "sessionId": "session_123",
  "contextStats": {
    "messageCount": 6,
    "codeFiles": 12,
    "executions": 9
  }
}
```

#### Get Session Status
```
GET /api/context/session/{sessionId}/status
```

Response:
```json
{
  "sessionId": "session_123",
  "context": {
    "createdAt": "2024-01-15T10:30:00Z",
    "lastUpdated": "2024-01-15T11:45:00Z",
    "messageCount": 6,
    "codeFiles": 12,
    "executions": 9,
    "totalTokensUsed": 15430
  },
  "sandbox": {
    "sandboxRunning": true,
    "expoUrl": "https://abc123.e2b.dev"
  },
  "isActive": true
}
```

### Code and History Access

#### Get Current Code State
```
GET /api/context/session/{sessionId}/code
```

#### Get Conversation History
```
GET /api/context/session/{sessionId}/history?limit=20
```

#### Get Execution History
```
GET /api/context/session/{sessionId}/executions?limit=10&type=command
```

## Streaming API

### Context-Aware Streaming
```
POST /api/stream-context
```

Body:
```json
{
  "prompt": "Add a dark mode toggle to the app",
  "sessionId": "session_123",
  "includeFullContext": true
}
```

The streaming endpoint provides real-time updates with context awareness:

```javascript
const eventSource = new EventSource('/api/stream-context', {
  method: 'POST',
  body: JSON.stringify({
    prompt: "Add a dark mode toggle",
    sessionId: "session_123"
  })
});

eventSource.onmessage = function(event) {
  const data = JSON.parse(event.data);
  
  switch(data.type) {
    case 'status':
      console.log('Status:', data.message);
      break;
    case 'text':
      console.log('AI Response:', data.content);
      break;
    case 'processing':
      console.log('Processing:', data.message);
      break;
    case 'complete':
      console.log('Complete! App URL:', data.expoUrl);
      console.log('Context Stats:', data.contextStats);
      break;
  }
};
```

## Usage Examples

### 1. Starting a New Session

```javascript
// Start a new session
const response = await fetch('/api/context/session/my-app-session/start', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    projectInfo: {
      name: "E-commerce App",
      type: "react-native"
    },
    userPreferences: {
      framework: "expo",
      styling: "nativewind"
    }
  })
});

const data = await response.json();
console.log('Session started:', data);
```

### 2. Continuing a Conversation

```javascript
// Continue conversation with context awareness
const response = await fetch('/api/context/session/my-app-session/chat', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    message: "The login screen looks good, but now I need to add user registration",
    includeFullContext: true
  })
});

const data = await response.json();
console.log('AI Response:', data.response);
```

### 3. Resuming After a Break

```javascript
// Resume a session after some time
const statusResponse = await fetch('/api/context/session/my-app-session/status');
const status = await statusResponse.json();

if (status.context) {
  console.log('Resuming session with', status.context.messageCount, 'previous messages');
  console.log('Current code files:', status.context.codeFiles);
  
  // Continue where we left off
  const chatResponse = await fetch('/api/context/session/my-app-session/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      message: "Let's continue working on the app. What was the last thing we were doing?",
    })
  });
}
```

## Context Structure

### Conversation Message
```json
{
  "timestamp": "2024-01-15T10:30:00Z",
  "role": "user", // or "assistant"
  "content": "Create a login screen",
  "tokens": 1250,
  "model": "gemini-2.5-flash",
  "metadata": {
    "processingTime": 2500,
    "hasCodeChanges": true
  }
}
```

### Code State Entry
```json
{
  "content": "import React from 'react';\n\nconst LoginScreen = () => {...}",
  "lastModified": "2024-01-15T10:35:00Z",
  "operation": "create", // or "update", "read"
  "size": 1847
}
```

### Execution Result
```json
{
  "timestamp": "2024-01-15T10:32:00Z",
  "command": "npm install @react-navigation/native",
  "exitCode": 0,
  "stdout": "added 45 packages...",
  "stderr": "",
  "duration": 15000,
  "type": "install" // or "build", "test", "command"
}
```

## Benefits

### For Users
- **Seamless Continuity**: Pick up conversations exactly where you left off
- **Context-Aware Responses**: AI understands what you've built and what went wrong
- **Error Recovery**: AI can reference previous errors to provide better solutions
- **Iterative Development**: Make changes step by step with full context

### For Developers
- **Rich API**: Comprehensive endpoints for all context operations
- **Streaming Support**: Real-time updates with context awareness
- **Persistent Storage**: All contexts saved for later retrieval
- **Extensible**: Easy to add new context types and processing

## Configuration

### Environment Variables
```
GEMINI_API_KEY=your_gemini_api_key
CONTEXT_DIR=/path/to/context/storage
MAX_HISTORY_LENGTH=50
MAX_CODE_SNAPSHOTS=10
```

### Context Manager Options
```javascript
const contextManager = new AIContextManager({
  maxHistoryLength: 50,
  maxCodeSnapshots: 10,
  contextDir: './data/contexts',
  autoSave: true
});
```

## Error Handling

The system includes comprehensive error handling:

- **Connection Errors**: Graceful handling of E2B connection issues
- **Context Corruption**: Automatic recovery from corrupted context files
- **Memory Management**: Automatic cleanup of old contexts and snapshots
- **API Failures**: Fallback mechanisms for API call failures

## Performance Considerations

- **Context Pruning**: Automatic removal of old messages and snapshots
- **Lazy Loading**: Context loaded only when needed
- **Compression**: Optional compression for large contexts
- **Caching**: In-memory caching for active sessions

## Integration Examples

### React Frontend
```javascript
import { useState, useEffect } from 'react';

function ChatInterface() {
  const [sessionId] = useState('user-session-' + Date.now());
  const [messages, setMessages] = useState([]);
  
  useEffect(() => {
    // Start session on component mount
    startSession();
  }, []);
  
  const startSession = async () => {
    await fetch(`/api/context/session/${sessionId}/start`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        projectInfo: { name: 'My App', type: 'react-native' }
      })
    });
  };
  
  const sendMessage = async (message) => {
    const response = await fetch(`/api/context/session/${sessionId}/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message })
    });
    
    const data = await response.json();
    setMessages(prev => [...prev, 
      { role: 'user', content: message },
      { role: 'assistant', content: data.response }
    ]);
  };
  
  return (
    <div>
      {/* Chat UI */}
    </div>
  );
}
```

This AI Context System transforms your app builder from a stateless tool into a context-aware AI agent that truly understands and remembers your development journey.

const StreamingArtifactProcessor = require('../parser/parser');
const E2BManager = require('../parser/e2binteg');

/**
 * Comprehensive file writing integration test
 * This test creates mock Gemini responses and tests the complete file writing pipeline
 * to identify why files are being cut off in the sandbox
 */

class FileWritingTester {
    constructor() {
        this.e2bManager = null;
        this.fileWriteResults = [];
        this.chunkProcessingResults = [];
        this.fullProcessingLog = [];
        this.testResults = {
            filesCreated: [],
            filesWithIssues: [],
            totalFilesExpected: 0,
            totalFilesActual: 0,
            contentMatchResults: []
        };
    }

    // Mock Gemini responses with various file scenarios
    getMockGeminiResponses() {
        return [
            {
                name: "simple_react_app",
                description: "Simple React app with multiple files",
                response: `I'll create a simple React application for you.

<sagawalkArtifact type="folder" filePath="/app">
Creating main app directory
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="/app/package.json">
{
  "name": "my-react-app",
  "version": "1.0.0",
  "description": "A simple React application",
  "main": "index.js",
  "scripts": {
    "start": "expo start",
    "android": "expo start --android",
    "ios": "expo start --ios",
    "web": "expo start --web"
  },
  "dependencies": {
    "expo": "~49.0.0",
    "react": "18.2.0",
    "react-native": "0.72.6",
    "react-native-web": "~0.19.6"
  },
  "devDependencies": {
    "@babel/core": "^7.20.0"
  },
  "private": true
}
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="/app/App.js">
import React, { useState } from 'react';
import { View, Text, StyleSheet, Button, TextInput } from 'react-native';

export default function App() {
  const [text, setText] = useState('');
  const [count, setCount] = useState(0);

  const handleIncrement = () => {
    setCount(prevCount => prevCount + 1);
  };

  const handleDecrement = () => {
    setCount(prevCount => prevCount - 1);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>My React Native App</Text>
      <Text style={styles.counter}>Counter: {count}</Text>
      
      <View style={styles.buttonContainer}>
        <Button title="Increment" onPress={handleIncrement} />
        <Button title="Decrement" onPress={handleDecrement} />
      </View>

      <TextInput
        style={styles.textInput}
        value={text}
        onChangeText={setText}
        placeholder="Enter some text here..."
        multiline={true}
      />

      <Text style={styles.inputDisplay}>You typed: {text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 30,
  },
  counter: {
    fontSize: 18,
    color: '#666',
    marginBottom: 20,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    marginBottom: 30,
  },
  textInput: {
    height: 100,
    width: '100%',
    borderColor: '#ccc',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 10,
    fontSize: 16,
    textAlignVertical: 'top',
    marginBottom: 20,
  },
  inputDisplay: {
    fontSize: 16,
    color: '#444',
    textAlign: 'center',
    fontStyle: 'italic',
  },
});
</sagawalkArtifact>

<sagawalkArtifact type="shell">
cd /app && npm install
</sagawalkArtifact>`
            },
            
            {
                name: "large_file_content",
                description: "Test with a large file to check truncation",
                response: `I'll create a large configuration file to test file writing limits.

<sagawalkArtifact type="folder" filePath="/config">
Creating config directory
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="/config/large-config.json">
{
  "appName": "Large Configuration Test",
  "version": "1.0.0",
  "environment": "development",
  "database": {
    "host": "localhost",
    "port": 5432,
    "name": "testdb",
    "username": "testuser",
    "password": "testpass",
    "ssl": false,
    "connectionTimeout": 30000,
    "maxConnections": 100
  },
  "redis": {
    "host": "localhost",
    "port": 6379,
    "database": 0,
    "password": null,
    "keyPrefix": "app:",
    "maxRetriesPerRequest": 3
  },
  "server": {
    "port": 3000,
    "host": "0.0.0.0",
    "cors": {
      "origin": ["http://localhost:3000", "https://example.com"],
      "credentials": true,
      "optionsSuccessStatus": 200
    },
    "compression": true,
    "logging": {
      "level": "info",
      "format": "combined",
      "file": "/logs/app.log"
    }
  },
  "features": {
    "authentication": {
      "enabled": true,
      "providers": ["local", "google", "github"],
      "jwtSecret": "your-secret-key-here",
      "jwtExpiration": "24h",
      "refreshTokenExpiration": "7d",
      "passwordMinLength": 8,
      "requireEmailVerification": true,
      "maxLoginAttempts": 5,
      "lockoutDuration": 900000
    },
    "fileUpload": {
      "enabled": true,
      "maxFileSize": 10485760,
      "allowedMimeTypes": ["image/jpeg", "image/png", "image/gif", "application/pdf"],
      "uploadPath": "/uploads",
      "generateThumbnails": true,
      "thumbnailSizes": [
        {"name": "small", "width": 150, "height": 150},
        {"name": "medium", "width": 300, "height": 300},
        {"name": "large", "width": 600, "height": 600}
      ]
    },
    "notifications": {
      "enabled": true,
      "email": {
        "provider": "smtp",
        "host": "smtp.gmail.com",
        "port": 587,
        "secure": false,
        "auth": {
          "user": "your-email@gmail.com",
          "pass": "your-app-password"
        },
        "from": "noreply@example.com"
      },
      "push": {
        "enabled": false,
        "fcmServerKey": "",
        "apnsCertificate": ""
      }
    },
    "analytics": {
      "enabled": true,
      "providers": {
        "googleAnalytics": {
          "trackingId": "UA-XXXXXXXXX-X",
          "anonymizeIp": true
        },
        "mixpanel": {
          "token": "your-mixpanel-token",
          "trackPageViews": true
        }
      },
      "customEvents": [
        "user_registration",
        "user_login",
        "purchase_completed",
        "page_view",
        "button_click",
        "form_submission",
        "search_performed",
        "file_download",
        "video_play",
        "social_share"
      ]
    },
    "caching": {
      "enabled": true,
      "strategy": "redis",
      "defaultTtl": 3600,
      "maxMemory": "256mb",
      "evictionPolicy": "allkeys-lru",
      "keyPatterns": {
        "user": "user:{id}",
        "session": "session:{token}",
        "api": "api:{endpoint}:{params}"
      }
    },
    "monitoring": {
      "enabled": true,
      "metrics": {
        "enabled": true,
        "interval": 60000,
        "retention": "30d"
      },
      "healthCheck": {
        "enabled": true,
        "endpoint": "/health",
        "dependencies": ["database", "redis", "external-api"]
      },
      "alerting": {
        "enabled": true,
        "thresholds": {
          "responseTime": 1000,
          "errorRate": 0.05,
          "memoryUsage": 0.85,
          "cpuUsage": 0.8
        },
        "channels": ["email", "slack"]
      }
    }
  },
  "integrations": {
    "stripe": {
      "enabled": false,
      "publicKey": "",
      "secretKey": "",
      "webhookSecret": "",
      "currency": "usd"
    },
    "aws": {
      "enabled": false,
      "accessKeyId": "",
      "secretAccessKey": "",
      "region": "us-east-1",
      "s3": {
        "bucket": "",
        "acl": "private"
      }
    },
    "sendgrid": {
      "enabled": false,
      "apiKey": "",
      "fromEmail": "noreply@example.com"
    }
  },
  "security": {
    "cors": {
      "origin": ["http://localhost:3000"],
      "methods": ["GET", "POST", "PUT", "DELETE"],
      "allowedHeaders": ["Content-Type", "Authorization"],
      "credentials": true
    },
    "rateLimit": {
      "windowMs": 900000,
      "max": 100,
      "standardHeaders": true,
      "legacyHeaders": false
    },
    "helmet": {
      "contentSecurityPolicy": {
        "directives": {
          "defaultSrc": ["'self'"],
          "styleSrc": ["'self'", "'unsafe-inline'"],
          "scriptSrc": ["'self'"],
          "imgSrc": ["'self'", "data:", "https:"]
        }
      },
      "hsts": {
        "maxAge": 31536000,
        "includeSubDomains": true,
        "preload": true
      }
    }
  },
  "localization": {
    "enabled": true,
    "defaultLanguage": "en",
    "supportedLanguages": ["en", "es", "fr", "de", "ja", "zh"],
    "fallbackLanguage": "en",
    "loadPath": "/locales/{{lng}}/{{ns}}.json"
  }
}
</sagawalkArtifact>

<sagawalkArtifact type="shell">
echo "Configuration file created successfully"
</sagawalkArtifact>`
            },

            {
                name: "multiple_components",
                description: "Multiple React components with detailed code",
                response: `I'll create a React application with multiple components to test file creation.

<sagawalkArtifact type="folder" filePath="/components-app">
Creating components app directory
</sagawalkArtifact>

<sagawalkArtifact type="folder" filePath="/components-app/src">
Creating source directory
</sagawalkArtifact>

<sagawalkArtifact type="folder" filePath="/components-app/src/components">
Creating components directory
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="/components-app/package.json">
{
  "name": "components-test-app",
  "version": "1.0.0",
  "description": "Testing multiple component creation",
  "main": "App.js",
  "scripts": {
    "start": "expo start",
    "android": "expo start --android",
    "ios": "expo start --ios",
    "web": "expo start --web"
  },
  "dependencies": {
    "expo": "~49.0.0",
    "react": "18.2.0",
    "react-native": "0.72.6"
  }
}
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="/components-app/App.js">
import React from 'react';
import { View, StyleSheet } from 'react-native';
import Header from './src/components/Header';
import TodoList from './src/components/TodoList';
import Footer from './src/components/Footer';

export default function App() {
  return (
    <View style={styles.container}>
      <Header />
      <TodoList />
      <Footer />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
});
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="/components-app/src/components/Header.js">
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const Header = () => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Todo Application</Text>
      <Text style={styles.subtitle}>Manage your daily tasks</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#3498db',
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 16,
    color: '#ecf0f1',
    fontWeight: '300',
  },
});

export default Header;
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="/components-app/src/components/TodoList.js">
import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, FlatList } from 'react-native';
import TodoItem from './TodoItem';

const TodoList = () => {
  const [todos, setTodos] = useState([
    { id: 1, text: 'Learn React Native', completed: false },
    { id: 2, text: 'Build a todo app', completed: true },
    { id: 3, text: 'Test file writing', completed: false },
  ]);
  const [newTodo, setNewTodo] = useState('');

  const addTodo = () => {
    if (newTodo.trim()) 
      setTodos([...todos, {
        id: Date.now(),
        text: newTodo.trim(),
        completed: false,
      }]);
      setNewTodo('');
    }
  };

  const toggleTodo = (id) => {
    setTodos(todos.map(todo =>
      todo.id === id ? { ...todo, completed: !todo.completed } : todo
    ));
  };

  const deleteTodo = (id) => {
    setTodos(todos.filter(todo => todo.id !== id));
  };

  const renderTodo = ({ item }) => (
    <TodoItem
      todo={item}
      onToggle={toggleTodo}
      onDelete={deleteTodo}
    />
  );

  return (
    <View style={styles.container}>
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.textInput}
          value={newTodo}
          onChangeText={setNewTodo}
          placeholder="Add a new todo..."
          onSubmitEditing={addTodo}
        />
        <TouchableOpacity style={styles.addButton} onPress={addTodo}>
          <Text style={styles.addButtonText}>Add</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={todos}
        renderItem={renderTodo}
        keyExtractor={(item) => item.id.toString()}
        style={styles.list}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  inputContainer: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  textInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 15,
    paddingVertical: 10,
    fontSize: 16,
    backgroundColor: 'white',
  },
  addButton: {
    backgroundColor: '#27ae60',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    marginLeft: 10,
    justifyContent: 'center',
  },
  addButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  list: {
    flex: 1,
  },
});

export default TodoList;
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="/components-app/src/components/TodoItem.js">
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';

const TodoItem = ({ todo, onToggle, onDelete }) => {
  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.todoContent}
        onPress={() => onToggle(todo.id)}
      >
        <View style={[styles.checkbox, todo.completed && styles.checkboxCompleted]}>
          {todo.completed && <Text style={styles.checkmark}>✓</Text>}
        </View>
        <Text style={[styles.todoText, todo.completed && styles.completedText]}>
          {todo.text}
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={styles.deleteButton}
        onPress={() => onDelete(todo.id)}
      >
        <Text style={styles.deleteButtonText}>×</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  todoContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#ddd',
    marginRight: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxCompleted: {
    backgroundColor: '#27ae60',
    borderColor: '#27ae60',
  },
  checkmark: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  todoText: {
    flex: 1,
    fontSize: 16,
    color: '#333',
  },
  completedText: {
    textDecorationLine: 'line-through',
    color: '#95a5a6',
  },
  deleteButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#e74c3c',
    alignItems: 'center',
    justivfyContent: 'center',
  },
  deleteButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
});

const TodoItem = ({ todo, onToggle, onDelete }) => {
  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.todoContent}
        onPress={() => onToggle(todo.id)}
      >
        <View style={[styles.checkbox, todo.completed && styles.checkboxCompleted]}>
          {todo.completed && <Text style={styles.checkmark}>✓</Text>}
        </View>
        <Text style={[styles.todoText, todo.completed && styles.completedText]}>
          {todo.text}
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={styles.deleteButton}
        onPress={() => onDelete(todo.id)}
      >
        <Text style={styles.deleteButtonText}>×</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  todoContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#ddd',
    marginRight: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxCompleted: {
    backgroundColor: '#27ae60',
    borderColor: '#27ae60',
  },
  checkmark: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  todoText: {
    flex: 1,
    fontSize: 16,
    color: '#333',
  },
  completedText: {
    textDecorationLine: 'line-through',
    color: '#95a5a6',
  },
  deleteButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#e74c3c',
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
});


export default TodoItem;
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="/components-app/src/components/Footer.js">
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const Footer = () => {
  const currentYear = new Date().getFullYear();
  
  return (
    <View style={styles.container}>
      <Text style={styles.text}>© {currentYear} Todo App. Built with React Native & Expo.</Text>
      <Text style={styles.subtext}>Testing file writing integrity in E2B sandbox</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#34495e',
    paddingVertical: 20,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  text: {
    color: '#ecf0f1',
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 5,
  },
  subtext: {
    color: '#bdc3c7',
    fontSize: 12,
    textAlign: 'center',
    fontStyle: 'italic',
  },
});

export default Footer;
</sagawalkArtifact>

<sagawalkArtifact type="shell">
cd /components-app && npm install
</sagawalkArtifact>`
            }
        ];
    }

    // Enhanced file write function that logs everything
    async createEnhancedWriteFile(filePath, content) {
        const originalContent = content;
        const startTime = Date.now();
        
        console.log(`\n=== FILE WRITE START ===`);
        console.log(`File: ${filePath}`);
        console.log(`Expected content length: ${originalContent.length} characters`);
        console.log(`First 200 chars: ${originalContent.substring(0, 200)}`);
        console.log(`Last 200 chars: ${originalContent.substring(Math.max(0, originalContent.length - 200))}`);
        
        try {
            // Write the file using E2B
            await this.e2bManager.sandbox.files.write(filePath, content);
            
            // Immediately read back to verify
            const readBackContent = await this.e2bManager.sandbox.files.read(filePath);
            const duration = Date.now() - startTime;
            
            const writeResult = {
                filePath,
                originalLength: originalContent.length,
                writtenLength: readBackContent.length,
                isComplete: originalContent === readBackContent,
                isTruncated: readBackContent.length < originalContent.length,
                duration,
                timestamp: new Date().toISOString()
            };

            if (!writeResult.isComplete) {
                console.log(`❌ FILE WRITE ISSUE DETECTED!`);
                console.log(`Expected length: ${writeResult.originalLength}`);
                console.log(`Actual length: ${writeResult.writtenLength}`);
                console.log(`Truncation amount: ${writeResult.originalLength - writeResult.writtenLength} characters`);
                
                // Find where truncation occurred
                let divergencePoint = 0;
                for (let i = 0; i < Math.min(originalContent.length, readBackContent.length); i++) {
                    if (originalContent[i] !== readBackContent[i]) {
                        divergencePoint = i;
                        break;
                    }
                }
                console.log(`Content matches until character: ${divergencePoint}`);
                
                // Store detailed issue info
                this.testResults.filesWithIssues.push({
                    ...writeResult,
                    divergencePoint,
                    expectedAtDivergence: originalContent.substring(Math.max(0, divergencePoint - 50), divergencePoint + 50),
                    actualAtDivergence: readBackContent.substring(Math.max(0, divergencePoint - 50), divergencePoint + 50)
                });
            } else {
                console.log(`✅ FILE WRITTEN SUCCESSFULLY`);
            }
            
            console.log(`Write duration: ${duration}ms`);
            console.log(`=== FILE WRITE END ===\n`);
            
            this.fileWriteResults.push(writeResult);
            this.testResults.filesCreated.push(writeResult);
            
        } catch (error) {
            console.error(`❌ FILE WRITE ERROR: ${error.message}`);
            this.fileWriteResults.push({
                filePath,
                originalLength: originalContent.length,
                error: error.message,
                duration: Date.now() - startTime,
                timestamp: new Date().toISOString()
            });
        }
    }

    // Enhanced shell command function
    async runEnhancedCommand(command) {
        console.log(`\n=== SHELL COMMAND ===`);
        console.log(`Command: ${command}`);
        
        try {
            const result = await this.e2bManager.sandbox.commands.run(command);
            console.log(`Exit code: ${result.exitCode || 0}`);
            if (result.stdout) console.log(`Stdout: ${result.stdout}`);
            if (result.stderr) console.log(`Stderr: ${result.stderr}`);
        } catch (error) {
            console.error(`Command failed: ${error.message}`);
        }
        
        console.log(`=== COMMAND END ===\n`);
    }

    // Enhanced folder creation
    async createEnhancedFolder(folderPath) {
        console.log(`\n=== FOLDER CREATION ===`);
        console.log(`Folder: ${folderPath}`);
        
        try {
            await this.e2bManager.sandbox.commands.run(`mkdir -p "${folderPath}"`);
            console.log(`✅ Folder created successfully`);
        } catch (error) {
            console.error(`❌ Folder creation failed: ${error.message}`);
        }
        
        console.log(`=== FOLDER END ===\n`);
    }

    // Process a mock Gemini response with enhanced logging
    async processResponseWithDetailedLogging(mockResponse) {
        console.log(`\n🧪 PROCESSING MOCK RESPONSE: ${mockResponse.name}`);
        console.log(`Description: ${mockResponse.description}`);
        console.log(`Response length: ${mockResponse.response.length} characters\n`);
        
        // Count expected artifacts
        const fileMatches = mockResponse.response.match(/<sagawalkArtifact type="file"/g) || [];
        const folderMatches = mockResponse.response.match(/<sagawalkArtifact type="folder"/g) || [];
        const shellMatches = mockResponse.response.match(/<sagawalkArtifact type="shell"/g) || [];
        
        this.testResults.totalFilesExpected += fileMatches.length;
        
        console.log(`Expected artifacts:`);
        console.log(`- Files: ${fileMatches.length}`);
        console.log(`- Folders: ${folderMatches.length}`);
        console.log(`- Shell commands: ${shellMatches.length}`);
        
        // Create enhanced parser with detailed logging
        const parser = new StreamingArtifactProcessor(
            (filePath, content) => this.createEnhancedWriteFile(filePath, content),
            (command) => this.runEnhancedCommand(command),
            (folderPath) => this.createEnhancedFolder(folderPath)
        );
        
        // Process the chunk and store the result
        const processingStart = Date.now();
        await parser.processchunk(mockResponse.response);
        const processingDuration = Date.now() - processingStart;
        
        const chunkResult = {
            name: mockResponse.name,
            originalLength: mockResponse.response.length,
            processingDuration,
            expectedFiles: fileMatches.length,
            timestamp: new Date().toISOString()
        };
        
        this.chunkProcessingResults.push(chunkResult);
        
        console.log(`✅ Mock response processed in ${processingDuration}ms\n`);
    }

    // List all files in sandbox to verify what was created
    async listSandboxFiles() {
        console.log(`\n=== SANDBOX FILE LISTING ===`);
        
        try {
            const result = await this.e2bManager.sandbox.commands.run('find / -type f -name "*.js" -o -name "*.json" | head -50');
            console.log(`Files found in sandbox:`);
            console.log(result.stdout || 'No output');
            
            // Also try to list specific directories we created
            const dirs = ['/app', '/config', '/components-app'];
            for (const dir of dirs) {
                try {
                    const dirResult = await this.e2bManager.sandbox.commands.run(`ls -la ${dir} 2>/dev/null || echo "Directory ${dir} not found"`);
                    console.log(`\n📁 Contents of ${dir}:`);
                    console.log(dirResult.stdout || 'No output');
                } catch (error) {
                    console.log(`❌ Could not list ${dir}: ${error.message}`);
                }
            }
        } catch (error) {
            console.error(`❌ Failed to list files: ${error.message}`);
        }
        
        console.log(`=== FILE LISTING END ===\n`);
    }

    // Generate comprehensive test report
    generateTestReport() {
        console.log(`\n🔍 ===== COMPREHENSIVE TEST REPORT =====\n`);
        
        console.log(`📊 SUMMARY:`);
        console.log(`- Expected files: ${this.testResults.totalFilesExpected}`);
        console.log(`- Actual files created: ${this.testResults.filesCreated.length}`);
        console.log(`- Files with issues: ${this.testResults.filesWithIssues.length}`);
        console.log(`- Success rate: ${((this.testResults.filesCreated.length - this.testResults.filesWithIssues.length) / this.testResults.filesCreated.length * 100).toFixed(1)}%\n`);
        
        if (this.testResults.filesWithIssues.length > 0) {
            console.log(`❌ FILES WITH ISSUES:`);
            this.testResults.filesWithIssues.forEach((issue, index) => {
                console.log(`\n${index + 1}. File: ${issue.filePath}`);
                console.log(`   Expected length: ${issue.originalLength}`);
                console.log(`   Actual length: ${issue.writtenLength}`);
                console.log(`   Missing: ${issue.originalLength - issue.writtenLength} characters`);
                console.log(`   Truncation at: character ${issue.divergencePoint}`);
                console.log(`   Write duration: ${issue.duration}ms`);
            });
        }
        
        console.log(`\n📈 PERFORMANCE DATA:`);
        this.chunkProcessingResults.forEach((result) => {
            console.log(`- ${result.name}: ${result.processingDuration}ms (${result.originalLength} chars, ${result.expectedFiles} files)`);
        });
        
        console.log(`\n💾 RAW DATA FOR ANALYSIS:`);
        console.log(`File write results:`, JSON.stringify(this.fileWriteResults, null, 2));
        
        console.log(`\n🎯 RECOMMENDATIONS:`);
        if (this.testResults.filesWithIssues.length > 0) {
            console.log(`1. Files are being truncated during write operations`);
            console.log(`2. Check E2B sandbox file size limits`);
            console.log(`3. Investigate buffer size limits in E2BManager.writeFile()`);
            console.log(`4. Consider chunked file writing for large files`);
            console.log(`5. Add file verification after each write operation`);
        } else {
            console.log(`✅ All files were written correctly!`);
        }
        
        console.log(`\n===== END REPORT =====\n`);
    }

    // Main test execution
    async runTests() {
        console.log(`🚀 STARTING FILE WRITING INTEGRATION TESTS\n`);
        
        try {
            // Initialize E2B Manager
            console.log(`1️⃣ Initializing E2B Manager...`);
            this.e2bManager = new E2BManager({
                maxRetries: 1, // Reduce retries for faster testing
                operationTimeout: 60000 // 60 seconds
            });
            
            // Start sandbox
            console.log(`2️⃣ Starting E2B sandbox...`);
            await this.e2bManager.startSandbox();
            console.log(`✅ Sandbox started successfully\n`);
            
            // Get mock responses
            const mockResponses = this.getMockGeminiResponses();
            
            // Process each mock response
            console.log(`3️⃣ Processing ${mockResponses.length} mock Gemini responses...\n`);
            for (const mockResponse of mockResponses) {
                await this.processResponseWithDetailedLogging(mockResponse);
                // Add a small delay between tests
                await new Promise(resolve => setTimeout(resolve, 2000));
            }
            
            // List sandbox files
            console.log(`4️⃣ Verifying files in sandbox...`);
            await this.listSandboxFiles();
            
            // Generate report
            console.log(`5️⃣ Generating test report...`);
            this.generateTestReport();
            
        } catch (error) {
            console.error(`❌ Test execution failed:`, error);
        } finally {
            // Cleanup
            if (this.e2bManager && this.e2bManager.sandbox) {
                console.log(`6️⃣ Cleaning up sandbox...`);
                try {
                    await this.e2bManager.stopSandbox();
                    console.log(`✅ Sandbox cleaned up successfully`);
                } catch (cleanupError) {
                    console.error(`❌ Cleanup failed:`, cleanupError);
                }
            }
        }
    }
}

// Export for use in other test files
module.exports = FileWritingTester;

// Run tests if this file is executed directly
if (require.main === module) {
    const tester = new FileWritingTester();
    tester.runTests().catch(console.error);
}

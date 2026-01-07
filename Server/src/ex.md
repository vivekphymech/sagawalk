I'll create a simple to-do app with one tab using the provided RESET button component from the design library. Let me build this step by step.

<sagawalkArtifact type="file" filePath="app.json">
{
  "expo": {
    "name": "SimpleTodo",
    "slug": "simple-todo",
    "version": "1.0.0",
    "orientation": "portrait",
    "icon": "./assets/logo.png",
    "userInterfaceStyle": "light",
    "newArchEnabled": true,
    "splash": {
      "image": "./assets/logo.png",
      "resizeMode": "contain",
      "backgroundColor": "#ffffff"
    },
    "ios": {
      "supportsTablet": true
    },
    "android": {
      "adaptiveIcon": {
        "foregroundImage": "./assets/logo.png",
        "backgroundColor": "#ffffff"
      },
      "edgeToEdgeEnabled": true,
      "predictiveBackGestureEnabled": false
    },
    "web": {
      "favicon": "./assets/logo.png"
    }
  }
}
</sagawalkArtifact>

<sagawalkArtifact type="folder" filePath="app/types"/>

<sagawalkArtifact type="file" filePath="app/types/Todo.ts">
export interface Todo {
  id: string;
  text: string;
  completed: boolean;
  createdAt: Date;
}
</sagawalkArtifact>

<sagawalkArtifact type="folder" filePath="app/components"/>

<sagawalkArtifact type="file" filePath="app/components/TodoItem.tsx">
import React from 'react';
import { View, Text, TouchableOpacity, SafeAreaView, Platform, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Todo } from '../types/Todo';

interface TodoItemProps {
  todo: Todo;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}

const TodoItem: React.FC<TodoItemProps> = ({ todo, onToggle, onDelete }) => {
  return (
    <View className="flex-row items-center bg-white p-4 mx-4 my-2 rounded-lg shadow-sm border border-gray-100">
      <TouchableOpacity onPress={() => onToggle(todo.id)} className="mr-3">
        <Ionicons 
          name={todo.completed ? "checkmark-circle" : "ellipse-outline"} 
          size={24} 
          color={todo.completed ? "#10B981" : "#9CA3AF"} 
        />
      </TouchableOpacity>
      
      <Text 
        className={`flex-1 text-base ${todo.completed ? 'line-through text-gray-400' : 'text-gray-800'}`}
        numberOfLines={2}
      >
        {todo.text}
      </Text>
      
      <TouchableOpacity onPress={() => onDelete(todo.id)} className="ml-3">
        <Ionicons name="trash-outline" size={20} color="#EF4444" />
      </TouchableOpacity>
    </View>
  );
};

export default TodoItem;
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="app/components/ResetButton.tsx">
import React from 'react';
import { TouchableOpacity, Text } from 'react-native';

interface ResetButtonProps {
  onPress: () => void;
}

const ResetButton: React.FC<ResetButtonProps> = ({ onPress }) => {
  return (
    <TouchableOpacity 
      className="border-2 border-orange-500 rounded-[2px] bg-transparent px-4 py-2"
      onPress={onPress}
    >
      <Text className="text-orange-500 font-mono text-xs tracking-widest">
        RESET
      </Text>
    </TouchableOpacity>
  );
};

export default ResetButton;
</sagawalkArtifact>

<sagawalkArtifact type="folder" filePath="app/screens"/>

<sagawalkArtifact type="file" filePath="app/screens/TodoScreen.tsx">
import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, SafeAreaView, Platform, StyleSheet, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Todo } from '../types/Todo';
import TodoItem from '../components/TodoItem';
import ResetButton from '../components/ResetButton';

const TodoScreen: React.FC = () => {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [inputText, setInputText] = useState('');

  useEffect(() => {
    // Load initial sample todos
    const initialTodos: Todo[] = [
      {
        id: '1',
        text: 'Complete the mobile app',
        completed: false,
        createdAt: new Date()
      },
      {
        id: '2',
        text: 'Review the design components',
        completed: true,
        createdAt: new Date()
      }
    ];
    setTodos(initialTodos);
  }, []);

  const addTodo = () => {
    if (inputText.trim()) {
      const newTodo: Todo = {
        id: Date.now().toString(),
        text: inputText.trim(),
        completed: false,
        createdAt: new Date()
      };
      setTodos([newTodo, ...todos]);
      setInputText('');
    }
  };

  const toggleTodo = (id: string) => {
    setTodos(todos.map(todo => 
      todo.id === id ? { ...todo, completed: !todo.completed } : todo
    ));
  };

  const deleteTodo = (id: string) => {
    Alert.alert(
      'Delete Todo',
      'Are you sure you want to delete this todo?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: () => setTodos(todos.filter(todo => todo.id !== id))
        }
      ]
    );
  };

  const resetTodos = () => {
    Alert.alert(
      'Reset All Todos',
      'This will remove all todos. Are you sure?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Reset', 
          style: 'destructive',
          onPress: () => setTodos([])
        }
      ]
    );
  };

  return (
    <View className="flex-1 bg-gray-50">
      <SafeAreaView style={styles.safeArea} className="flex-1">
        {/* Header */}
        <View className="px-4 py-6 border-b border-gray-200 bg-white">
          <View className="flex-row items-center justify-between">
            <Text className="text-3xl font-bold text-gray-800">My Tasks</Text>
            <ResetButton onPress={resetTodos} />
          </View>
          <Text className="text-gray-500 mt-1">{todos.length} tasks</Text>
        </View>

        {/* Add Todo Input */}
        <View className="px-4 py-4 bg-white border-b border-gray-200">
          <View className="flex-row items-center">
            <TextInput
              className="flex-1 bg-gray-100 rounded-lg px-4 py-3 text-base text-gray-800 mr-3"
              placeholder="Add a new task..."
              placeholderTextColor="#9CA3AF"
              value={inputText}
              onChangeText={setInputText}
              returnKeyType="done"
              onSubmitEditing={addTodo}
            />
            <TouchableOpacity 
              className="bg-blue-500 rounded-lg p-3"
              onPress={addTodo}
            >
              <Ionicons name="add" size={24} color="white" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Todo List */}
        <FlatList
          data={todos}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <TodoItem
              todo={item}
              onToggle={toggleTodo}
              onDelete={deleteTodo}
            />
          )}
          ListEmptyComponent={
            <View className="flex-1 items-center justify-center mt-20">
              <Ionicons name="list-outline" size={64} color="#D1D5DB" />
              <Text className="text-gray-400 text-lg mt-4">No tasks yet</Text>
              <Text className="text-gray-400 text-sm">Add a task to get started</Text>
            </View>
          }
          contentContainerStyle={{ paddingVertical: 8 }}
        />
      </SafeAreaView>
    </View>
  );
};

const styles = StyleSheet.create({
  safeArea: { paddingTop: Platform.OS === 'web' ? 50 : 0 },
});

export default TodoScreen;
</sagawalkArtifact>

<sagawalkArtifact type="folder" filePath="app/navigation"/>

<sagawalkArtifact type="file" filePath="app/navigation/AppNavigator.tsx">
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import TodoScreen from '../screens/TodoScreen';
import { Ionicons } from '@expo/vector-icons';

export type RootTabParamList = {
  Todo: undefined;
};

const Tab = createBottomTabNavigator<RootTabParamList>();

const AppNavigator: React.FC = () => {
  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={{
          headerShown: false,
          tabBarStyle: {
            backgroundColor: '#ffffff',
            borderTopWidth: 1,
            borderTopColor: '#E5E7EB',
            paddingBottom: 4,
            paddingTop: 4,
            height: 60,
          },
          tabBarActiveTintColor: '#3B82F6',
          tabBarInactiveTintColor: '#9CA3AF',
          tabBarLabelStyle: {
            fontSize: 12,
            fontWeight: '500',
          },
        }}
      >
        <Tab.Screen 
          name="Todo" 
          component={TodoScreen}
          options={{
            title: 'Tasks',
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="list" size={size} color={color} />
            ),
          }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="App.tsx">
import React from 'react';
import { StatusBar, View } from 'react-native';
import AppNavigator from './app/navigation/AppNavigator';
import './global.css'; // IMPORTANT: Required for NativeWind/Tailwind to work

export default function App() {
  return (
    <View className="flex-1 bg-gray-50">
      <StatusBar 
        translucent={true} 
        backgroundColor="transparent" 
        barStyle="dark-content" 
      />
      <AppNavigator />
    </View>
  );
}
</sagawalkArtifact>

## Architecture Summary

I've created a simple to-do app with a clean, modern design that follows these key principles:

**App Structure:**
- **Single Tab Navigation**: Uses a bottom tab navigator with just one "Tasks" tab
- **Todo Management**: Add, complete, and delete tasks with a clean interface
- **Custom Reset Button**: Integrated the provided RESET button component for clearing all tasks
- **Edge-to-Edge Design**: Proper status bar handling and SafeAreaView implementation

**Key Features:**
- Add new tasks via input field with "Add" button
- Toggle task completion status with checkboxes
- Delete individual tasks with confirmation
- Reset all tasks using the custom RESET button
- Empty state with helpful messaging
- Task counter in header

**Design Integration:**
- Used the provided RESET button component exactly as specified with its NativeWind styling
- Maintained the orange color scheme and monospace font styling
- Applied consistent spacing and typography patterns throughout
- Used Tailwind classes for responsive, clean UI

The app is ready to run immediately in the E2B sandbox environment with full functionality.
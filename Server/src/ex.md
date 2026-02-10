I'll create a comprehensive to-do app with task management features including adding, editing, completing, and deleting tasks.

<sagawalkArtifact type="file" filePath="app.json">
{
  "expo": {
    "name": "TaskMaster",
    "slug": "taskmaster",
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

<sagawalkArtifact type="file" filePath="app/types/Task.ts">
export interface Task {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  createdAt: Date;
  priority: 'low' | 'medium' | 'high';
}
</sagawalkArtifact>

<sagawalkArtifact type="folder" filePath="app/context"/>

<sagawalkArtifact type="file" filePath="app/context/TaskContext.tsx">
import React, { createContext, useContext, useReducer, ReactNode } from 'react';
import { Task } from '../types/Task';

interface TaskState {
  tasks: Task[];
}

type TaskAction =
  | { type: 'ADD_TASK'; payload: Omit<Task, 'id' | 'createdAt'> }
  | { type: 'UPDATE_TASK'; payload: { id: string; updates: Partial<Task> } }
  | { type: 'DELETE_TASK'; payload: string }
  | { type: 'TOGGLE_COMPLETE'; payload: string };

interface TaskContextType {
  state: TaskState;
  dispatch: React.Dispatch<TaskAction>;
}

const TaskContext = createContext<TaskContextType | undefined>(undefined);

const taskReducer = (state: TaskState, action: TaskAction): TaskState => {
  switch (action.type) {
    case 'ADD_TASK':
      return {
        ...state,
        tasks: [
          ...state.tasks,
          {
            ...action.payload,
            id: Date.now().toString(),
            createdAt: new Date(),
          },
        ],
      };
    case 'UPDATE_TASK':
      return {
        ...state,
        tasks: state.tasks.map((task) =>
          task.id === action.payload.id
            ? { ...task, ...action.payload.updates }
            : task
        ),
      };
    case 'DELETE_TASK':
      return {
        ...state,
        tasks: state.tasks.filter((task) => task.id !== action.payload),
      };
    case 'TOGGLE_COMPLETE':
      return {
        ...state,
        tasks: state.tasks.map((task) =>
          task.id === action.payload
            ? { ...task, completed: !task.completed }
            : task
        ),
      };
    default:
      return state;
  }
};

export const TaskProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(taskReducer, { tasks: [] });

  return (
    <TaskContext.Provider value={{ state, dispatch }}>
      {children}
    </TaskContext.Provider>
  );
};

export const useTaskContext = () => {
  const context = useContext(TaskContext);
  if (context === undefined) {
    throw new Error('useTaskContext must be used within a TaskProvider');
  }
  return context;
};
</sagawalkArtifact>

<sagawalkArtifact type="folder" filePath="app/components"/>

<sagawalkArtifact type="file" filePath="app/components/TaskItem.tsx">
import React from 'react';
import { View, Text, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Task } from '../types/Task';
import { useTaskContext } from '../context/TaskContext';

interface TaskItemProps {
  task: Task;
  onPress: () => void;
}

const TaskItem: React.FC<TaskItemProps> = ({ task, onPress }) => {
  const { dispatch } = useTaskContext();

  const handleToggleComplete = () => {
    dispatch({ type: 'TOGGLE_COMPLETE', payload: task.id });
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Task',
      'Are you sure you want to delete this task?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => dispatch({ type: 'DELETE_TASK', payload: task.id }),
        },
      ]
    );
  };

  const getPriorityColor = () => {
    switch (task.priority) {
      case 'high':
        return 'text-red-500';
      case 'medium':
        return 'text-yellow-500';
      case 'low':
        return 'text-green-500';
    }
  };

  return (
    <TouchableOpacity
      className={`mx-4 my-2 rounded-lg p-4 shadow-sm ${
        task.completed ? 'bg-gray-200' : 'bg-white'
      }`}
      onPress={onPress}
    >
      <View className="flex-row items-center">
        <TouchableOpacity
          className="mr-3"
          onPress={handleToggleComplete}
        >
          <Ionicons
            name={task.completed ? 'checkbox' : 'square-outline'}
            size={24}
            color={task.completed ? '#10B981' : '#6B7280'}
          />
        </TouchableOpacity>

        <View className="flex-1">
          <Text
            className={`text-lg font-semibold ${
              task.completed ? 'text-gray-500 line-through' : 'text-gray-800'
            }`}
          >
            {task.title}
          </Text>
          {task.description ? (
            <Text
              className={`text-sm mt-1 ${
                task.completed ? 'text-gray-400' : 'text-gray-600'
              }`}
              numberOfLines={2}
            >
              {task.description}
            </Text>
          ) : null}
          <View className="flex-row items-center mt-2">
            <Ionicons
              name="flag"
              size={16}
              color={task.priority === 'high' ? '#EF4444' : task.priority === 'medium' ? '#F59E0B' : '#10B981'}
            />
            <Text className={`text-xs ml-1 ${getPriorityColor()}`}>
              {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)} Priority
            </Text>
          </View>
        </View>

        <TouchableOpacity
          className="ml-3 p-2"
          onPress={handleDelete}
        >
          <Ionicons name="trash" size={20} color="#EF4444" />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
};

export default TaskItem;
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="app/components/TaskForm.tsx">
import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Task } from '../types/Task';
import { useTaskContext } from '../context/TaskContext';

interface TaskFormProps {
  task?: Task;
  onClose: () => void;
}

const TaskForm: React.FC<TaskFormProps> = ({ task, onClose }) => {
  const { dispatch } = useTaskContext();
  const [title, setTitle] = useState(task?.title || '');
  const [description, setDescription] = useState(task?.description || '');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>(task?.priority || 'medium');

  useEffect(() => {
    if (task) {
      setTitle(task.title);
      setDescription(task.description);
      setPriority(task.priority);
    }
  }, [task]);

  const handleSubmit = () => {
    if (!title.trim()) return;

    if (task) {
      dispatch({
        type: 'UPDATE_TASK',
        payload: {
          id: task.id,
          updates: { title: title.trim(), description: description.trim(), priority },
        },
      });
    } else {
      dispatch({
        type: 'ADD_TASK',
        payload: {
          title: title.trim(),
          description: description.trim(),
          completed: false,
          priority,
        },
      });
    }
    onClose();
  };

  const getPriorityButtonStyle = (p: 'low' | 'medium' | 'high') => {
    const baseStyle = 'flex-1 py-3 rounded-lg mx-1 items-center';
    if (priority === p) {
      switch (p) {
        case 'high':
          return `${baseStyle} bg-red-500`;
        case 'medium':
          return `${baseStyle} bg-yellow-500`;
        case 'low':
          return `${baseStyle} bg-green-500`;
      }
    }
    return `${baseStyle} bg-gray-200`;
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      className="flex-1"
    >
      <ScrollView className="flex-1 bg-white p-5">
        <View className="flex-row justify-between items-center mb-6">
          <Text className="text-2xl font-bold text-gray-800">
            {task ? 'Edit Task' : 'New Task'}
          </Text>
          <TouchableOpacity onPress={onClose}>
            <Ionicons name="close" size={28} color="#6B7280" />
          </TouchableOpacity>
        </View>

        <View className="mb-5">
          <Text className="text-base font-semibold text-gray-700 mb-2">Title</Text>
          <TextInput
            className="border border-gray-300 rounded-lg p-3 text-base"
            placeholder="Enter task title"
            value={title}
            onChangeText={setTitle}
          />
        </View>

        <View className="mb-5">
          <Text className="text-base font-semibold text-gray-700 mb-2">Description</Text>
          <TextInput
            className="border border-gray-300 rounded-lg p-3 text-base min-h-[100px]"
            placeholder="Enter task description (optional)"
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={4}
          />
        </View>

        <View className="mb-6">
          <Text className="text-base font-semibold text-gray-700 mb-3">Priority</Text>
          <View className="flex-row">
            <TouchableOpacity
              className={getPriorityButtonStyle('low')}
              onPress={() => setPriority('low')}
            >
              <Text className={`font-semibold ${priority === 'low' ? 'text-white' : 'text-gray-700'}`}>
                Low
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              className={getPriorityButtonStyle('medium')}
              onPress={() => setPriority('medium')}
            >
              <Text className={`font-semibold ${priority === 'medium' ? 'text-white' : 'text-gray-700'}`}>
                Medium
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              className={getPriorityButtonStyle('high')}
              onPress={() => setPriority('high')}
            >
              <Text className={`font-semibold ${priority === 'high' ? 'text-white' : 'text-gray-700'}`}>
                High
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <TouchableOpacity
          className="bg-blue-500 rounded-lg py-4 items-center mb-4"
          onPress={handleSubmit}
        >
          <Text className="text-white text-lg font-bold">
            {task ? 'Update Task' : 'Create Task'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          className="bg-gray-200 rounded-lg py-4 items-center"
          onPress={onClose}
        >
          <Text className="text-gray-700 text-lg font-semibold">Cancel</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default TaskForm;
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="app/components/TaskFilter.tsx">
import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';

export type FilterType = 'all' | 'pending' | 'completed';

interface TaskFilterProps {
  currentFilter: FilterType;
  onFilterChange: (filter: FilterType) => void;
  taskCounts: { all: number; pending: number; completed: number };
}

const TaskFilter: React.FC<TaskFilterProps> = ({ currentFilter, onFilterChange, taskCounts }) => {
  const filters: { key: FilterType; label: string }[] = [
    { key: 'all', label: 'All' },
    { key: 'pending', label: 'Pending' },
    { key: 'completed', label: 'Completed' },
  ];

  const getButtonStyle = (filter: FilterType) => {
    const baseStyle = 'flex-1 py-3 rounded-lg mx-1 items-center';
    return currentFilter === filter
      ? `${baseStyle} bg-blue-500`
      : `${baseStyle} bg-gray-200`;
  };

  const getTextStyle = (filter: FilterType) => {
    return currentFilter === filter
      ? 'text-white font-semibold text-sm'
      : 'text-gray-700 font-medium text-sm';
  };

  return (
    <View className="mx-4 mb-4">
      <View className="flex-row">
        {filters.map((filter) => (
          <TouchableOpacity
            key={filter.key}
            className={getButtonStyle(filter.key)}
            onPress={() => onFilterChange(filter.key)}
          >
            <Text className={getTextStyle(filter.key)}>
              {filter.label} ({taskCounts[filter.key]})
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

export default TaskFilter;
</sagawalkArtifact>

<sagawalkArtifact type="folder" filePath="app/screens"/>

<sagawalkArtifact type="file" filePath="app/screens/HomeScreen.tsx">
import React, { useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, SafeAreaView, Platform, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTaskContext } from '../context/TaskContext';
import TaskItem from '../components/TaskItem';
import TaskForm from '../components/TaskForm';
import TaskFilter, { FilterType } from '../components/TaskFilter';

const HomeScreen: React.FC = () => {
  const { state } = useTaskContext();
  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | undefined>();
  const [filter, setFilter] = useState<FilterType>('all');

  const filteredTasks = state.tasks.filter((task) => {
    switch (filter) {
      case 'pending':
        return !task.completed;
      case 'completed':
        return task.completed;
      default:
        return true;
    }
  });

  const taskCounts = {
    all: state.tasks.length,
    pending: state.tasks.filter((task) => !task.completed).length,
    completed: state.tasks.filter((task) => task.completed).length,
  };

  const handleAddTask = () => {
    setEditingTask(undefined);
    setShowForm(true);
  };

  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    setShowForm(true);
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setEditingTask(undefined);
  };

  const renderEmptyState = () => (
    <View className="flex-1 justify-center items-center px-10">
      <Ionicons name="checkmark-circle-outline" size={80} color="#D1D5DB" />
      <Text className="text-xl text-gray-500 text-center mt-4">
        {filter === 'all' ? 'No tasks yet' : `No ${filter} tasks`}
      </Text>
      <Text className="text-base text-gray-400 text-center mt-2">
        {filter === 'all' ? 'Create your first task to get started!' : ''}
      </Text>
    </View>
  );

  if (showForm) {
    return <TaskForm task={editingTask} onClose={handleCloseForm} />;
  }

  return (
    <View className="flex-1 bg-gray-100">
      <SafeAreaView style={styles.safeArea} className="flex-1">
        <View className="flex-row justify-between items-center px-4 py-4">
          <Text className="text-3xl font-bold text-gray-800">Tasks</Text>
          <TouchableOpacity
            className="bg-blue-500 rounded-full p-3"
            onPress={handleAddTask}
          >
            <Ionicons name="add" size={24} color="white" />
          </TouchableOpacity>
        </View>

        <TaskFilter
          currentFilter={filter}
          onFilterChange={setFilter}
          taskCounts={taskCounts}
        />

        <FlatList
          data={filteredTasks}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <TaskItem
              task={item}
              onPress={() => handleEditTask(item)}
            />
          )}
          contentContainerStyle={{ paddingBottom: 20 }}
          ListEmptyComponent={renderEmptyState}
        />
      </SafeAreaView>
    </View>
  );
};

const styles = StyleSheet.create({
  safeArea: { paddingTop: Platform.OS === 'web' ? 50 : 0 },
});

export default HomeScreen;
</sagawalkArtifact>

<sagawalkArtifact type="folder" filePath="app/navigation"/>

<sagawalkArtifact type="file" filePath="app/navigation/AppNavigator.tsx">
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import HomeScreen from '../screens/HomeScreen';
import { TaskProvider } from '../context/TaskContext';

export type RootStackParamList = {
  Home: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

const AppNavigator: React.FC = () => {
  return (
    <TaskProvider>
      <NavigationContainer>
        <Stack.Navigator
          initialRouteName="Home"
          screenOptions={{
            headerShown: false,
          }}
        >
          <Stack.Screen
            name="Home"
            component={HomeScreen}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </TaskProvider>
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
    <View className="flex-1 bg-gray-100">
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

I've built a comprehensive to-do app called **TaskMaster** with the following features:

### Core Features:
- **Task Management**: Add, edit, complete, and delete tasks
- **Priority System**: Three priority levels (low, medium, high) with color coding
- **Filtering**: View all, pending, or completed tasks
- **Persistent State**: Tasks persist during the session using React Context
- **Responsive Design**: Clean, modern UI using NativeWind/Tailwind

### Technical Architecture:
- **Context API**: Centralized state management for tasks
- **Component Structure**: Modular components (TaskItem, TaskForm, TaskFilter)
- **TypeScript**: Full type safety with interfaces
- **Navigation**: Single-screen app with form overlay
- **Styling**: NativeWind/Tailwind for consistent, responsive design

### Key Components:
1. **TaskContext**: Manages task state with reducer pattern
2. **TaskItem**: Displays individual tasks with actions
3. **TaskForm**: Modal form for creating/editing tasks
4. **TaskFilter**: Filter tasks by completion status
5. **HomeScreen**: Main screen with task list and add button

The app provides a complete task management experience with an intuitive interface, priority-based organization, and smooth interactions.
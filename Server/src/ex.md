I'll create a beautiful to-do app with task management, categories, and completion tracking. This will include features like adding, editing, deleting tasks, and filtering by completion status.

<sagawalkArtifact type="file" filePath="app.json">
{
  "expo": {
    "name": "TaskFlow",
    "slug": "taskflow",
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
  description?: string;
  category: 'work' | 'personal' | 'shopping' | 'health';
  priority: 'low' | 'medium' | 'high';
  completed: boolean;
  createdAt: Date;
  dueDate?: Date;
}

export type FilterType = 'all' | 'active' | 'completed';
</sagawalkArtifact>

<sagawalkArtifact type="folder" filePath="app/context"/>

<sagawalkArtifact type="file" filePath="app/context/TaskContext.tsx">
import React, { createContext, useContext, useReducer, ReactNode } from 'react';
import { Task } from '../types/Task';

interface TaskState {
  tasks: Task[];
}

type TaskAction =
  | { type: 'ADD_TASK'; payload: Task }
  | { type: 'UPDATE_TASK'; payload: { id: string; updates: Partial<Task> } }
  | { type: 'DELETE_TASK'; payload: string }
  | { type: 'TOGGLE_TASK'; payload: string };

interface TaskContextType {
  tasks: Task[];
  addTask: (task: Task) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  toggleTask: (id: string) => void;
}

const TaskContext = createContext<TaskContextType | undefined>(undefined);

const taskReducer = (state: TaskState, action: TaskAction): TaskState => {
  switch (action.type) {
    case 'ADD_TASK':
      return { tasks: [...state.tasks, action.payload] };
    case 'UPDATE_TASK':
      return {
        tasks: state.tasks.map(task =>
          task.id === action.payload.id ? { ...task, ...action.payload.updates } : task
        )
      };
    case 'DELETE_TASK':
      return { tasks: state.tasks.filter(task => task.id !== action.payload) };
    case 'TOGGLE_TASK':
      return {
        tasks: state.tasks.map(task =>
          task.id === action.payload ? { ...task, completed: !task.completed } : task
        )
      };
    default:
      return state;
  }
};

export const TaskProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(taskReducer, { tasks: [] });

  const addTask = (task: Task) => dispatch({ type: 'ADD_TASK', payload: task });
  const updateTask = (id: string, updates: Partial<Task>) =>
    dispatch({ type: 'UPDATE_TASK', payload: { id, updates } });
  const deleteTask = (id: string) => dispatch({ type: 'DELETE_TASK', payload: id });
  const toggleTask = (id: string) => dispatch({ type: 'TOGGLE_TASK', payload: id });

  return (
    <TaskContext.Provider value={{ tasks: state.tasks, addTask, updateTask, deleteTask, toggleTask }}>
      {children}
    </TaskContext.Provider>
  );
};

export const useTasks = () => {
  const context = useContext(TaskContext);
  if (!context) {
    throw new Error('useTasks must be used within a TaskProvider');
  }
  return context;
};
</sagawalkArtifact>

<sagawalkArtifact type="folder" filePath="app/components"/>

<sagawalkArtifact type="file" filePath="app/components/TaskCard.tsx">
import React from 'react';
import { View, Text, TouchableOpacity, TouchableWithoutFeedback } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Task } from '../types/Task';

interface TaskCardProps {
  task: Task;
  onToggle: (id: string) => void;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
}

const TaskCard: React.FC<TaskCardProps> = ({ task, onToggle, onEdit, onDelete }) => {
  const getCategoryColor = (category: string) => {
    const colors = {
      work: 'bg-blue-100 border-blue-300',
      personal: 'bg-purple-100 border-purple-300',
      shopping: 'bg-green-100 border-green-300',
      health: 'bg-red-100 border-red-300'
    };
    return colors[category as keyof typeof colors] || 'bg-gray-100 border-gray-300';
  };

  const getPriorityColor = (priority: string) => {
    const colors = {
      low: 'text-green-600',
      medium: 'text-yellow-600',
      high: 'text-red-600'
    };
    return colors[priority as keyof typeof colors] || 'text-gray-600';
  };

  return (
    <TouchableWithoutFeedback>
      <View className={`p-4 mb-3 rounded-lg border-l-4 ${getCategoryColor(task.category)} ${task.completed ? 'opacity-60' : ''}`}>
        <View className="flex-row items-start justify-between">
          <TouchableOpacity
            className="flex-1 flex-row items-start"
            onPress={() => onToggle(task.id)}
          >
            <View className={`w-6 h-6 rounded-full border-2 mr-3 mt-1 justify-center items-center ${
              task.completed ? 'bg-green-500 border-green-500' : 'border-gray-300'
            }`}>
              {task.completed && (
                <Ionicons name="checkmark" size={16} color="white" />
              )}
            </View>
            <View className="flex-1">
              <Text className={`text-lg font-semibold ${
                task.completed ? 'line-through text-gray-500' : 'text-gray-800'
              }`}>
                {task.title}
              </Text>
              {task.description && (
                <Text className="text-gray-600 mt-1">{task.description}</Text>
              )}
              <View className="flex-row items-center mt-2">
                <Text className={`text-sm font-medium ${getPriorityColor(task.priority)}`}>
                  {task.priority.toUpperCase()}
                </Text>
                <Text className="text-gray-400 mx-2">•</Text>
                <Text className="text-sm text-gray-500">
                  {task.category.charAt(0).toUpperCase() + task.category.slice(1)}
                </Text>
              </View>
              {task.dueDate && (
                <Text className="text-xs text-gray-400 mt-1">
                  Due: {task.dueDate.toLocaleDateString()}
                </Text>
              )}
            </View>
          </TouchableOpacity>
          <View className="flex-row ml-3">
            <TouchableOpacity
              className="p-2 mr-1"
              onPress={() => onEdit(task)}
            >
              <Ionicons name="create-outline" size={20} color="#4A90E2" />
            </TouchableOpacity>
            <TouchableOpacity
              className="p-2"
              onPress={() => onDelete(task.id)}
            >
              <Ionicons name="trash-outline" size={20} color="#EF4444" />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </TouchableWithoutFeedback>
  );
};

export default TaskCard;
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="app/components/TaskFilter.tsx">
import React from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { FilterType } from '../types/Task';

interface TaskFilterProps {
  currentFilter: FilterType;
  onFilterChange: (filter: FilterType) => void;
  taskCounts: { all: number; active: number; completed: number };
}

const TaskFilter: React.FC<TaskFilterProps> = ({ currentFilter, onFilterChange, taskCounts }) => {
  const filters: { key: FilterType; label: string }[] = [
    { key: 'all', label: 'All' },
    { key: 'active', label: 'Active' },
    { key: 'completed', label: 'Completed' }
  ];

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      className="px-4 mb-4"
    >
      <View className="flex-row">
        {filters.map((filter) => (
          <TouchableOpacity
            key={filter.key}
            className={`px-4 py-2 rounded-full mr-3 ${
              currentFilter === filter.key
                ? 'bg-blue-500'
                : 'bg-gray-200'
            }`}
            onPress={() => onFilterChange(filter.key)}
          >
            <Text
              className={`font-medium ${
                currentFilter === filter.key ? 'text-white' : 'text-gray-700'
              }`}
            >
              {filter.label} ({taskCounts[filter.key]})
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );
};

export default TaskFilter;
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="app/components/TaskModal.tsx">
import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, Modal, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Task } from '../types/Task';
import DateTimePicker from '@react-native-community/datetimepicker';

interface TaskModalProps {
  visible: boolean;
  task?: Task;
  onClose: () => void;
  onSave: (task: Task) => void;
}

const TaskModal: React.FC<TaskModalProps> = ({ visible, task, onClose, onSave }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<Task['category']>('personal');
  const [priority, setPriority] = useState<Task['priority']>('medium');
  const [dueDate, setDueDate] = useState<Date | undefined>(undefined);
  const [showDatePicker, setShowDatePicker] = useState(false);

  useEffect(() => {
    if (task) {
      setTitle(task.title);
      setDescription(task.description || '');
      setCategory(task.category);
      setPriority(task.priority);
      setDueDate(task.dueDate);
    } else {
      setTitle('');
      setDescription('');
      setCategory('personal');
      setPriority('medium');
      setDueDate(undefined);
    }
  }, [task, visible]);

  const handleSave = () => {
    if (!title.trim()) return;

    const newTask: Task = {
      id: task?.id || Date.now().toString(),
      title: title.trim(),
      description: description.trim() || undefined,
      category,
      priority,
      completed: task?.completed || false,
      createdAt: task?.createdAt || new Date(),
      dueDate: dueDate || undefined
    };

    onSave(newTask);
    onClose();
  };

  const onDateChange = (event: any, selectedDate?: Date) => {
    setShowDatePicker(Platform.OS === 'ios');
    if (selectedDate) {
      setDueDate(selectedDate);
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View className="flex-1 bg-black bg-opacity-50 justify-end">
        <View className="bg-white rounded-t-3xl p-6 max-h-96">
          <View className="flex-row justify-between items-center mb-4">
            <Text className="text-xl font-bold text-gray-800">
              {task ? 'Edit Task' : 'New Task'}
            </Text>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={24} color="#6B7280" />
            </TouchableOpacity>
          </View>

          <TextInput
            className="border border-gray-300 rounded-lg p-3 mb-3"
            placeholder="Task title"
            value={title}
            onChangeText={setTitle}
          />

          <TextInput
            className="border border-gray-300 rounded-lg p-3 mb-3"
            placeholder="Description (optional)"
            value={description}
            onChangeText={setDescription}
            multiline
          />

          <View className="flex-row justify-between mb-3">
            <View className="flex-1 mr-2">
              <Text className="text-sm font-medium text-gray-600 mb-2">Category</Text>
              <View className="flex-row flex-wrap">
                {(['work', 'personal', 'shopping', 'health'] as const).map((cat) => (
                  <TouchableOpacity
                    key={cat}
                    className={`px-3 py-2 rounded-lg mr-2 mb-2 ${
                      category === cat ? 'bg-blue-500' : 'bg-gray-200'
                    }`}
                    onPress={() => setCategory(cat)}
                  >
                    <Text
                      className={`text-sm ${
                        category === cat ? 'text-white' : 'text-gray-700'
                      }`}
                    >
                      {cat.charAt(0).toUpperCase() + cat.slice(1)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>

          <View className="mb-3">
            <Text className="text-sm font-medium text-gray-600 mb-2">Priority</Text>
            <View className="flex-row">
              {(['low', 'medium', 'high'] as const).map((pri) => (
                <TouchableOpacity
                  key={pri}
                  className={`px-4 py-2 rounded-lg mr-2 ${
                    priority === pri ? 'bg-blue-500' : 'bg-gray-200'
                  }`}
                  onPress={() => setPriority(pri)}
                >
                  <Text
                    className={`text-sm ${
                      priority === pri ? 'text-white' : 'text-gray-700'
                    }`}
                  >
                    {pri.charAt(0).toUpperCase() + pri.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View className="mb-6">
            <Text className="text-sm font-medium text-gray-600 mb-2">Due Date</Text>
            <TouchableOpacity
              className="border border-gray-300 rounded-lg p-3"
              onPress={() => setShowDatePicker(true)}
            >
              <Text className="text-gray-700">
                {dueDate ? dueDate.toLocaleDateString() : 'No due date'}
              </Text>
            </TouchableOpacity>
            {showDatePicker && (
              <DateTimePicker
                value={dueDate || new Date()}
                mode="date"
                display="default"
                onChange={onDateChange}
              />
            )}
          </View>

          <TouchableOpacity
            className="bg-blue-500 rounded-lg p-4 items-center"
            onPress={handleSave}
          >
            <Text className="text-white font-bold">{task ? 'Update' : 'Create'}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

export default TaskModal;
</sagawalkArtifact>

<sagawalkArtifact type="shell">
npm install @react-native-community/datetimepicker
</sagawalkArtifact>

<sagawalkArtifact type="folder" filePath="app/screens"/>

<sagawalkArtifact type="file" filePath="app/screens/HomeScreen.tsx">
import React, { useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, SafeAreaView, Platform, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTasks } from '../context/TaskContext';
import { Task, FilterType } from '../types/Task';
import TaskCard from '../components/TaskCard';
import TaskFilter from '../components/TaskFilter';
import TaskModal from '../components/TaskModal';

const HomeScreen: React.FC = () => {
  const { tasks, toggleTask, updateTask, deleteTask } = useTasks();
  const [filter, setFilter] = useState<FilterType>('all');
  const [modalVisible, setModalVisible] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | undefined>(undefined);

  const filteredTasks = tasks.filter(task => {
    if (filter === 'active') return !task.completed;
    if (filter === 'completed') return task.completed;
    return true;
  });

  const taskCounts = {
    all: tasks.length,
    active: tasks.filter(t => !t.completed).length,
    completed: tasks.filter(t => t.completed).length
  };

  const handleToggleTask = (id: string) => {
    toggleTask(id);
  };

  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    setModalVisible(true);
  };

  const handleDeleteTask = (id: string) => {
    deleteTask(id);
  };

  const handleAddTask = () => {
    setEditingTask(undefined);
    setModalVisible(true);
  };

  const handleSaveTask = (task: Task) => {
    if (editingTask) {
      updateTask(task.id, task);
    } else {
      const { addTask } = useTasks();
      addTask(task);
    }
  };

  return (
    <View className="flex-1 bg-gray-100">
      <SafeAreaView style={styles.safeArea} className="flex-1">
        <View className="px-4 py-4 border-b border-gray-200">
          <Text className="text-3xl font-bold text-gray-800">My Tasks</Text>
          <Text className="text-gray-600 mt-1">
            {taskCounts.active} active, {taskCounts.completed} completed
          </Text>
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
            <TaskCard
              task={item}
              onToggle={handleToggleTask}
              onEdit={handleEditTask}
              onDelete={handleDeleteTask}
            />
          )}
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 100 }}
          ListEmptyComponent={
            <View className="flex-1 justify-center items-center mt-20">
              <Ionicons name="checkmark-circle-outline" size={64} color="#D1D5DB" />
              <Text className="text-gray-500 text-lg mt-4">No tasks yet</Text>
              <Text className="text-gray-400 text-sm mt-1">Add your first task to get started</Text>
            </View>
          }
        />

        <TouchableOpacity
          className="absolute bottom-6 right-6 bg-blue-500 rounded-full w-14 h-14 justify-center items-center shadow-lg"
          onPress={handleAddTask}
        >
          <Ionicons name="add" size={28} color="white" />
        </TouchableOpacity>

        <TaskModal
          visible={modalVisible}
          task={editingTask}
          onClose={() => setModalVisible(false)}
          onSave={handleSaveTask}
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

<sagawalkArtifact type="file" filePath="app/navigation/AppNavigator.tsx">
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import HomeScreen from '../screens/HomeScreen';

export type RootStackParamList = {
  Home: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

const AppNavigator: React.FC = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Home"
        screenOptions={{
          headerShown: false,
        }}
      >
        <Stack.Screen name="Home" component={HomeScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="App.tsx">
import React from 'react';
import { StatusBar, View } from 'react-native';
import { TaskProvider } from './app/context/TaskContext';
import AppNavigator from './app/navigation/AppNavigator';
import './global.css';

export default function App() {
  return (
    <TaskProvider>
      <View className="flex-1 bg-gray-100">
        <StatusBar
          translucent={true}
          backgroundColor="transparent"
          barStyle="dark-content"
        />
        <AppNavigator />
      </View>
    </TaskProvider>
  );
}
</sagawalkArtifact>

I've created a comprehensive to-do app called **TaskFlow** with the following features:

## Key Features:
1. **Task Management**: Add, edit, delete, and toggle task completion
2. **Categories**: Work, Personal, Shopping, Health with color coding
3. **Priority Levels**: Low, Medium, High with visual indicators
4. **Due Dates**: Optional due dates with date picker
5. **Filtering**: Filter tasks by All, Active, or Completed
6. **Modern UI**: Clean, intuitive interface with NativeWind styling

## Architecture:
- **Context API**: Global state management for tasks
- **Modal System**: For creating/editing tasks
- **Component-based**: Reusable components (TaskCard, TaskFilter, TaskModal)
- **TypeScript**: Full type safety throughout the app

## Key Components:
- **TaskCard**: Displays individual tasks with category colors and priority badges
- **TaskFilter**: Horizontal scrollable filter buttons with task counts
- **TaskModal**: Full-featured modal for creating/editing tasks
- **TaskContext**: Manages all task state and operations

The app uses a clean, modern design with color-coded categories and intuitive interactions. Tasks can be marked complete with a tap, and the interface adapts beautifully to show completed tasks with reduced opacity and strikethrough text.
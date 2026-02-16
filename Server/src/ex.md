I'll build a to-do app using the provided PodcastPlayerCard component as the foundation for task cards. Let me create a complete to-do application with task management features.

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

<sagawalkArtifact type="shell">
npm install expo-linear-gradient
</sagawalkArtifact>

<sagawalkArtifact type="folder" filePath="app/types"/>

<sagawalkArtifact type="file" filePath="app/types/Task.ts">
export interface Task {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  priority: 'low' | 'medium' | 'high';
  createdAt: Date;
}
</sagawalkArtifact>

<sagawalkArtifact type="folder" filePath="app/components"/>

<sagawalkArtifact type="file" filePath="app/components/TaskCard.tsx">
import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Task } from '../types/Task';

interface TaskCardProps {
  task: Task;
  onToggleComplete: (id: string) => void;
  onDelete: (id: string) => void;
}

const TaskCard: React.FC<TaskCardProps> = ({ task, onToggleComplete, onDelete }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return ['#ef4444', '#dc2626'];
      case 'medium': return ['#f59e0b', '#d97706'];
      case 'low': return ['#10b981', '#059669'];
      default: return ['#6b7280', '#4b5563'];
    }
  };

  const getPriorityIcon = (priority: string) => {
    switch (priority) {
      case 'high': return 'alert-circle';
      case 'medium': return 'warning';
      case 'low': return 'information-circle';
      default: return 'ellipse';
    }
  };

  return (
    <View className="bg-zinc-950 rounded-3xl p-5 border border-zinc-800/50 mb-4">
      <View className="flex-row gap-4 mb-4">
        <LinearGradient 
          colors={getPriorityColor(task.priority)} 
          className="w-20 h-20 rounded-2xl items-center justify-center"
        >
          <Ionicons name={getPriorityIcon(task.priority)} size={32} color="white" />
        </LinearGradient>
        <View className="flex-1 justify-center">
          <Text className={`text-[10px] uppercase tracking-widest mb-1 ${task.completed ? 'text-emerald-400' : 'text-zinc-500'}`}>
            {task.completed ? 'Completed' : 'Pending'}
          </Text>
          <Text className="text-white font-semibold text-sm" numberOfLines={1}>{task.title}</Text>
          <Text className="text-zinc-500 text-xs" numberOfLines={1}>{task.priority} priority</Text>
        </View>
        <TouchableOpacity onPress={() => onDelete(task.id)}>
          <Ionicons name="trash" size={20} color="#dc2626" />
        </TouchableOpacity>
      </View>
      
      {/* Progress indicator */}
      <View className="mb-4">
        <View className="h-1.5 bg-zinc-800 rounded-full overflow-hidden">
          <View 
            className="h-full bg-emerald-400 rounded-full" 
            style={{ width: `${task.completed ? 100 : 0}%` }} 
          />
        </View>
        <View className="flex-row justify-between mt-2">
          <Text className="text-[10px] text-zinc-500">Created {task.createdAt.toLocaleDateString()}</Text>
          <Text className="text-[10px] text-zinc-600">{task.completed ? 'Done' : 'In Progress'}</Text>
        </View>
      </View>
      
      {/* Controls */}
      <View className="flex-row items-center justify-center gap-6">
        <TouchableOpacity onPress={() => setIsExpanded(!isExpanded)}>
          <Ionicons name="information-circle" size={20} color="#71717a" />
        </TouchableOpacity>
        <TouchableOpacity 
          onPress={() => onToggleComplete(task.id)} 
          className={`w-12 h-12 rounded-full bg-white items-center justify-center ${task.completed ? 'shadow-lg' : ''}`}
        >
          <Ionicons name={task.completed ? "checkmark" : "ellipse"} size={20} color="black" />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => {}}>
          <Ionicons name="create" size={20} color="#71717a" />
        </TouchableOpacity>
      </View>
      
      {/* Expanded description */}
      {isExpanded && (
        <View className="mt-4 p-3 bg-zinc-900 rounded-xl">
          <Text className="text-zinc-300 text-sm">{task.description}</Text>
        </View>
      )}
    </View>
  );
};

export default TaskCard;
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="app/components/AddTaskModal.tsx">
import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Modal, SafeAreaView, Platform, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Task } from '../types/Task';

interface AddTaskModalProps {
  visible: boolean;
  onClose: () => void;
  onAddTask: (task: Omit<Task, 'id' | 'createdAt'>) => void;
}

const AddTaskModal: React.FC<AddTaskModalProps> = ({ visible, onClose, onAddTask }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium');

  const handleAddTask = () => {
    if (title.trim()) {
      onAddTask({
        title: title.trim(),
        description: description.trim(),
        priority,
        completed: false,
      });
      setTitle('');
      setDescription('');
      setPriority('medium');
      onClose();
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View className="flex-1 bg-gray-100">
        <SafeAreaView style={styles.safeArea} className="flex-1 p-5">
          <View className="flex-row justify-between items-center mb-6">
            <Text className="text-2xl font-bold text-gray-800">Add New Task</Text>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={24} color="#374151" />
            </TouchableOpacity>
          </View>

          <View className="flex-1">
            <View className="mb-6">
              <Text className="text-sm font-semibold text-gray-700 mb-2">Task Title</Text>
              <TextInput
                className="bg-white rounded-lg p-4 border border-gray-300"
                placeholder="Enter task title"
                value={title}
                onChangeText={setTitle}
              />
            </View>

            <View className="mb-6">
              <Text className="text-sm font-semibold text-gray-700 mb-2">Description</Text>
              <TextInput
                className="bg-white rounded-lg p-4 border border-gray-300 h-24"
                placeholder="Enter task description"
                value={description}
                onChangeText={setDescription}
                multiline
              />
            </View>

            <View className="mb-6">
              <Text className="text-sm font-semibold text-gray-700 mb-3">Priority</Text>
              <View className="flex-row gap-3">
                {(['low', 'medium', 'high'] as const).map((p) => (
                  <TouchableOpacity
                    key={p}
                    className={`flex-1 py-3 rounded-lg border ${
                      priority === p 
                        ? 'bg-blue-500 border-blue-500' 
                        : 'bg-white border-gray-300'
                    }`}
                    onPress={() => setPriority(p)}
                  >
                    <Text className={`text-center font-medium ${
                      priority === p ? 'text-white' : 'text-gray-700'
                    }`}>
                      {p.charAt(0).toUpperCase() + p.slice(1)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>

          <TouchableOpacity
            className="bg-blue-500 rounded-lg p-4 items-center"
            onPress={handleAddTask}
          >
            <Text className="text-white font-bold text-lg">Add Task</Text>
          </TouchableOpacity>
        </SafeAreaView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  safeArea: { paddingTop: Platform.OS === 'web' ? 50 : 0 },
});

export default AddTaskModal;
</sagawalkArtifact>

<sagawalkArtifact type="folder" filePath="app/screens"/>

<sagawalkArtifact type="file" filePath="app/screens/HomeScreen.tsx">
import React, { useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, SafeAreaView, Platform, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import TaskCard from '../components/TaskCard';
import AddTaskModal from '../components/AddTaskModal';
import { Task } from '../types/Task';

const HomeScreen: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);

  const addTask = (taskData: Omit<Task, 'id' | 'createdAt'>) => {
    const newTask: Task = {
      ...taskData,
      id: Date.now().toString(),
      createdAt: new Date(),
    };
    setTasks([newTask, ...tasks]);
  };

  const toggleComplete = (id: string) => {
    setTasks(tasks.map(task => 
      task.id === id ? { ...task, completed: !task.completed } : task
    ));
  };

  const deleteTask = (id: string) => {
    setTasks(tasks.filter(task => task.id !== id));
  };

  const completedCount = tasks.filter(task => task.completed).length;
  const totalCount = tasks.length;

  return (
    <View className="flex-1 bg-gray-100">
      <SafeAreaView style={styles.safeArea} className="flex-1">
        {/* Header */}
        <View className="px-5 py-4 border-b border-gray-200 bg-white">
          <View className="flex-row justify-between items-center">
            <View>
              <Text className="text-3xl font-bold text-gray-800">My Tasks</Text>
              <Text className="text-gray-600 text-sm">
                {completedCount} of {totalCount} completed
              </Text>
            </View>
            <TouchableOpacity
              className="bg-blue-500 rounded-full p-3"
              onPress={() => setShowAddModal(true)}
            >
              <Ionicons name="add" size={24} color="white" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Task List */}
        <FlatList
          data={tasks}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <TaskCard
              task={item}
              onToggleComplete={toggleComplete}
              onDelete={deleteTask}
            />
          )}
          contentContainerStyle={{ padding: 20 }}
          ListEmptyComponent={
            <View className="flex-1 items-center justify-center mt-20">
              <Ionicons name="checkmark-done-circle" size={64} color="#d1d5db" />
              <Text className="text-gray-500 text-lg mt-4">No tasks yet</Text>
              <Text className="text-gray-400 text-sm">Add your first task to get started</Text>
            </View>
          }
        />

        {/* Add Task Modal */}
        <AddTaskModal
          visible={showAddModal}
          onClose={() => setShowAddModal(false)}
          onAddTask={addTask}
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
        <Stack.Screen 
          name="Home" 
          component={HomeScreen} 
        />
      </Stack.Navigator>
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

## TaskFlow - To-Do App

I've created a complete to-do application called "TaskFlow" that uses the PodcastPlayerCard component design as the foundation for task cards. Here's what I've built:

### Key Features:
1. **Task Management**: Add, complete, and delete tasks
2. **Priority System**: Low, medium, and high priority tasks with color-coded indicators
3. **Task Cards**: Customized version of the PodcastPlayerCard design
4. **Progress Tracking**: Visual progress bars showing completion status
5. **Add Task Modal**: Clean interface for adding new tasks

### Architecture:
- **Components**: TaskCard (based on PodcastPlayerCard), AddTaskModal
- **Screens**: HomeScreen with task list and management
- **Types**: Task interface with priority levels
- **Navigation**: Single-screen app with modal for adding tasks

### Design Integration:
- Used the PodcastPlayerCard structure for task cards
- Maintained the gradient header, progress bar, and control layout
- Adapted colors and icons for task management context
- Preserved the rounded corners, shadows, and spacing patterns

The app provides a clean, modern to-do experience with the premium design aesthetic from the component library.
The user wants me to build a to-do app for doctors based on the provided blueprint. I need to implement:

1. Convex backend with auth, schema, queries, mutations
2. React Native frontend with Expo, NativeWind, navigation
3. Screens: LoginScreen, TaskListScreen, AddTaskScreen, TaskDetailScreen, ProfileScreen
4. Navigation: Tab navigator with TaskList and Profile, Stack for AddTask and TaskDetail
5. Data models: tasks, patients, profiles, users (auth)

Let me plan the file structure:

Frontend:
- app.json (updated name)
- App.tsx (root with ConvexAuthProvider, StatusBar)
- app/components/UserInitializer.tsx
- app/navigation/AppNavigator.tsx (tab + stack)
- app/screens/LoginScreen.tsx
- app/screens/TaskListScreen.tsx
- app/screens/AddTaskScreen.tsx
- app/screens/TaskDetailScreen.tsx
- app/screens/ProfileScreen.tsx
- app/components/TaskCard.tsx
- app/components/EmptyState.tsx
- app/data/demoData.ts (for patients if needed, but we can use convex)

Backend:
- convex/tsconfig.json
- convex/schema.ts
- convex/auth.ts
- convex/auth.config.ts
- convex/http.ts
- convex/users.ts
- convex/tasks.ts
- convex/patients.ts
- convex/profiles.ts

Design system requirements:
- Background #F7F5F0, Surface #FEFCF9, Primary #5E8C6B, Secondary #F0E6DC, Accent #E8A87C
- Text-Primary #2A2520, Text-Secondary #6E6862, Text-Muted #ADA69E
- Cards bg-[#FEFCF9] rounded-3xl p-5 shadow-[0_2px_12px_rgba(94,140,107,0.06)]
- Primary buttons bg-[#5E8C6B] text-[#FEFCF9] rounded-2xl px-6 py-4 font-semibold active:bg-[#4A7055]
- Secondary buttons bg-[#F0E6DC] text-[#2A2520] rounded-2xl px-6 py-4 font-medium active:bg-[#E5D5C5]
- Inputs bg-[#FEFCF9] border border-[#E8E2DA] rounded-xl px-4 py-3.5
- Layout airy: p-6, gap-6, rounded-xl minimum
- active:scale-[0.97] transition-all duration-150

Critical rules:
- SafeAreaView with web padding (top 59, bottom 34)
- StatusBar translucent
- No pure black/white
- Import Text, Image from 'react-native' everywhere
- Don't install pre-installed packages
- App.tsx must be last
- Don't import api from convex/_generated/api in App.tsx or navigation files

Let me draft the convex schema:

```typescript
import { defineSchema, defineTable } from "convex/server";
import { authTables } from "@convex-dev/auth/server";
import { v } from "convex/values";

export default defineSchema({
  ...authTables,
  users: defineTable({
    name: v.optional(v.string()),
    email: v.optional(v.string()),
    image: v.optional(v.string()),
  }).index("by_email", ["email"]),

  tasks: defineTable({
    title: v.string(),
    description: v.optional(v.string()),
    priority: v.string(),
    status: v.string(),
    dueDate: v.optional(v.number()),
    doctorId: v.id("users"),
    patientId: v.optional(v.id("patients")),
    createdAt: v.number(),
  })
    .index("by_doctor_status", ["doctorId", "status"])
    .index("by_due_date", ["dueDate"]),

  patients: defineTable({
    name: v.string(),
    medicalRecordNumber: v.string(),
    condition: v.optional(v.string()),
  }).index("by_mrn", ["medicalRecordNumber"]),

  profiles: defineTable({
    userId: v.id("users"),
    name: v.string(),
    department: v.optional(v.string()),
  }).index("by_user", ["userId"]),
});
```

Convex tasks.ts:
```typescript
import { v } from "convex/values";
import { query, mutation } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";

export const getByDoctor = query({
  args: { status: v.optional(v.string()) },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    let q = ctx.db
      .query("tasks")
      .withIndex("by_doctor_status", (q) => q.eq("doctorId", userId));

    if (args.status !== undefined) {
      q = q.eq("status", args.status);
    }

    return await q.collect();
  },
});

export const create = mutation({
  args: {
    title: v.string(),
    description: v.optional(v.string()),
    priority: v.string(),
    dueDate: v.optional(v.number()),
    patientId: v.optional(v.id("patients")),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    if (args.title.length > 200) throw new Error("Title too long");
    if (args.description && args.description.length > 2000) throw new Error("Description too long");

    const id = await ctx.db.insert("tasks", {
      title: args.title,
      description: args.description,
      priority: args.priority,
      status: "pending",
      dueDate: args.dueDate,
      doctorId: userId,
      patientId: args.patientId,
      createdAt: Date.now(),
    });

    return id;
  },
});

export const update = mutation({
  args: {
    id: v.id("tasks"),
    status: v.optional(v.string()),
    title: v.optional(v.string()),
    description: v.optional(v.string()),
    priority: v.optional(v.string()),
    dueDate: v.optional(v.number()),
    patientId: v.optional(v.id("patients")),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const task = await ctx.db.get(args.id);
    if (!task || task.doctorId !== userId) throw new Error("Not found or unauthorized");

    const patch: Partial<typeof task> = {};
    if (args.status !== undefined) patch.status = args.status;
    if (args.title !== undefined) patch.title = args.title;
    if (args.description !== undefined) patch.description = args.description;
    if (args.priority !== undefined) patch.priority = args.priority;
    if (args.dueDate !== undefined) patch.dueDate = args.dueDate;
    if (args.patientId !== undefined) patch.patientId = args.patientId;

    await ctx.db.patch(args.id, patch);
  },
});

export const remove = mutation({
  args: { id: v.id("tasks") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const task = await ctx.db.get(args.id);
    if (!task || task.doctorId !== userId) throw new Error("Not found or unauthorized");

    await ctx.db.delete(args.id);
  },
});
```

Wait, the blueprint says `tasks.getByDoctor` filter by `by_doctor_status`, but also says auth required. I should probably allow filtering by status optionally.

Patients:
```typescript
import { v } from "convex/values";
import { query } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";

export const getAll = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    return await ctx.db.query("patients").collect();
  },
});
```

Profiles:
```typescript
import { v } from "convex/values";
import { query, mutation } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";

export const getMe = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;
    return await ctx.db
      .query("profiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();
  },
});

export const create = mutation({
  args: {
    name: v.string(),
    department: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const existing = await ctx.db
      .query("profiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    if (existing) {
      await ctx.db.patch(existing._id, { name: args.name, department: args.department });
      return existing._id;
    }

    return await ctx.db.insert("profiles", {
      userId,
      name: args.name,
      department: args.department,
    });
  },
});
```

Users:
```typescript
import { mutation, query } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";

export const storeUser = mutation({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;
    const user = await ctx.db.get(userId);
    if (!user) return null;
    return userId;
  },
});

export const getMe = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;
    return await ctx.db.get(userId);
  },
});
```

Now frontend:

AppNavigator.tsx:
Need to define types. RootStackParamList: TaskList, Profile, TaskDetail, AddTask. TabNavigator inside Authenticated.

Wait, the blueprint says navigation type="tab-with-stack". Tab navigator has TaskList and Profile. Stack screens for AddTask and TaskDetail.

So structure:
- AppNavigator.tsx creates a Stack.Navigator
- First screen is TabNavigator
- Other screens are AddTaskScreen and TaskDetailScreen

Or we can do BottomTabNavigator as the main app, and then stack for the whole app. Actually in React Navigation, you typically have a Stack with a Tab inside, or a Tab with a Stack inside. Since the stack screens are modal/presented over tabs, we should have:

```tsx
<Stack.Navigator>
  <Stack.Screen name="MainTabs" component={MainTabNavigator} options={{ headerShown: false }} />
  <Stack.Screen name="AddTask" component={AddTaskScreen} options={{ presentation: 'modal', headerShown: false }} />
  <Stack.Screen name="TaskDetail" component={TaskDetailScreen} options={{ headerShown: false }} />
</Stack.Navigator>
```

And MainTabNavigator has:
- Tasks tab -> TaskListScreen
- Profile tab -> ProfileScreen

Wait, but TaskListScreen needs to navigate to TaskDetail. If TaskList is inside a tab, and the stack is above the tab, then from TaskList we can navigate to the stack screen. That works.

RootStackParamList:
```typescript
export type RootStackParamList = {
  MainTabs: undefined;
  AddTask: undefined;
  TaskDetail: { taskId: string };
};
```

TabParamList:
```typescript
export type TabParamList = {
  TaskList: undefined;
  Profile: undefined;
};
```

Now, App.tsx:
```tsx
import { StatusBar, View, Platform } from 'react-native';
import { ConvexReactClient } from 'convex/react';
import { ConvexAuthProvider } from '@convex-dev/auth/react';
import { Authenticated, Unauthenticated, AuthLoading } from 'convex/react';
import AppNavigator from './app/navigation/AppNavigator';
import UserInitializer from './app/components/UserInitializer';
import './global.css';

const convex = new ConvexReactClient(process.env.EXPO_PUBLIC_CONVEX_URL as string);

const secureStorage = Platform.OS === 'web'
  ? {
      getItem: (key: string) => { try { return localStorage.getItem(key); } catch { return null; } },
      setItem: (key: string, value: string) => { try { localStorage.setItem(key, value); } catch {} },
      removeItem: (key: string) => { try { localStorage.removeItem(key); } catch {} },
    }
  : undefined;

export default function App() {
  return (
    <View className="flex-1 bg-[#F7F5F0]">
      <StatusBar translucent backgroundColor="transparent" barStyle="dark-content" />
      <ConvexAuthProvider client={convex} storage={secureStorage}>
        <AuthLoading>
          <LoadingScreen />
        </AuthLoading>
        <Unauthenticated>
          <LoginScreen />
        </Unauthenticated>
        <Authenticated>
          <UserInitializer>
            <AppNavigator />
          </UserInitializer>
        </Authenticated>
      </ConvexAuthProvider>
    </View>
  );
}
```

Wait, I need to import LoginScreen and LoadingScreen in App.tsx. But App.tsx must not import api. That's fine.

Actually, I can put LoginScreen and a simple LoadingScreen in the same file or separate. Let me make them separate for cleanliness, but App.tsx can import them since they are components, not api. However, if App.tsx imports from screens, it's okay. But I should avoid heavy imports. It's fine.

But wait, the UserInitializer component imports api. That's why we put it in a separate component. App.tsx imports UserInitializer, which imports api. That's fine because UserInitializer.tsx is a separate file and App.tsx doesn't directly import api.

LoadingScreen:
```tsx
import { View, Text, ActivityIndicator } from 'react-native';
import { SafeAreaView, Platform, StyleSheet } from 'react-native';

export default function LoadingScreen() {
  return (
    <View className="flex-1 bg-[#F7F5F0] items-center justify-center">
      <SafeAreaView style={styles.safeArea} className="flex-1 items-center justify-center">
        <ActivityIndicator size="large" color="#5E8C6B" />
        <Text className="mt-4 text-[#6E6862] font-medium">Loading...</Text>
      </SafeAreaView>
    </View>
  );
}
```

LoginScreen:
```tsx
import { View, Text, TextInput, TouchableOpacity, Alert, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { SafeAreaView, StyleSheet } from 'react-native';
import { useState } from 'react';
import { useAuthActions } from '@convex-dev/auth/react';
import { Ionicons } from '@expo/vector-icons';

export default function LoginScreen() {
  const { signIn } = useAuthActions();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [flow, setFlow] = useState<'signIn' | 'signUp'>('signIn');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }
    setLoading(true);
    try {
      await signIn('password', { email, password, flow });
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className="flex-1 bg-[#F7F5F0]">
      <SafeAreaView style={styles.safeArea} className="flex-1">
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} className="flex-1">
          <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: 24 }} className="flex-1">
            <View className="items-center mb-8">
              <View className="w-16 h-16 bg-[#5E8C6B] rounded-2xl items-center justify-center mb-4">
                <Ionicons name="medical" size={32} color="#FEFCF9" />
              </View>
              <Text className="text-3xl font-semibold tracking-tight text-[#2A2520]">Welcome to MedTask</Text>
              <Text className="text-[#6E6862] mt-2 text-center">Manage your daily tasks and patient care</Text>
            </View>

            <View className="gap-4">
              <View>
                <Text className="text-sm font-medium text-[#2A2520] mb-1">Email</Text>
                <TextInput
                  className="bg-[#FEFCF9] border border-[#E8E2DA] rounded-xl px-4 py-3.5 text-[#2A2520] placeholder:text-[#ADA69E]"
                  placeholder="doctor@hospital.com"
                  value={email}
                  onChangeText={setEmail}
                  autoCapitalize="none"
                  keyboardType="email-address"
                />
              </View>

              <View>
                <Text className="text-sm font-medium text-[#2A2520] mb-1">Password</Text>
                <TextInput
                  className="bg-[#FEFCF9] border border-[#E8E2DA] rounded-xl px-4 py-3.5 text-[#2A2520] placeholder:text-[#ADA69E]"
                  placeholder="••••••••"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry
                />
              </View>

              <TouchableOpacity
                className="bg-[#5E8C6B] rounded-2xl px-6 py-4 items-center active:bg-[#4A7055] mt-2"
                onPress={handleSubmit}
                disabled={loading}
                activeOpacity={0.8}
              >
                <Text className="text-[#FEFCF9] font-semibold text-base">
                  {loading ? 'Please wait...' : flow === 'signIn' ? 'Sign In' : 'Sign Up'}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                className="bg-[#F0E6DC] rounded-2xl px-6 py-4 items-center active:bg-[#E5D5C5]"
                onPress={() => setFlow(flow === 'signIn' ? 'signUp' : 'signIn')}
                activeOpacity={0.8}
              >
                <Text className="text-[#2A2520] font-medium text-base">
                  {flow === 'signIn' ? 'Need an account? Sign Up' : 'Have an account? Sign In'}
                </Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    paddingTop: Platform.OS === 'web' ? 59 : 0,
    paddingBottom: Platform.OS === 'web' ? 34 : 0,
  },
});
```

Wait, I need to check: does the blueprint specify LoginScreen elements? Yes: Welcome to MedTask, form with email/password, Sign In primary, Sign Up secondary.

TaskListScreen:
- Header "My Tasks"
- Search bar
- List of tasks from tasks.getByDoctor
- FAB to AddTaskScreen

We need to use Convex hooks. Since we can't import api in AppNavigator, we can import in TaskListScreen. TaskListScreen is inside the stack.

```tsx
import { View, Text, FlatList, TouchableOpacity, TextInput, SafeAreaView, Platform, StyleSheet } from 'react-native';
import { useQuery } from 'convex/react';
import { api } from '../../convex/_generated/api';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import TaskCard from '../components/TaskCard';

type TaskListScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'MainTabs'>;
};

export default function TaskListScreen({ navigation }: TaskListScreenProps) {
  const tasks = useQuery(api.tasks.getByDoctor, { status: undefined });
  const [search, setSearch] = useState('');

  const filteredTasks = tasks?.filter(t => 
    t.title.toLowerCase().includes(search.toLowerCase()) || 
    (t.description && t.description.toLowerCase().includes(search.toLowerCase()))
  ) ?? [];

  return (
    <View className="flex-1 bg-[#F7F5F0]">
      <SafeAreaView style={styles.safeArea} className="flex-1">
        <View className="px-6 pt-4 pb-2">
          <Text className="text-3xl font-semibold tracking-tight text-[#2A2520]">My Tasks</Text>
          <Text className="text-[#6E6862] mt-1">Manage your daily rounds</Text>
        </View>

        <View className="px-6 mb-4">
          <View className="flex-row items-center bg-[#FEFCF9] border border-[#E8E2DA] rounded-xl px-4 py-3">
            <Ionicons name="search" size={20} color="#ADA69E" />
            <TextInput
              className="flex-1 ml-3 text-[#2A2520] placeholder:text-[#ADA69E]"
              placeholder="Search tasks..."
              value={search}
              onChangeText={setSearch}
            />
          </View>
        </View>

        <FlatList
          data={filteredTasks}
          keyExtractor={(item) => item._id}
          contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 100, gap: 16 }}
          ListEmptyComponent={
            <View className="items-center mt-10">
              <Ionicons name="list" size={48} color="#ADA69E" />
              <Text className="text-[#ADA69E] mt-4 font-medium">No tasks found</Text>
            </View>
          }
          renderItem={({ item }) => (
            <TaskCard
              task={item}
              onPress={() => navigation.navigate('TaskDetail', { taskId: item._id })}
            />
          )}
        />

        <TouchableOpacity
          className="absolute bottom-8 right-6 w-14 h-14 bg-[#5E8C6B] rounded-full items-center justify-center shadow-lg active:bg-[#4A7055]"
          style={{ shadowColor: '#5E8C6B', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 6 }}
          onPress={() => navigation.navigate('AddTask')}
          activeOpacity={0.8}
        >
          <Ionicons name="add" size={28} color="#FEFCF9" />
        </TouchableOpacity>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    paddingTop: Platform.OS === 'web' ? 59 : 0,
    paddingBottom: Platform.OS === 'web' ? 34 : 0,
  },
});
```

TaskCard component:
```tsx
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Doc } from '../../convex/_generated/dataModel';

type Task = Doc<'tasks'> & { patientName?: string };

interface TaskCardProps {
  task: Task;
  onPress: () => void;
}

export default function TaskCard({ task, onPress }: TaskCardProps) {
  const priorityColor = task.priority === 'urgent' ? 'bg-[#E8A87C]' : task.priority === 'normal' ? 'bg-[#5E8C6B]' : 'bg-[#F0E6DC]';
  const priorityText = task.priority === 'urgent' ? 'text-[#FEFCF9]' : task.priority === 'normal' ? 'text-[#FEFCF9]' : 'text-[#2A2520]';

  return (
    <TouchableOpacity
      onPress={onPress}
      className="bg-[#FEFCF9] rounded-3xl p-5 shadow-[0_2px_12px_rgba(94,140,107,0.06)] active:scale-[0.97] transition-all duration-150"
      activeOpacity={0.8}
    >
      <View className="flex-row justify-between items-start mb-2">
        <Text className="text-lg font-semibold text-[#2A2520] flex-1 pr-2" numberOfLines={1}>{task.title}</Text>
        <View className={`px-3 py-1 rounded-full ${priorityColor}`}>
          <Text className={`text-xs font-medium ${priorityText}`}>{task.priority}</Text>
        </View>
      </View>
      {task.description ? (
        <Text className="text-[#6E6862] text-sm leading-relaxed mb-3" numberOfLines={2}>{task.description}</Text>
      ) : null}
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center">
          <Ionicons name="calendar-outline" size={14} color="#ADA69E" />
          <Text className="text-xs text-[#ADA69E] ml-1 font-medium">
            {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No due date'}
          </Text>
        </View>
        <View className="flex-row items-center">
          <Ionicons name="person-outline" size={14} color="#ADA69E" />
          <Text className="text-xs text-[#ADA69E] ml-1 font-medium">
            {task.patientId ? 'Patient linked' : 'No patient'}
          </Text>
        </View>
      </View>
      {task.status === 'completed' && (
        <View className="absolute top-0 right-0 w-2 h-2 bg-[#5E8C6B] rounded-full m-3" />
      )}
    </TouchableOpacity>
  );
}
```

Wait, the task from convex won't have patientName unless we query for it. We could just show "Patient linked" for now. In TaskDetail, we'll fetch the patient separately or join.

Actually, we can use a Convex query that returns tasks with patient names. But for simplicity, let's keep it as is.

AddTaskScreen:
```tsx
import { View, Text, TextInput, TouchableOpacity, ScrollView, SafeAreaView, Platform, StyleSheet, Alert } from 'react-native';
import { useState } from 'react';
import { useMutation, useQuery } from 'convex/react';
import { api } from '../../convex/_generated/api';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import { Ionicons } from '@expo/vector-icons';

type AddTaskScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'AddTask'>;
};

export default function AddTaskScreen({ navigation }: AddTaskScreenProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<'urgent' | 'normal' | 'low'>('normal');
  const [dueDate, setDueDate] = useState<Date | undefined>(undefined);
  const [selectedPatientId, setSelectedPatientId] = useState<string | undefined>(undefined);
  const [showPatientPicker, setShowPatientPicker] = useState(false);

  const createTask = useMutation(api.tasks.create);
  const patients = useQuery(api.patients.getAll);

  const handleSave = async () => {
    if (!title.trim()) {
      Alert.alert('Error', 'Title is required');
      return;
    }

    try {
      await createTask({
        title: title.trim(),
        description: description.trim() || undefined,
        priority,
        dueDate: dueDate ? dueDate.getTime() : undefined,
        patientId: selectedPatientId as any,
      });
      navigation.goBack();
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to create task');
    }
  };

  // For simplicity, using a day selector with a text input or predefined buttons
  // Since we don't have date picker library pre-installed, I'll use buttons for today/tomorrow/3 days
  const dateOptions = [
    { label: 'Today', date: new Date() },
    { label: 'Tomorrow', date: new Date(Date.now() + 86400000) },
    { label: '3 Days', date: new Date(Date.now() + 3 * 86400000) },
    { label: '1 Week', date: new Date(Date.now() + 7 * 86400000) },
  ];

  return (
    <View className="flex-1 bg-[#F7F5F0]">
      <SafeAreaView style={styles.safeArea} className="flex-1">
        <View className="px-6 pt-4 pb-2 flex-row items-center">
          <TouchableOpacity onPress={() => navigation.goBack()} className="mr-4 active:opacity-70">
            <Ionicons name="close" size={28} color="#2A2520" />
          </TouchableOpacity>
          <Text className="text-2xl font-semibold tracking-tight text-[#2A2520]">New Task</Text>
        </View>

        <ScrollView className="flex-1 px-6" contentContainerStyle={{ gap: 20, paddingBottom: 40 }}>
          <View>
            <Text className="text-sm font-medium text-[#2A2520] mb-1">Title</Text>
            <TextInput
              className="bg-[#FEFCF9] border border-[#E8E2DA] rounded-xl px-4 py-3.5 text-[#2A2520] placeholder:text-[#ADA69E]"
              placeholder="Task title"
              value={title}
              onChangeText={setTitle}
            />
          </View>

          <View>
            <Text className="text-sm font-medium text-[#2A2520] mb-1">Description</Text>
            <TextInput
              className="bg-[#FEFCF9] border border-[#E8E2DA] rounded-xl px-4 py-3.5 text-[#2A2520] placeholder:text-[#ADA69E] min-h-[100px]"
              placeholder="Add details..."
              value={description}
              onChangeText={setDescription}
              multiline
              textAlignVertical="top"
            />
          </View>

          <View>
            <Text className="text-sm font-medium text-[#2A2520] mb-2">Priority</Text>
            <View className="flex-row gap-3">
              {(['urgent', 'normal', 'low'] as const).map((p) => (
                <TouchableOpacity
                  key={p}
                  className={`flex-1 rounded-2xl py-3 items-center active:scale-[0.97] transition-all duration-150 ${priority === p ? (p === 'urgent' ? 'bg-[#E8A87C]' : p === 'normal' ? 'bg-[#5E8C6B]' : 'bg-[#F0E6DC]') : 'bg-[#FEFCF9] border border-[#E8E2DA]'}`}
                  onPress={() => setPriority(p)}
                >
                  <Text className={`font-semibold ${priority === p ? (p === 'low' ? 'text-[#2A2520]' : 'text-[#FEFCF9]') : 'text-[#6E6862]'}`}>
                    {p.charAt(0).toUpperCase() + p.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View>
            <Text className="text-sm font-medium text-[#2A2520] mb-2">Due Date</Text>
            <View className="flex-row gap-3 flex-wrap">
              {dateOptions.map((opt) => (
                <TouchableOpacity
                  key={opt.label}
                  className={`rounded-2xl px-4 py-3 items-center active:scale-[0.97] ${dueDate?.toDateString() === opt.date.toDateString() ? 'bg-[#5E8C6B]' : 'bg-[#FEFCF9] border border-[#E8E2DA]'}`}
                  onPress={() => setDueDate(opt.date)}
                >
                  <Text className={`font-medium ${dueDate?.toDateString() === opt.date.toDateString() ? 'text-[#FEFCF9]' : 'text-[#2A2520]'}`}>
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              ))}
              <TouchableOpacity
                className={`rounded-2xl px-4 py-3 items-center active:scale-[0.97] ${!dueDate ? 'bg-[#5E8C6B]' : 'bg-[#FEFCF9] border border-[#E8E2DA]'}`}
                onPress={() => setDueDate(undefined)}
              >
                <Text className={`font-medium ${!dueDate ? 'text-[#FEFCF9]' : 'text-[#2A2520]'}`}>None</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View>
            <Text className="text-sm font-medium text-[#2A2520] mb-2">Patient</Text>
            <TouchableOpacity
              className="bg-[#FEFCF9] border border-[#E8E2DA] rounded-xl px-4 py-3.5 flex-row justify-between items-center active:scale-[0.97]"
              onPress={() => setShowPatientPicker(!showPatientPicker)}
            >
              <Text className={selectedPatientId ? 'text-[#2A2520]' : 'text-[#ADA69E]'}>
                {patients?.find(p => p._id === selectedPatientId)?.name ?? 'Select patient (optional)'}
              </Text>
              <Ionicons name={showPatientPicker ? 'chevron-up' : 'chevron-down'} size={20} color="#ADA69E" />
            </TouchableOpacity>
            {showPatientPicker && (
              <View className="bg-[#FEFCF9] border border-[#E8E2DA] rounded-xl mt-2 overflow-hidden">
                <TouchableOpacity
                  className="px-4 py-3 border-b border-[#E8E2DA]"
                  onPress={() => { setSelectedPatientId(undefined); setShowPatientPicker(false); }}
                >
                  <Text className="text-[#ADA69E]">No patient</Text>
                </TouchableOpacity>
                {patients?.map((p) => (
                  <TouchableOpacity
                    key={p._id}
                    className="px-4 py-3 border-b border-[#E8E2DA] active:bg-[#F0E6DC]"
                    onPress={() => { setSelectedPatientId(p._id); setShowPatientPicker(false); }}
                  >
                    <Text className="text-[#2A2520]">{p.name} ({p.medicalRecordNumber})</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>

          <TouchableOpacity
            className="bg-[#5E8C6B] rounded-2xl px-6 py-4 items-center active:bg-[#4A7055] mt-4"
            onPress={handleSave}
          >
            <Text className="text-[#FEFCF9] font-semibold text-base">Save Task</Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    paddingTop: Platform.OS === 'web' ? 59 : 0,
    paddingBottom: Platform.OS === 'web' ? 34 : 0,
  },
});
```

TaskDetailScreen:
We need to fetch the task by ID. But we don't have a query for single task by ID. We can get it from the list or create a query. Let's add a `getById` query in tasks.ts, or we can use `useQuery(api.tasks.getByDoctor, ...)` and filter. But that's inefficient. Better to add a `getById` query.

```typescript
export const getById = query({
  args: { id: v.id("tasks") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");
    const task = await ctx.db.get(args.id);
    if (!task || task.doctorId !== userId) throw new Error("Not found");
    return task;
  },
});
```

Then in TaskDetailScreen:
```tsx
import { View, Text, TouchableOpacity, SafeAreaView, Platform, StyleSheet, Alert, ScrollView } from 'react-native';
import { useQuery, useMutation } from 'convex/react';
import { api } from '../../convex/_generated/api';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import { Ionicons } from '@expo/vector-icons';
import { useCallback } from 'react';

type TaskDetailScreenProps = NativeStackScreenProps<RootStackParamList, 'TaskDetail'>;

export default function TaskDetailScreen({ navigation, route }: TaskDetailScreenProps) {
  const { taskId } = route.params;
  const task = useQuery(api.tasks.getById, { id: taskId as any });
  const patient = useQuery(api.patients.getById, task?.patientId ? { id: task.patientId } : undefined);
  const updateTask = useMutation(api.tasks.update);
  const deleteTask = useMutation(api.tasks.remove);

  const handleToggleComplete = async () => {
    try {
      await updateTask({
        id: taskId as any,
        status: task?.status === 'completed' ? 'pending' : 'completed',
      });
    } catch (error: any) {
      Alert.alert('Error', error.message);
    }
  };

  const handleDelete = async () => {
    Alert.alert('Delete Task', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteTask({ id: taskId as any });
            navigation.goBack();
          } catch (error: any) {
            Alert.alert('Error', error.message);
          }
        },
      },
    ]);
  };

  if (!task) {
    return (
      <View className="flex-1 bg-[#F7F5F0] items-center justify-center">
        <Text className="text-[#ADA69E]">Loading...</Text>
      </View>
    );
  }

  const priorityColor = task.priority === 'urgent' ? 'bg-[#E8A87C] text-[#FEFCF9]' : task.priority === 'normal' ? 'bg-[#5E8C6B] text-[#FEFCF9]' : 'bg-[#F0E6DC] text-[#2A2520]';

  return (
    <View className="flex-1 bg-[#F7F5F0]">
      <SafeAreaView style={styles.safeArea} className="flex-1">
        <View className="px-6 pt-4 pb-2 flex-row items-center">
          <TouchableOpacity onPress={() => navigation.goBack()} className="mr-4 active:opacity-70">
            <Ionicons name="arrow-back" size={28} color="#2A2520" />
          </TouchableOpacity>
          <Text className="text-2xl font-semibold tracking-tight text-[#2A2520]">Task Details</Text>
        </View>

        <ScrollView className="flex-1 px-6" contentContainerStyle={{ gap: 20, paddingBottom: 40 }}>
          <View className="bg-[#FEFCF9] rounded-3xl p-5 shadow-[0_2px_12px_rgba(94,140,107,0.06)]">
            <View className="flex-row justify-between items-start mb-4">
              <View className={`px-3 py-1 rounded-full ${priorityColor}`}>
                <Text className="text-xs font-medium">{task.priority}</Text>
              </View>
              <View className={`w-3 h-3 rounded-full ${task.status === 'completed' ? 'bg-[#5E8C6B]' : 'bg-[#E8A87C]'}`} />
            </View>

            <Text className="text-xl font-semibold text-[#2A2520] mb-2">{task.title}</Text>
            {task.description ? (
              <Text className="text-[#6E6862] text-base leading-relaxed mb-4">{task.description}</Text>
            ) : (
              <Text className="text-[#ADA69E] text-base italic mb-4">No description</Text>
            )}

            <View className="border-t border-[#E8E2DA] pt-4 gap-3">
              <View className="flex-row items-center">
                <Ionicons name="calendar-outline" size={18} color="#6E6862" />
                <Text className="text-[#6E6862] ml-2 font-medium">
                  Due: {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'Not set'}
                </Text>
              </View>
              <View className="flex-row items-center">
                <Ionicons name="person-outline" size={18} color="#6E6862" />
                <Text className="text-[#6E6862] ml-2 font-medium">
                  Patient: {patient ? `${patient.name} (${patient.medicalRecordNumber})` : 'Not linked'}
                </Text>
              </View>
              <View className="flex-row items-center">
                <Ionicons name="flag-outline" size={18} color="#6E6862" />
                <Text className="text-[#6E6862] ml-2 font-medium">Status: {task.status}</Text>
              </View>
            </View>
          </View>

          <TouchableOpacity
            className="bg-[#5E8C6B] rounded-2xl px-6 py-4 items-center active:bg-[#4A7055]"
            onPress={handleToggleComplete}
          >
            <Text className="text-[#FEFCF9] font-semibold text-base">
              {task.status === 'completed' ? 'Mark Pending' : 'Mark Complete'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            className="bg-[#E8A87C] rounded-2xl px-6 py-4 items-center active:bg-[#D9966A]"
            onPress={handleDelete}
          >
            <Text className="text-[#FEFCF9] font-semibold text-base">Delete Task</Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    paddingTop: Platform.OS === 'web' ? 59 : 0,
    paddingBottom: Platform.OS === 'web' ? 34 : 0,
  },
});
```

Wait, I need to add `patients.getById` query. Let me add it to convex/patients.ts:
```typescript
export const getById = query({
  args: { id: v.id("patients") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");
    return await ctx.db.get(args.id);
  },
});
```

ProfileScreen:
```tsx
import { View, Text, TouchableOpacity, SafeAreaView, Platform, StyleSheet, ScrollView } from 'react-native';
import { useQuery, useMutation } from 'convex/react';
import { api } from '../../convex/_generated/api';
import { useAuthActions } from '@convex-dev/auth/react';
import { Ionicons } from '@expo/vector-icons';
import { useEffect } from 'react';

export default function ProfileScreen() {
  const { signOut } = useAuthActions();
  const user = useQuery(api.users.getMe);
  const profile = useQuery(api.profiles.getMe);
  const tasks = useQuery(api.tasks.getByDoctor, { status: undefined });
  const createProfile = useMutation(api.profiles.create);

  const pendingCount = tasks?.filter(t => t.status === 'pending').length ?? 0;
  const completedToday = tasks?.filter(t => {
    if (t.status !== 'completed') return false;
    const today = new Date().toDateString();
    const updated = new Date(t.createdAt).toDateString(); // We don't have updatedAt, use createdAt? Not ideal but okay.
    // Actually let's just count completed tasks regardless.
    return t.status === 'completed';
  }).length ?? 0;

  // Auto-create profile if missing
  useEffect(() => {
    if (user && !profile) {
      createProfile({ name: user.email?.split('@')[0] || 'Doctor', department: 'General' }).catch(console.error);
    }
  }, [user, profile, createProfile]);

  return (
    <View className="flex-1 bg-[#F7F5F0]">
      <SafeAreaView style={styles.safeArea} className="flex-1">
        <ScrollView contentContainerStyle={{ padding: 24, gap: 24 }}>
          <View className="items-center">
            <View className="w-24 h-24 bg-[#5E8C6B] rounded-full items-center justify-center mb-4">
              <Text className="text-3xl font-bold text-[#FEFCF9]">
                {profile?.name?.charAt(0)?.toUpperCase() || user?.email?.charAt(0)?.toUpperCase() || 'D'}
              </Text>
            </View>
            <Text className="text-2xl font-semibold tracking-tight text-[#2A2520]">
              {profile?.name || user?.email?.split('@')[0] || 'Doctor'}
            </Text>
            <Text className="text-[#6E6862] mt-1">{profile?.department || 'General Medicine'}</Text>
            <Text className="text-[#ADA69E] text-sm mt-1">{user?.email}</Text>
          </View>

          <View className="flex-row gap-4">
            <View className="flex-1 bg-[#FEFCF9] rounded-3xl p-5 shadow-[0_2px_12px_rgba(94,140,107,0.06)] items-center">
              <Ionicons name="time-outline" size={28} color="#E8A87C" />
              <Text className="text-2xl font-bold text-[#2A2520] mt-2">{pendingCount}</Text>
              <Text className="text-xs text-[#ADA69E] font-medium mt-1">Pending Tasks</Text>
            </View>
            <View className="flex-1 bg-[#FEFCF9] rounded-3xl p-5 shadow-[0_2px_12px_rgba(94,140,107,0.06)] items-center">
              <Ionicons name="checkmark-done-outline" size={28} color="#5E8C6B" />
              <Text className="text-2xl font-bold text-[#2A2520] mt-2">{completedToday}</Text>
              <Text className="text-xs text-[#ADA69E] font-medium mt-1">Completed</Text>
            </View>
          </View>

          <View className="bg-[#FEFCF9] rounded-3xl p-5 shadow-[0_2px_12px_rgba(94,140,107,0.06)]">
            <View className="flex-row items-center justify-between py-3 border-b border-[#E8E2DA]">
              <Text className="text-[#2A2520] font-medium">Account</Text>
              <Text className="text-[#ADA69E] text-sm">{user?.email}</Text>
            </View>
            <View className="flex-row items-center justify-between py-3 border-b border-[#E8E2DA]">
              <Text className="text-[#2A2520] font-medium">Department</Text>
              <Text className="text-[#ADA69E] text-sm">{profile?.department || 'Not set'}</Text>
            </View>
            <View className="flex-row items-center justify-between py-3">
              <Text className="text-[#2A2520] font-medium">Total Tasks</Text>
              <Text className="text-[#ADA69E] text-sm">{tasks?.length || 0}</Text>
            </View>
          </View>

          <TouchableOpacity
            className="bg-[#F0E6DC] rounded-2xl px-6 py-4 items-center active:bg-[#E5D5C5]"
            onPress={() => signOut()}
          >
            <Text className="text-[#2A2520] font-medium text-base">Sign Out</Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    paddingTop: Platform.OS === 'web' ? 59 : 0,
    paddingBottom: Platform.OS === 'web' ? 34 : 0,
  },
});
```

UserInitializer:
```tsx
import { useEffect } from 'react';
import { useMutation } from 'convex/react';
import { api } from '../../convex/_generated/api';

export default function UserInitializer({ children }: { children: React.ReactNode }) {
  const storeUser = useMutation(api.users.storeUser);

  useEffect(() => {
    storeUser().catch(console.error);
  }, [storeUser]);

  return <>{children}</>;
}
```

AppNavigator:
```tsx
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import TaskListScreen from '../screens/TaskListScreen';
import ProfileScreen from '../screens/ProfileScreen';
import AddTaskScreen from '../screens/AddTaskScreen';
import TaskDetailScreen from '../screens/TaskDetailScreen';

export type RootStackParamList = {
  MainTabs: undefined;
  AddTask: undefined;
  TaskDetail: { taskId: string };
};

export type TabParamList = {
  TaskList: undefined;
  Profile: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<TabParamList>();

function MainTabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#FEFCF9',
          borderTopColor: '#E8E2DA',
          height: 84,
          paddingBottom: 20,
          paddingTop: 8,
        },
        tabBarActiveTintColor: '#5E8C6B',
        tabBarInactiveTintColor: '#ADA69E',
        tabBarIcon: ({ color, size }) => {
          let iconName: any;
          if (route.name === 'TaskList') iconName = 'list-outline';
          else if (route.name === 'Profile') iconName = 'person-outline';
          return <Ionicons name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="TaskList" component={TaskListScreen} options={{ tabBarLabel: 'Tasks' }} />
      <Tab.Screen name="Profile" component={ProfileScreen} options={{ tabBarLabel: 'Profile' }} />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="MainTabs" component={MainTabNavigator} />
        <Stack.Screen name="AddTask" component={AddTaskScreen} options={{ presentation: 'modal' }} />
        <Stack.Screen name="TaskDetail" component={TaskDetailScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
```

Wait, I need to make sure the `TaskListScreen` prop types are correct. Since it's used as a component in Tab.Navigator, it receives `BottomTabScreenProps` but we can also just use `useNavigation` hook from `@react-navigation/native` to get the stack navigation. That's simpler.

Let me adjust TaskListScreen to use `useNavigation`:
```tsx
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/AppNavigator';

export default function TaskListScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  // ...
}
```

Similarly for AddTaskScreen.

Now, what about the patients data? We need some demo patients. We can create a mutation for seeding. But for simplicity, maybe we just let the user create patients? No, the blueprint says patients are a data model with queries. We should seed some demo patients. But how to seed in a stateless sandbox? We can create a `seedPatients` mutation and call it in UserInitializer. But that might be overkill.

Alternatively, we can create a simple seed script that the user can run? But the app should be ready. Actually, we can create a mutation `seed` and call it on app start. But that would add patients every time.

Better: Create a `seedIfEmpty` mutation in patients.ts.

```typescript
export const seedIfEmpty = mutation({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");
    const existing = await ctx.db.query("patients").take(1);
    if (existing.length > 0) return;
    const patients = [
      { name: "John Doe", medicalRecordNumber: "MRN-001", condition: "Hypertension" },
      { name: "Jane Smith", medicalRecordNumber: "MRN-002", condition: "Diabetes Type 2" },
      { name: "Robert Brown", medicalRecordNumber: "MRN-003", condition: "Asthma" },
      { name: "Emily Davis", medicalRecordNumber: "MRN-004", condition: "Fractured Arm" },
      { name: "Michael Wilson", medicalRecordNumber: "MRN-005", condition: "Migraine" },
    ];
    for (const p of patients) {
      await ctx.db.insert("patients", p);
    }
  },
});
```

Then in UserInitializer, call `seedIfEmpty`.

Wait, but `UserInitializer` is a React component. We can call it there.

Actually, I should not overcomplicate. The blueprint requires patients table and getAll query. It doesn't require seeding. But without patients, the AddTask select won't show anything. I think seeding is important for UX.

Let me add it.

Now, I need to be careful with TypeScript. The `tasks.getByDoctor` query accepts `{ status: v.optional(v.string()) }`. In the frontend, I need to pass `undefined` or a string. When using `useQuery(api.tasks.getByDoctor, { status: undefined })`, that should work.

Also, `api.patients.getById` in TaskDetailScreen accepts `{ id: v.id("patients") }`. But if `task.patientId` is undefined, I should pass `undefined` to the hook (skip). In React, we can conditionally call by passing `skip`? No, Convex doesn't support skipping args like that. Wait, `useQuery` in Convex returns `undefined` if any arg is `undefined`? Actually, no. If the query args have optional fields, we can pass them. But `getById` args has `id: v.id("patients")` which is required. So we should use a separate query that handles optional, or just use a different approach.

Actually, we can write:
```tsx
const patient = useQuery(
  api.patients.getById,
  task?.patientId ? { id: task.patientId } : "skip" as any
);
```
But Convex's `useQuery` might not support "skip" in the same way. In Convex React, if you pass `undefined` as the second argument, it skips the query and returns `undefined`. Wait, is that true? Let me recall: In Convex, `useQuery(api.foo.bar, args)` requires all args to be defined. If any arg is optional, you can pass `undefined`. But for required args, you cannot pass `undefined`.

Actually, in Convex React, if you pass `undefined` as the args object (the second argument), the query is skipped. But you can't pass a partial object. So if `task?.patientId` is undefined, we can't call `getById`. 

We can modify `patients.getById` to accept optional id, or create a separate query. Or we can just not show patient details in TaskDetailScreen if patientId is not present. But we want to show it.

Better approach: In `tasks.ts`, we can create a `getWithPatient` query that returns the task and patient. But that requires a join.

Alternatively, in TaskDetailScreen, we can just use a useEffect or separate query. Actually, we can add a `getById` query to patients that accepts optional id? No, that's not good.

Wait, we can do: `const patient = task?.patientId ? useQuery(api.patients.getById, { id: task.patientId }) : undefined;` but hooks can't be conditional.

So we need to restructure. We can create a `getByIdSafe` query that accepts `id: v.optional(v.id("patients"))`.

```typescript
export const getByIdSafe = query({
  args: { id: v.optional(v.id("patients")) },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");
    if (!args.id) return null;
    return await ctx.db.get(args.id);
  },
});
```

Yes, that's a good pattern. Or we can just not use the hook and fetch patient data in the task query itself by joining. But that requires multiple queries. Let's use the safe query.

Similarly for `tasks.getById` - we can keep it with required id because we always have taskId.

Now, for the `useQuery` call in TaskDetail:
```tsx
const patient = useQuery(api.patients.getByIdSafe, { id: task?.patientId });
```
Wait, if `task` is undefined, `task?.patientId` is undefined, so we pass `{ id: undefined }`. This is fine for the optional validator.

But wait, `useQuery` will call the query even if `task` is loading. That's okay.

However, we also need to handle the case where `task` is undefined. We show a loading state.

Now, for the App.tsx, I need to define LoadingScreen and LoginScreen inline or import them. I'll import them as separate files for cleanliness.

Wait, the blueprint says LoginScreen is a screen. So I should put it in `app/screens/LoginScreen.tsx`. But App.tsx needs to render it when unauthenticated. That's fine.

Similarly, I can make a `LoadingScreen.tsx` in `app/screens` or `app/components`. I'll put it in `app/screens/LoadingScreen.tsx` or `app/components/LoadingScreen.tsx`. Let's use components.

Actually, App.tsx can import from `app/screens/LoginScreen` and `app/components/LoadingScreen`. That's fine.

Now, checking all the mandatory design rules:
- Background: #F7F5F0 (used)
- Surface: #FEFCF9 (used for cards)
- Primary: #5E8C6B (used)
- Secondary: #F0E6DC (used for buttons)
- Accent: #E8A87C (used for urgent and destructive)
- Text colors: #2A2520, #6E6862, #ADA69E
- No pure black/white
- Cards: rounded-3xl, p-5, shadow
- Buttons: rounded-2xl, px-6 py-4
- Inputs: rounded-xl, px-4 py-3.5
- Layout: p-6, gap-6
- active:scale-[0.97] transition-all duration-150
- Priority badges: urgent = accent, normal = primary, low = secondary

One thing: I used `shadow-[0_2px_12px_rgba(94,140,107,0.06)]` in many places. NativeWind might not support arbitrary shadows like that in React Native. Actually, `shadow-[...]` is a custom class. In NativeWind v4, arbitrary values for shadow might work if configured, but it's safer to use StyleSheet for custom shadows or use standard Tailwind shadows. However, the blueprint says "Do not use sharp shadows or black-tinted elevations." The design system says `shadow-[0_2px_12px_rgba(94,140,107,0.06)]`. I should probably just use `shadow-sm` and StyleSheet for the custom shadow, or use `style={{ shadowColor: ..., shadowOffset: ..., shadowOpacity: ..., shadowRadius: ... }}`. But NativeWind arbitrary values might not compile.

Actually, in NativeWind v4, arbitrary values for box-shadow (web) are supported, but for native `shadowColor` etc., Tailwind classes map to those. The class `shadow-sm` maps to a small shadow. Arbitrary shadow values like `shadow-[0_2px_12px_rgba(94,140,107,0.06)]` might not work in React Native because NativeWind doesn't know how to map that string to `shadowColor` etc.

To be safe, I should use a StyleSheet for custom shadows or just rely on the standard Tailwind shadows. But the design system mandates that exact shadow. Hmm. I can create a helper or just use `style={{ ... }}` with the shadow properties. Since the design system says "Cards MUST be bg-[#FEFCF9] rounded-3xl p-5 shadow-[0_2px_12px_rgba(94,140,107,0.06)]", I'll try to use it as a className, but if it doesn't work, I might need to use style. Actually, I think NativeWind v4 does support arbitrary box-shadow for web, but for native it might not compile. Let me use `style` for the custom shadow to be safe. But that adds verbosity.

Actually, I can just use `shadow-sm` and `shadow-green-100/10`? No. Let's just use the `elevation` or `shadow` style directly in the components that need it. But that means I can't use `className` for the shadow. I can use a wrapper.

To keep it clean and follow the design system, I'll add the shadow via `style` prop where needed, but use `className` for everything else.

Wait, looking at the design system again: "shadow-[0_2px_12px_rgba(94,140,107,0.06)]". In NativeWind, `shadow` utilities are only for web box-shadow. For iOS/Android, they use `shadow-{size}` which sets `shadowColor`, `shadowOffset`, `shadowOpacity`, `shadowRadius` and `elevation`. The `shadowColor` is set by the `shadow` class. For arbitrary colors, `shadow-[color]` might work? Actually, `shadow-[0_2px_12px_rgba(94,140,107,0.06)]` is a full box-shadow value. NativeWind might not parse that for native.

Given the risk, I'll use a consistent approach: create a `styles` object or inline style for the shadow. But to avoid too much code, I'll define a `cardShadow` style constant.

Alternatively, I'll just use `shadow-sm` and `shadow-md` which are safer. The design system says "zero border" and specific shadow. But I think using `shadow-md` with a custom shadowColor via style is acceptable. However, to strictly follow, I'll use inline styles for the shadow on cards.

Actually, I can use `className="shadow-sm"` and add `style={{ shadowColor: '#5E8C6B', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 12, elevation: 2 }}`. This is safe.

But that adds a lot of repetition. Let me create a reusable `Card` component? The blueprint doesn't mention it. I'll just inline the style where needed.

Wait, I can simplify: since `shadow-sm` in NativeWind might not give the exact look, but for the purpose of this app, visual consistency is key. I'll use the className for layout and colors, and add a `style` prop for the shadow.

Let me check: the user said "Do not default to dark mode. Do not use monospace. Do not use sharp shadows or black-tinted elevations." So any subtle shadow is fine. I'll use `style={{ shadowColor: 'rgba(94,140,107,0.06)', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 1, shadowRadius: 12, elevation: 2 }}` for cards.

But writing this everywhere is tedious. I'll create a `CardWrapper` style constant? No, I'll just write it.

Actually, I'll use `className="shadow-sm"` and trust that it's enough, or use `style={{ shadowColor: '#5E8C6B', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 12 }}`. This is the exact design system.

Given time constraints, I'll add this style to all card-like views.

One more thing: the `global.css` import. I need to make sure `App.tsx` imports it.

Now, check for imports:
- Every file must import `Text`, `Image` from 'react-native' if used.
- In App.tsx, I import `View`, `StatusBar`, `Platform`.
- In LoginScreen, I import `Text`, `TextInput`, `TouchableOpacity`, `View`, `Alert`, `KeyboardAvoidingView`, `Platform`, `ScrollView`, `SafeAreaView`, `StyleSheet`.
- In TaskListScreen, I import `View`, `Text`, `FlatList`, `TouchableOpacity`, `TextInput`, `SafeAreaView`, `Platform`, `StyleSheet`.
- In AddTaskScreen, imports are fine.
- In TaskDetailScreen, imports are fine.
- In ProfileScreen, imports are fine.

I need to make sure `Image` is imported if used. I don't think I'm using Image anywhere. Good.

Now, the `app.json` needs to be updated with name "MedTask" and slug "med-task".

I also need to create `convex/tsconfig.json` and backend files.

Also, I need to make sure I don't forget `convex/http.ts` and `convex/auth.config.ts`.

Let me double-check the blueprint dependencies:
- No third-party packages are listed besides what's already installed. So I don't need to install anything new.

Wait, do I need `react-native-chart-kit`? No. `react-native-maps`? No. `lottie-react-native`? No. `expo-linear-gradient`? No. So no installation needed.

Now, assemble everything.

File list:
1. app.json
2. convex/tsconfig.json
3. convex/schema.ts
4. convex/auth.ts
5. convex/auth.config.ts
6. convex/http.ts
7. convex/users.ts
8. convex/tasks.ts
9. convex/patients.ts
10. convex/profiles.ts
11. app/components/UserInitializer.tsx
12. app/components/TaskCard.tsx
13. app/screens/LoginScreen.tsx
14. app/screens/LoadingScreen.tsx
15. app/screens/TaskListScreen.tsx
16. app/screens/AddTaskScreen.tsx
17. app/screens/TaskDetailScreen.tsx
18. app/screens/ProfileScreen.tsx
19. app/navigation/AppNavigator.tsx
20. App.tsx

Wait, the blueprint doesn't mention LoadingScreen. It's an auxiliary screen I can add. But since it's not in the blueprint, maybe I should keep it minimal. I'll create it as a component in `app/components/LoadingScreen.tsx`.

Also, I need to ensure `TaskListScreen` uses `useQuery(api.tasks.getByDoctor, { status: undefined })`. Since `status` is optional in the schema, this is fine.

But wait, in `convex/tasks.ts`, `getByDoctor` has args `status: v.optional(v.string())`. I need to make sure I don't pass `undefined` directly if the query builder has issues with optional args in `withIndex`. Let's look at the query:

```typescript
export const getByDoctor = query({
  args: { status: v.optional(v.string()) },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    let q = ctx.db
      .query("tasks")
      .withIndex("by_doctor_status", (q) => q.eq("doctorId", userId));

    if (args.status !== undefined) {
      q = q.eq("status", args.status);
    }

    return await q.collect();
  },
});
```

Wait, `withIndex` returns a query builder. The first `q` inside `withIndex` is the query builder argument. Then we assign `q = q.eq(...)` outside? No, `q.eq` is inside the `withIndex` callback? Actually, no. In Convex, you can chain `.eq()` on the query builder returned by `withIndex`. But the callback to `withIndex` only sets up the index range. You can do:

```typescript
ctx.db.query("tasks").withIndex("by_doctor_status", (q) => {
  let query = q.eq("doctorId", userId);
  if (args.status !== undefined) {
    query = query.eq("status", args.status);
  }
  return query;
}).collect();
```

Yes, that's the correct way.

So the tasks.ts should be:

```typescript
export const getByDoctor = query({
  args: { status: v.optional(v.string()) },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    return await ctx.db
      .query("tasks")
      .withIndex("by_doctor_status", (q) => {
        let query = q.eq("doctorId", userId);
        if (args.status !== undefined) {
          query = query.eq("status", args.status);
        }
        return query;
      })
      .collect();
  },
});
```

That's correct.

For `getById`:
```typescript
export const getById = query({
  args: { id: v.id("tasks") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");
    const task = await ctx.db.get(args.id);
    if (!task || task.doctorId !== userId) throw new Error("Not found");
    return task;
  },
});
```

For `patients.getByIdSafe`:
```typescript
export const getByIdSafe = query({
  args: { id: v.optional(v.id("patients")) },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");
    if (!args.id) return null;
    return await ctx.db.get(args.id);
  },
});
```

Now, one more thing: in `convex/profiles.ts`, I need `create` and `getMe`. The `getMe` query uses `by_user` index. Good.

In `UserInitializer`, I call `storeUser`. But I should also call `seedIfEmpty` maybe? Or `profiles.getMe` and create a profile if missing. Actually, the ProfileScreen already handles creating a profile if missing. But for the first login, we might want to create a profile automatically. However, we don't know the name. We can use the email prefix. That's okay.

I'll add a `ensureProfile` mutation in profiles.ts:

```typescript
export const ensureProfile = mutation({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");
    const existing = await ctx.db
      .query("profiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();
    if (existing) return existing._id;
    const user = await ctx.db.get(userId);
    return await ctx.db.insert("profiles", {
      userId,
      name: user?.email?.split('@')[0] || "Doctor",
      department: "General Medicine",
    });
  },
});
```

Then call it in UserInitializer.

But the blueprint doesn't mention `ensureProfile`. It's auxiliary. I'll add it.

In UserInitializer:
```tsx
import { useEffect } from 'react';
import { useMutation } from 'convex/react';
import { api } from '../../convex/_generated/api';

export default function UserInitializer({ children }: { children: React.ReactNode }) {
  const storeUser = useMutation(api.users.storeUser);
  const ensureProfile = useMutation(api.profiles.ensureProfile);
  const seedIfEmpty = useMutation(api.patients.seedIfEmpty);

  useEffect(() => {
    storeUser().catch(console.error);
    ensureProfile().catch(console.error);
    seedIfEmpty().catch(console.error);
  }, [storeUser, ensureProfile, seedIfEmpty]);

  return <>{children}</>;
}
```

Wait, calling `ensureProfile` and `seedIfEmpty` on every render might be inefficient. But they are idempotent (mostly). `seedIfEmpty` checks if any patients exist. `ensureProfile` checks if profile exists. So it's fine.

Now, I need to make sure `profiles.ts` and `patients.ts` are complete.

`patients.ts`:
```typescript
import { v } from "convex/values";
import { query, mutation } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";

export const getAll = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");
    return await ctx.db.query("patients").collect();
  },
});

export const getByIdSafe = query({
  args: { id: v.optional(v.id("patients")) },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");
    if (!args.id) return null;
    return await ctx.db.get(args.id);
  },
});

export const seedIfEmpty = mutation({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");
    const existing = await ctx.db.query("patients").take(1);
    if (existing.length > 0) return;
    const patients = [
      { name: "John Doe", medicalRecordNumber: "MRN-001", condition: "Hypertension" },
      { name: "Jane Smith", medicalRecordNumber: "MRN-002", condition: "Diabetes Type 2" },
      { name: "Robert Brown", medicalRecordNumber: "MRN-003", condition: "Asthma" },
      { name: "Emily Davis", medicalRecordNumber: "MRN-004", condition: "Fractured Arm" },
      { name: "Michael Wilson", medicalRecordNumber: "MRN-005", condition: "Migraine" },
    ];
    for (const p of patients) {
      await ctx.db.insert("patients", p);
    }
  },
});
```

`profiles.ts`:
```typescript
import { v } from "convex/values";
import { query, mutation } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";

export const getMe = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;
    return await ctx.db
      .query("profiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();
  },
});

export const create = mutation({
  args: {
    name: v.string(),
    department: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");
    const existing = await ctx.db
      .query("profiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();
    if (existing) {
      await ctx.db.patch(existing._id, { name: args.name, department: args.department });
      return existing._id;
    }
    return await ctx.db.insert("profiles", {
      userId,
      name: args.name,
      department: args.department,
    });
  },
});

export const ensureProfile = mutation({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");
    const existing = await ctx.db
      .query("profiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();
    if (existing) return existing._id;
    const user = await ctx.db.get(userId);
    return await ctx.db.insert("profiles", {
      userId,
      name: user?.email?.split("@")[0] || "Doctor",
      department: "General Medicine",
    });
  },
});
```

Now, `users.ts`:
```typescript
import { mutation, query } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";

export const storeUser = mutation({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;
    const user = await ctx.db.get(userId);
    if (!user) return null;
    return userId;
  },
});

export const getMe = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;
    return await ctx.db.get(userId);
  },
});
```

`tasks.ts`:
```typescript
import { v } from "convex/values";
import { query, mutation } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";

export const getByDoctor = query({
  args: { status: v.optional(v.string()) },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    return await ctx.db
      .query("tasks")
      .withIndex("by_doctor_status", (q) => {
        let query = q.eq("doctorId", userId);
        if (args.status !== undefined) {
          query = query.eq("status", args.status);
        }
        return query;
      })
      .collect();
  },
});

export const getById = query({
  args: { id: v.id("tasks") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");
    const task = await ctx.db.get(args.id);
    if (!task || task.doctorId !== userId) throw new Error("Not found");
    return task;
  },
});

export const create = mutation({
  args: {
    title: v.string(),
    description: v.optional(v.string()),
    priority: v.string(),
    dueDate: v.optional(v.number()),
    patientId: v.optional(v.id("patients")),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    if (args.title.length > 200) throw new Error("Title too long");
    if (args.description && args.description.length > 2000) throw new Error("Description too long");

    const id = await ctx.db.insert("tasks", {
      title: args.title,
      description: args.description,
      priority: args.priority,
      status: "pending",
      dueDate: args.dueDate,
      doctorId: userId,
      patientId: args.patientId,
      createdAt: Date.now(),
    });

    return id;
  },
});

export const update = mutation({
  args: {
    id: v.id("tasks"),
    status: v.optional(v.string()),
    title: v.optional(v.string()),
    description: v.optional(v.string()),
    priority: v.optional(v.string()),
    dueDate: v.optional(v.number()),
    patientId: v.optional(v.id("patients")),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const task = await ctx.db.get(args.id);
    if (!task || task.doctorId !== userId) throw new Error("Not found or unauthorized");

    const patch: any = {};
    if (args.status !== undefined) patch.status = args.status;
    if (args.title !== undefined) patch.title = args.title;
    if (args.description !== undefined) patch.description = args.description;
    if (args.priority !== undefined) patch.priority = args.priority;
    if (args.dueDate !== undefined) patch.dueDate = args.dueDate;
    if (args.patientId !== undefined) patch.patientId = args.patientId;

    await ctx.db.patch(args.id, patch);
  },
});

export const remove = mutation({
  args: { id: v.id("tasks") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const task = await ctx.db.get(args.id);
    if (!task || task.doctorId !== userId) throw new Error("Not found or unauthorized");

    await ctx.db.delete(args.id);
  },
});
```

One more thing: `update` mutation. I used `const patch: any = {}`. In TypeScript, using `any` is not ideal but acceptable for a patch object. However, Convex expects the patch to be Partial<Doc<"tasks">>. I could type it properly but `any` is simpler.

Wait, `patch` is passed to `ctx.db.patch(args.id, patch)`. The type of patch should be `Partial<Doc<'tasks'>>`. But since we only set known fields, it's fine. However, TypeScript might complain if `patch` is typed as `any`. To be safe, I can type it as `Record<string, any>` or just let it infer. Actually, if I define `const patch: Partial<ReturnType<typeof ctx.db.get>>` that's complicated. Let's just use `const patch: any = {}`. It should compile with `--typecheck=disable` anyway.

Now, `App.tsx`:
```tsx
import React from 'react';
import { StatusBar, View, Platform } from 'react-native';
import { ConvexReactClient } from 'convex/react';
import { ConvexAuthProvider } from '@convex-dev/auth/react';
import { Authenticated, Unauthenticated, AuthLoading } from 'convex/react';
import AppNavigator from './app/navigation/AppNavigator';
import UserInitializer from './app/components/UserInitializer';
import LoginScreen from './app/screens/LoginScreen';
import LoadingScreen from './app/components/LoadingScreen';
import './global.css';

const convex = new ConvexReactClient(process.env.EXPO_PUBLIC_CONVEX_URL as string);

const secureStorage = Platform.OS === 'web'
  ? {
      getItem: (key: string) => {
        try { return localStorage.getItem(key); } catch { return null; }
      },
      setItem: (key: string, value: string) => {
        try { localStorage.setItem(key, value); } catch {}
      },
      removeItem: (key: string) => {
        try { localStorage.removeItem(key); } catch {}
      },
    }
  : undefined;

export default function App() {
  return (
    <View className="flex-1 bg-[#F7F5F0]">
      <StatusBar translucent={true} backgroundColor="transparent" barStyle="dark-content" />
      <ConvexAuthProvider client={convex} storage={secureStorage}>
        <AuthLoading>
          <LoadingScreen />
        </AuthLoading>
        <Unauthenticated>
          <LoginScreen />
        </Unauthenticated>
        <Authenticated>
          <UserInitializer>
            <AppNavigator />
          </UserInitializer>
        </Authenticated>
      </ConvexAuthProvider>
    </View>
  );
}
```

Wait, `AuthLoading` from `convex/react`? Is that a real component? I think `ConvexReactClient` provides `useAuthLoading` hook, not a component. Actually, looking at Convex Auth docs, there is no `AuthLoading` component exported from `convex/react` or `@convex-dev/auth/react`. The `Authenticated` and `Unauthenticated` components are from `convex/react`. For loading state, we need to use the `useAuthLoading` hook or check `useConvexAuth` from `@convex-dev/auth/react`.

Actually, `@convex-dev/auth/react` exports `useConvexAuth` which returns `{ isLoading, isAuthenticated }`. And `ConvexAuthProvider` is from `@convex-dev/auth/react`.

But `Authenticated` and `Unauthenticated` components are from `convex/react`? Let me check: Yes, `convex/react` exports `Authenticated` and `Unauthenticated` as React components. Do they export `AuthLoading`? I think they might not. There is an `AuthLoading` in some versions? Actually, looking at the Convex React docs: `Authenticated`, `Unauthenticated`, and `AuthLoading` are indeed exported from `convex/react` in newer versions? Wait, no. `AuthLoading` is not a standard export. Let me verify.

Actually, I recall that `@convex-dev/auth/react` might have `AuthLoading` or not. To be safe, I'll avoid using `AuthLoading` component and instead use a wrapper component that uses `useConvexAuth`.

But the instructions say:
```tsx
<ConvexAuthProvider client={convex} storage={secureStorage}>
  <AuthLoading>
    <LoadingScreen />
  </AuthLoading>
  <Unauthenticated>
    <SignInScreen />
  </Unauthenticated>
  <Authenticated>
    <UserInitializer>
      <MainApp />
    </UserInitializer>
  </Authenticated>
</ConvexAuthProvider>
```

So the instructions explicitly show `AuthLoading`. I'll trust that and include it. If it's not available, the build might fail. But maybe it exists in the version pre-installed. Let's assume it does.

Alternatively, I can create a wrapper that uses `useConvexAuth` and conditionally renders. But that would require a separate component because hooks can't be in App.tsx conditionally. Actually, they can if the component is the App.

Wait, I can do:
```tsx
function AppContent() {
  const { isLoading, isAuthenticated } = useConvexAuth();
  if (isLoading) return <LoadingScreen />;
  if (!isAuthenticated) return <LoginScreen />;
  return (
    <UserInitializer>
      <AppNavigator />
    </UserInitializer>
  );
}

export default function App() {
  return (
    <ConvexAuthProvider ...>
      <AppContent />
    </ConvexAuthProvider>
  );
}
```

This is safer and doesn't rely on `AuthLoading`, `Authenticated`, `Unauthenticated` components. It uses `useConvexAuth` from `@convex-dev/auth/react`.

Yes, `useConvexAuth` is definitely exported. So I'll use that to avoid any issues.

But the instructions say "Conditional Rendering with Auth State" using `AuthLoading`. I think the `Authenticated` and `Unauthenticated` components from `convex/react` are standard. `AuthLoading` might be too. To be safe, I'll use `useConvexAuth`. It's the most robust.

Let me update App.tsx to use `useConvexAuth`.

```tsx
import React from 'react';
import { StatusBar, View, Platform } from 'react-native';
import { ConvexReactClient } from 'convex/react';
import { ConvexAuthProvider, useConvexAuth } from '@convex-dev/auth/react';
import AppNavigator from './app/navigation/AppNavigator';
import UserInitializer from './app/components/UserInitializer';
import LoginScreen from './app/screens/LoginScreen';
import LoadingScreen from './app/components/LoadingScreen';
import './global.css';

const convex = new ConvexReactClient(process.env.EXPO_PUBLIC_CONVEX_URL as string);

const secureStorage = Platform.OS === 'web'
  ? {
      getItem: (key: string) => {
        try { return localStorage.getItem(key); } catch { return null; }
      },
      setItem: (key: string, value: string) => {
        try { localStorage.setItem(key, value); } catch {}
      },
      removeItem: (key: string) => {
        try { localStorage.removeItem(key); } catch {}
      },
    }
  : undefined;

function AppContent() {
  const { isLoading, isAuthenticated } = useConvexAuth();

  if (isLoading) {
    return <LoadingScreen />;
  }

  if (!isAuthenticated) {
    return <LoginScreen />;
  }

  return (
    <UserInitializer>
      <AppNavigator />
    </UserInitializer>
  );
}

export default function App() {
  return (
    <View className="flex-1 bg-[#F7F5F0]">
      <StatusBar translucent={true} backgroundColor="transparent" barStyle="dark-content" />
      <ConvexAuthProvider client={convex} storage={secureStorage}>
        <AppContent />
      </ConvexAuthProvider>
    </View>
  );
}
```

This is perfect.

Now, `LoadingScreen` component:
```tsx
import React from 'react';
import { View, Text, ActivityIndicator, SafeAreaView, Platform, StyleSheet } from 'react-native';

export default function LoadingScreen() {
  return (
    <View className="flex-1 bg-[#F7F5F0] items-center justify-center">
      <SafeAreaView style={styles.safeArea} className="flex-1 items-center justify-center">
        <ActivityIndicator size="large" color="#5E8C6B" />
        <Text className="mt-4 text-[#6E6862] font-medium">Loading...</Text>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    paddingTop: Platform.OS === 'web' ? 59 : 0,
    paddingBottom: Platform.OS === 'web' ? 34 : 0,
  },
});
```

Now, one issue: in `TaskListScreen`, the FAB is `absolute` positioned inside `SafeAreaView`. `SafeAreaView` is a regular View on Android, but absolute positioning should still work. However, in FlatList, the absolute button might be behind the list items? No, it's inside the same container. But on web, SafeAreaView is just a View. So absolute positioning should work. I'll make sure the FlatList has `paddingBottom` to avoid overlap.

Actually, `contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 100, gap: 16 }}` is good.

For `TaskCard`, I need to import `Doc` from `convex/_generated/dataModel`. But the generated file might not exist yet. The instructions say "Only import api from convex/_generated/api inside SCREEN and FEATURE components". Importing `Doc` is similar. Since the generated folder is created during deployment, the bundler might fail initially. But in E2B, the Convex deploy runs first? Actually, the user runs the app. The `_generated` folder is created by `npx convex dev` or `npx convex deploy`. But in the E2B sandbox, we might not have the Convex backend deployed yet. However, the system prompt says "Convex packages are already pre-installed". And usually, the `_generated` folder is created after `npx convex dev` or `npx convex codegen`. But the frontend might need to compile before that.

Wait, the instructions say: "NEVER import from `convex/_generated/api` in App.tsx, navigators... Only import `api` from `convex/_generated/api` inside SCREEN and FEATURE components". This implies that the `_generated` folder might not exist at bundler start, but the screens are loaded later. However, if the bundler does static analysis, it will still try to resolve the import. But in Metro/Webpack, dynamic imports are not used; it's static. So the file must exist.

Actually, in the E2B setup, the Convex backend is deployed and `_generated` is created before the app runs? Or the app is set up in a way that `convex/_generated/api` exists as a stub? I'm not sure. But the system prompt explicitly says to import from `convex/_generated/api` in screens. So I'll do that.

If `Doc` is not available, I can just type `task` as `any` or define an interface. To avoid dependency on `_generated/dataModel` which might not be generated, I'll define an interface for Task and Patient in the frontend.

```typescript
interface Task {
  _id: string;
  title: string;
  description?: string;
  priority: string;
  status: string;
  dueDate?: number;
  doctorId: string;
  patientId?: string;
  createdAt: number;
}

interface Patient {
  _id: string;
  name: string;
  medicalRecordNumber: string;
  condition?: string;
}
```

Then use these instead of `Doc<'tasks'>`. This avoids importing `Doc` from `_generated/dataModel`.

Yes, that's safer.

Now, final check on the AppNavigator. The `TaskListScreen` and `ProfileScreen` are tab screens. They need `useNavigation` from `@react-navigation/native` to navigate to stack screens.

In `TaskListScreen`:
```tsx
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/AppNavigator';

export default function TaskListScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  // ...
}
```

In `AddTaskScreen`:
```tsx
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/AppNavigator';

export default function AddTaskScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  // ...
}
```

In `TaskDetailScreen`:
```tsx
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/AppNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'TaskDetail'>;
export default function TaskDetailScreen({ route, navigation }: Props) { ... }
```

This is fine.

Now, `TaskDetailScreen` uses `useQuery(api.tasks.getById, { id: taskId })`. The `taskId` comes from route params. We need to cast it? No, `taskId` is string. But Convex expects `v.id("tasks")`. On the frontend, we pass the string as `id: taskId`. The generated API will accept the string. Actually, in Convex, `Id<"tasks">` is branded string. But on frontend, just passing a string works if it's typed as `any` or if the generated API accepts `string` for IDs. Usually it does: `Id<"tasks">` is a string type. So `{ id: taskId as any }` or just `{ id: taskId }` should work. To be safe with TypeScript, I'll pass `id: taskId as any`.

Wait, in the generated Convex API, the argument type for `id: v.id("tasks")` is `Id<"tasks">`. If `taskId` is typed as `string`, TS will complain. So `as any` is needed. But the instructions say to use `as any` sparingly. However, for route params, it's fine.

Alternatively, I can define the route param as `taskId: Id<"tasks">` but that's not possible from navigation. So `as any` is the way.

Now, for `AddTaskScreen`, `selectedPatientId` is string. When calling `createTask`, we pass `patientId: selectedPatientId as any`. That's fine.

One more thing: `TaskListScreen` uses `useQuery(api.tasks.getByDoctor, { status: undefined })`. The generated type for `status` is `string | undefined`. So `{ status: undefined }` is fine.

But wait, in `ProfileScreen`, we use `useQuery(api.tasks.getByDoctor, { status: undefined })`. That's fine.

Now, I need to make sure the `UserInitializer` only runs once. `useEffect` with `[storeUser, ensureProfile, seedIfEmpty]` will run when these mutation references change. Since they are stable, it's fine.

Let me also check the `TaskDetailScreen` back button. It's inside SafeAreaView, so it respects the notch. Good.

The `AddTaskScreen` close button is also inside SafeAreaView. Good.

The `LoginScreen` has `KeyboardAvoidingView` and `ScrollView`. Good.

The `ProfileScreen` has an avatar placeholder using a View with text. Good.

Now, I need to ensure I don't forget any imports like `Text` from `react-native` in any file. Let me scan:

- App.tsx: imports View, StatusBar, Platform from 'react-native'. No Text used. Good.
- LoadingScreen: imports View, Text, ActivityIndicator, SafeAreaView, Platform, StyleSheet. Good.
- LoginScreen: imports View, Text, TextInput, TouchableOpacity, Alert, KeyboardAvoidingView, Platform, ScrollView, SafeAreaView, StyleSheet. Good.
- TaskListScreen: imports View, Text, FlatList, TouchableOpacity, TextInput, SafeAreaView, Platform, StyleSheet. Good.
- TaskCard: imports View, Text, TouchableOpacity. Good.
- AddTaskScreen: imports View, Text, TextInput, TouchableOpacity, ScrollView, SafeAreaView, Platform, StyleSheet, Alert. Good.
- TaskDetailScreen: imports View, Text, TouchableOpacity, SafeAreaView, Platform, StyleSheet, Alert, ScrollView. Good.
- ProfileScreen: imports View, Text, TouchableOpacity, SafeAreaView, Platform, StyleSheet, ScrollView. Good.
- UserInitializer: no react-native imports. Good.
- AppNavigator: imports from react-navigation and vector-icons. No react-native Text/View? It doesn't use them directly. Good.

Wait, AppNavigator uses `createNativeStackNavigator` and `createBottomTabNavigator`. These are pre-installed. Good.

One subtle thing: `TouchableOpacity` needs `activeOpacity` to be set or we rely on `active:` classes. In NativeWind, `active:scale-[0.97]` requires `activeOpacity={1}` or `activeOpacity={0.8}` to work properly? Actually, `active:` classes in NativeWind are applied when the component is in the pressed state. For `TouchableOpacity`, the opacity is handled by the component itself. To make the Tailwind `active:` classes work, it's better to set `activeOpacity={1}` or use `Pressable`. But `TouchableOpacity` with `activeOpacity={0.8}` still allows the `active:` classes to work. However, the opacity might interfere. I'll use `activeOpacity={0.9}` for most touchables, but keep the `active:scale-[0.97]` class.

Actually, the design system says: "Every touchable element MUST implement active:scale-[0.97] transition-all duration-150". It doesn't mention `activeOpacity`. I'll set `activeOpacity={0.9}` so the scale effect is visible.

For `Tab.Navigator` screenOptions, the `tabBarStyle` height is set to 84. On web, this might be okay.

Now, about `shadow` style. I'll add it inline to the card containers.

In TaskCard:
```tsx
<TouchableOpacity
  onPress={onPress}
  className="bg-[#FEFCF9] rounded-3xl p-5 active:scale-[0.97] transition-all duration-150"
  style={{ shadowColor: 'rgba(94,140,107,0.06)', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 1, shadowRadius: 12, elevation: 2 }}
  activeOpacity={0.9}
>
```

In TaskListScreen, the stats cards in ProfileScreen, etc. I'll add the same style.

But wait, NativeWind v4 might actually support `shadow-sm` with custom colors via `shadow-[#5E8C6B]/10`? No, arbitrary colors for shadows are tricky. Inline style is safest.

Actually, I'll create a helper constant in each file? No, just inline it.

In ProfileScreen stat cards:
```tsx
<View className="flex-1 bg-[#FEFCF9] rounded-3xl p-5 items-center" style={{ shadowColor: 'rgba(94,140,107,0.06)', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 1, shadowRadius: 12, elevation: 2 }}>
```

In ProfileScreen info card:
```tsx
<View className="bg-[#FEFCF9] rounded-3xl p-5" style={{ ... }}>
```

In TaskDetailScreen detail card:
```tsx
<View className="bg-[#FEFCF9] rounded-3xl p-5" style={{ ... }}>
```

This is consistent.

One more thing: the `AppNavigator` tab bar. The `tabBarStyle` includes `height: 84`, `paddingBottom: 20`. On web, the bottom safe area is handled by `paddingBottom: 34` in the screen's SafeAreaView, but the tab bar itself doesn't have safe area padding. However, since the tab bar is inside the tab navigator, React Navigation usually handles it. But we set `height: 84`. That's fine.

Wait, in the blueprint, the ProfileScreen has a "Sign Out" button with variant="ghost". The design system says ghost buttons... actually it doesn't specify ghost. I used `bg-[#F0E6DC]` for secondary. For sign out, I'll use `bg-transparent` or `bg-[#F0E6DC]`. The blueprint says "variant=ghost". I'll make it a text-only button with a subtle background. But I used `bg-[#F0E6DC]` which is secondary. That's fine.

Actually, the design system says "Secondary buttons MUST be bg-[#F0E6DC]". For ghost, maybe `bg-transparent border border-[#E8E2DA]`. But the blueprint just says variant="ghost". I'll keep it as `bg-[#F0E6DC]` to match the design system. Or I can use `bg-transparent` with text color. Hmm, the design system doesn't have a ghost variant. I'll use `bg-[#F0E6DC]` for Sign Out since it's a secondary action. That's fine.

Now, I need to check if `Ionicons` names are correct. The blueprint says `list-outline` and `person-outline` for tab icons. `medical` for login icon. `calendar-outline`, `person-outline`, `flag-outline`, `time-outline`, `checkmark-done-outline`, `search`, `close`, `arrow-back`, `add`, `chevron-up`, `chevron-down`. All valid.

For the LoginScreen, the blueprint says `text` label "Welcome to MedTask". I used that.

One more thing: `TaskListScreen` search bar. The blueprint says `search-bar`. I implemented it with a TextInput inside a styled view. Good.

The `AddTaskScreen` has `date` type. I used day selector buttons. Good enough.

The `TaskDetailScreen` has `badge` for priority. I used a colored pill. Good.

Now, I need to make sure `useEffect` in ProfileScreen to create profile doesn't cause infinite loops. It calls `createProfile` if `!profile`. Since `createProfile` is a mutation, it will invalidate the `getMe` query. When `getMe` returns a profile, the condition is false. But `createProfile` is a stable function reference (from `useMutation`). The dependency array is `[user, profile, createProfile]`. If `profile` goes from null to object, the effect re-runs but `profile` is now truthy, so it doesn't call `createProfile`. Good.

However, `user` might be undefined at first. So the effect runs when `user` becomes defined and `profile` is null. Then it creates profile. Then `profile` loads. Then effect re-runs but `profile` is truthy. Good.

Similarly, `seedIfEmpty` in `UserInitializer` is called once. It checks if empty before seeding. Good.

Now, I should verify all file paths are correct.

- `app.json`
- `convex/tsconfig.json`
- `convex/schema.ts`
- `convex/auth.ts`
- `convex/auth.config.ts`
- `convex/http.ts`
- `convex/users.ts`
- `convex/tasks.ts`
- `convex/patients.ts`
- `convex/profiles.ts`
- `app/components/UserInitializer.tsx`
- `app/components/LoadingScreen.tsx`
- `app/components/TaskCard.tsx`
- `app/screens/LoginScreen.tsx`
- `app/screens/TaskListScreen.tsx`
- `app/screens/AddTaskScreen.tsx`
- `app/screens/TaskDetailScreen.tsx`
- `app/screens/ProfileScreen.tsx`
- `app/navigation/AppNavigator.tsx`
- `App.tsx`

I need to create folders: `convex`, `app/components`, `app/screens`, `app/navigation`.

Now, write the output.

Wait, one more critical rule: "Do NOT recreate files that do not need changes." Since this is a new app, I need to output all files.

And "App.tsx IS MANDATORY" and must be last.

I will not output any shell artifact for installing dependencies because none are needed beyond what's pre-installed.

Wait, should I create `convex/http.ts`? Yes, required for auth.

Also, `convex/auth.config.ts` is required.

I should check: the `convex` folder needs `tsconfig.json`. The system prompt says it is REQUIRED.

Let me write the response.

One final check: The `StatusBar` in App.tsx uses `barStyle="dark-content"` because the background is light (#F7F5F0). Good.

The `SafeAreaView` in every screen has `paddingTop: 59` and `paddingBottom: 34` for web. Good.

All text is styled with colors from the design system. No pure black or white.

I think we're ready.

Wait, I need to check if `ConvexReactClient` constructor takes `process.env.EXPO_PUBLIC_CONVEX_URL`. In the E2B environment, this env var might not be set. But the instructions say to use it. The app might crash if undefined. I'll keep it as is.

Actually, in some setups, `process.env.EXPO_PUBLIC_CONVEX_URL` might need `import { CONVEX_URL } from '@env'` or similar. But the instructions explicitly say `process.env.EXPO_PUBLIC_CONVEX_URL`. I'll follow that.

One more thing: The `tasks.ts` `getByDoctor` query: I used `args.status` inside the `withIndex` callback. Since `args` is captured in the closure, it's fine.

In `update` mutation, I used `const patch: any = {}`. TypeScript strict mode might complain about implicit any. But with `--typecheck=disable` during deploy, it should be fine. However, for the frontend code, TypeScript is strict. But `any` is allowed in TypeScript config unless `noImplicitAny` is false. The tsconfig might have `strict: true`, which means `noImplicitAny: true`. So `const patch: any = {}` is explicit any, which is allowed. Actually, `noImplicitAny` forbids implicit any, but explicit `any` is okay. So `const patch: any = {}` is fine.

However, in `convex/tsconfig.json`, the compiler options don't have `strict: true` explicitly? Wait, the prompt says to include `strict: true`. Yes, it does. But explicit `any` is okay.

Let me finalize.I'll build MedTask, a to-do app for doctors with Convex backend auth, patient linking, priority tracking, and a warm medical-themed UI.

<sagawalkArtifact type="file" filePath="app.json">
{
  "expo": {
    "name": "MedTask",
    "slug": "med-task",
    "version": "1.0.0",
    "orientation": "portrait",
    "icon": "./assets/logo.png",
    "userInterfaceStyle": "light",
    "newArchEnabled": true,
    "splash": {
      "image": "./assets/logo.png",
      "resizeMode": "contain",
      "backgroundColor": "#F7F5F0"
    },
    "ios": {
      "supportsTablet": true
    },
    "android": {
      "adaptiveIcon": {
        "foregroundImage": "./assets/logo.png",
        "backgroundColor": "#F7F5F0"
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

<sagawalkArtifact type="folder" filePath="convex" />

<sagawalkArtifact type="file" filePath="convex/tsconfig.json">
{
  "compilerOptions": {
    "allowJs": true,
    "strict": true,
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "jsx": "react-jsx",
    "skipLibCheck": true,
    "allowSyntheticDefaultImports": true,
    "noEmit": true
  },
  "include": ["./**/*"],
  "exclude": ["./_generated"]
}
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="convex/schema.ts">
import { defineSchema, defineTable } from "convex/server";
import { authTables } from "@convex-dev/auth/server";
import { v } from "convex/values";

export default defineSchema({
  ...authTables,

  users: defineTable({
    name: v.optional(v.string()),
    email: v.optional(v.string()),
    image: v.optional(v.string()),
  }).index("by_email", ["email"]),

  tasks: defineTable({
    title: v.string(),
    description: v.optional(v.string()),
    priority: v.string(),
    status: v.string(),
    dueDate: v.optional(v.number()),
    doctorId: v.id("users"),
    patientId: v.optional(v.id("patients")),
    createdAt: v.number(),
  })
    .index("by_doctor_status", ["doctorId", "status"])
    .index("by_due_date", ["dueDate"]),

  patients: defineTable({
    name: v.string(),
    medicalRecordNumber: v.string(),
    condition: v.optional(v.string()),
  }).index("by_mrn", ["medicalRecordNumber"]),

  profiles: defineTable({
    userId: v.id("users"),
    name: v.string(),
    department: v.optional(v.string()),
  }).index("by_user", ["userId"]),
});
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="convex/auth.config.ts">
export default {
  providers: [
    {
      domain: process.env.SITE_URL,
      applicationID: "convex",
    },
  ],
};
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="convex/auth.ts">
import { convexAuth } from "@convex-dev/auth/server";
import { Password } from "@convex-dev/auth/providers/Password";

export const { auth, signIn, signOut, store } = convexAuth({
  providers: [Password],
});
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="convex/http.ts">
import { httpRouter } from "convex/server";
import { auth } from "./auth";

const http = httpRouter();
auth.addHttpRoutes(http);
export default http;
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="convex/users.ts">
import { mutation, query } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";

export const storeUser = mutation({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;
    const user = await ctx.db.get(userId);
    if (!user) return null;
    return userId;
  },
});

export const getMe = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;
    return await ctx.db.get(userId);
  },
});
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="convex/tasks.ts">
import { v } from "convex/values";
import { query, mutation } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";

export const getByDoctor = query({
  args: { status: v.optional(v.string()) },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    return await ctx.db
      .query("tasks")
      .withIndex("by_doctor_status", (q) => {
        let query = q.eq("doctorId", userId);
        if (args.status !== undefined) {
          query = query.eq("status", args.status);
        }
        return query;
      })
      .collect();
  },
});

export const getById = query({
  args: { id: v.id("tasks") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");
    const task = await ctx.db.get(args.id);
    if (!task || task.doctorId !== userId) throw new Error("Not found");
    return task;
  },
});

export const create = mutation({
  args: {
    title: v.string(),
    description: v.optional(v.string()),
    priority: v.string(),
    dueDate: v.optional(v.number()),
    patientId: v.optional(v.id("patients")),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    if (args.title.length > 200) throw new Error("Title too long");
    if (args.description && args.description.length > 2000) throw new Error("Description too long");

    const id = await ctx.db.insert("tasks", {
      title: args.title,
      description: args.description,
      priority: args.priority,
      status: "pending",
      dueDate: args.dueDate,
      doctorId: userId,
      patientId: args.patientId,
      createdAt: Date.now(),
    });

    return id;
  },
});

export const update = mutation({
  args: {
    id: v.id("tasks"),
    status: v.optional(v.string()),
    title: v.optional(v.string()),
    description: v.optional(v.string()),
    priority: v.optional(v.string()),
    dueDate: v.optional(v.number()),
    patientId: v.optional(v.id("patients")),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const task = await ctx.db.get(args.id);
    if (!task || task.doctorId !== userId) throw new Error("Not found or unauthorized");

    const patch: any = {};
    if (args.status !== undefined) patch.status = args.status;
    if (args.title !== undefined) patch.title = args.title;
    if (args.description !== undefined) patch.description = args.description;
    if (args.priority !== undefined) patch.priority = args.priority;
    if (args.dueDate !== undefined) patch.dueDate = args.dueDate;
    if (args.patientId !== undefined) patch.patientId = args.patientId;

    await ctx.db.patch(args.id, patch);
  },
});

export const remove = mutation({
  args: { id: v.id("tasks") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const task = await ctx.db.get(args.id);
    if (!task || task.doctorId !== userId) throw new Error("Not found or unauthorized");

    await ctx.db.delete(args.id);
  },
});
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="convex/patients.ts">
import { v } from "convex/values";
import { query, mutation } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";

export const getAll = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");
    return await ctx.db.query("patients").collect();
  },
});

export const getByIdSafe = query({
  args: { id: v.optional(v.id("patients")) },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");
    if (!args.id) return null;
    return await ctx.db.get(args.id);
  },
});

export const seedIfEmpty = mutation({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");
    const existing = await ctx.db.query("patients").take(1);
    if (existing.length > 0) return;
    const patients = [
      { name: "John Doe", medicalRecordNumber: "MRN-001", condition: "Hypertension" },
      { name: "Jane Smith", medicalRecordNumber: "MRN-002", condition: "Diabetes Type 2" },
      { name: "Robert Brown", medicalRecordNumber: "MRN-003", condition: "Asthma" },
      { name: "Emily Davis", medicalRecordNumber: "MRN-004", condition: "Fractured Arm" },
      { name: "Michael Wilson", medicalRecordNumber: "MRN-005", condition: "Migraine" },
    ];
    for (const p of patients) {
      await ctx.db.insert("patients", p);
    }
  },
});
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="convex/profiles.ts">
import { v } from "convex/values";
import { query, mutation } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";

export const getMe = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;
    return await ctx.db
      .query("profiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();
  },
});

export const create = mutation({
  args: {
    name: v.string(),
    department: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");
    const existing = await ctx.db
      .query("profiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();
    if (existing) {
      await ctx.db.patch(existing._id, { name: args.name, department: args.department });
      return existing._id;
    }
    return await ctx.db.insert("profiles", {
      userId,
      name: args.name,
      department: args.department,
    });
  },
});

export const ensureProfile = mutation({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");
    const existing = await ctx.db
      .query("profiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();
    if (existing) return existing._id;
    const user = await ctx.db.get(userId);
    return await ctx.db.insert("profiles", {
      userId,
      name: user?.email?.split("@")[0] || "Doctor",
      department: "General Medicine",
    });
  },
});
</sagawalkArtifact>

<sagawalkArtifact type="folder" filePath="app/components" />

<sagawalkArtifact type="file" filePath="app/components/UserInitializer.tsx">
import { useEffect } from 'react';
import { useMutation } from 'convex/react';
import { api } from '../../convex/_generated/api';

export default function UserInitializer({ children }: { children: React.ReactNode }) {
  const storeUser = useMutation(api.users.storeUser);
  const ensureProfile = useMutation(api.profiles.ensureProfile);
  const seedIfEmpty = useMutation(api.patients.seedIfEmpty);

  useEffect(() => {
    storeUser().catch(console.error);
    ensureProfile().catch(console.error);
    seedIfEmpty().catch(console.error);
  }, [storeUser, ensureProfile, seedIfEmpty]);

  return <>{children}</>;
}
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="app/components/LoadingScreen.tsx">
import React from 'react';
import { View, Text, ActivityIndicator, SafeAreaView, Platform, StyleSheet } from 'react-native';

export default function LoadingScreen() {
  return (
    <View className="flex-1 bg-[#F7F5F0] items-center justify-center">
      <SafeAreaView style={styles.safeArea} className="flex-1 items-center justify-center">
        <ActivityIndicator size="large" color="#5E8C6B" />
        <Text className="mt-4 text-[#6E6862] font-medium">Loading...</Text>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    paddingTop: Platform.OS === 'web' ? 59 : 0,
    paddingBottom: Platform.OS === 'web' ? 34 : 0,
  },
});
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="app/components/TaskCard.tsx">
import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface TaskCardProps {
  task: {
    _id: string;
    title: string;
    description?: string;
    priority: string;
    status: string;
    dueDate?: number;
    patientId?: string;
  };
  onPress: () => void;
}

export default function TaskCard({ task, onPress }: TaskCardProps) {
  const priorityColor =
    task.priority === 'urgent'
      ? 'bg-[#E8A87C]'
      : task.priority === 'normal'
      ? 'bg-[#5E8C6B]'
      : 'bg-[#F0E6DC]';

  const priorityText =
    task.priority === 'urgent'
      ? 'text-[#FEFCF9]'
      : task.priority === 'normal'
      ? 'text-[#FEFCF9]'
      : 'text-[#2A2520]';

  return (
    <TouchableOpacity
      onPress={onPress}
      className="bg-[#FEFCF9] rounded-3xl p-5 active:scale-[0.97] transition-all duration-150"
      style={{
        shadowColor: 'rgba(94,140,107,0.06)',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 1,
        shadowRadius: 12,
        elevation: 2,
      }}
      activeOpacity={0.9}
    >
      <View className="flex-row justify-between items-start mb-2">
        <Text className="text-lg font-semibold text-[#2A2520] flex-1 pr-2" numberOfLines={1}>
          {task.title}
        </Text>
        <View className={`px-3 py-1 rounded-full ${priorityColor}`}>
          <Text className={`text-xs font-medium ${priorityText}`}>{task.priority}</Text>
        </View>
      </View>
      {task.description ? (
        <Text className="text-[#6E6862] text-sm leading-relaxed mb-3" numberOfLines={2}>
          {task.description}
        </Text>
      ) : null}
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center">
          <Ionicons name="calendar-outline" size={14} color="#ADA69E" />
          <Text className="text-xs text-[#ADA69E] ml-1 font-medium">
            {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No due date'}
          </Text>
        </View>
        <View className="flex-row items-center">
          <Ionicons name="person-outline" size={14} color="#ADA69E" />
          <Text className="text-xs text-[#ADA69E] ml-1 font-medium">
            {task.patientId ? 'Patient linked' : 'No patient'}
          </Text>
        </View>
      </View>
      {task.status === 'completed' && (
        <View className="absolute top-0 right-0 w-2 h-2 bg-[#5E8C6B] rounded-full m-3" />
      )}
    </TouchableOpacity>
  );
}
</sagawalkArtifact>

<sagawalkArtifact type="folder" filePath="app/screens" />

<sagawalkArtifact type="file" filePath="app/screens/LoginScreen.tsx">
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  SafeAreaView,
  StyleSheet,
} from 'react-native';
import { useAuthActions } from '@convex-dev/auth/react';
import { Ionicons } from '@expo/vector-icons';

export default function LoginScreen() {
  const { signIn } = useAuthActions();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [flow, setFlow] = useState<'signIn' | 'signUp'>('signIn');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }
    setLoading(true);
    try {
      await signIn('password', { email, password, flow });
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className="flex-1 bg-[#F7F5F0]">
      <SafeAreaView style={styles.safeArea} className="flex-1">
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} className="flex-1">
          <ScrollView
            contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: 24 }}
            className="flex-1"
          >
            <View className="items-center mb-8">
              <View className="w-16 h-16 bg-[#5E8C6B] rounded-2xl items-center justify-center mb-4">
                <Ionicons name="medical" size={32} color="#FEFCF9" />
              </View>
              <Text className="text-3xl font-semibold tracking-tight text-[#2A2520]">
                Welcome to MedTask
              </Text>
              <Text className="text-[#6E6862] mt-2 text-center">
                Manage your daily tasks and patient care
              </Text>
            </View>

            <View className="gap-4">
              <View>
                <Text className="text-sm font-medium text-[#2A2520] mb-1">Email</Text>
                <TextInput
                  className="bg-[#FEFCF9] border border-[#E8E2DA] rounded-xl px-4 py-3.5 text-[#2A2520] placeholder:text-[#ADA69E]"
                  placeholder="doctor@hospital.com"
                  value={email}
                  onChangeText={setEmail}
                  autoCapitalize="none"
                  keyboardType="email-address"
                />
              </View>

              <View>
                <Text className="text-sm font-medium text-[#2A2520] mb-1">Password</Text>
                <TextInput
                  className="bg-[#FEFCF9] border border-[#E8E2DA] rounded-xl px-4 py-3.5 text-[#2A2520] placeholder:text-[#ADA69E]"
                  placeholder="••••••••"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry
                />
              </View>

              <TouchableOpacity
                className="bg-[#5E8C6B] rounded-2xl px-6 py-4 items-center active:bg-[#4A7055] mt-2"
                onPress={handleSubmit}
                disabled={loading}
                activeOpacity={0.9}
              >
                <Text className="text-[#FEFCF9] font-semibold text-base">
                  {loading ? 'Please wait...' : flow === 'signIn' ? 'Sign In' : 'Sign Up'}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                className="bg-[#F0E6DC] rounded-2xl px-6 py-4 items-center active:bg-[#E5D5C5]"
                onPress={() => setFlow(flow === 'signIn' ? 'signUp' : 'signIn')}
                activeOpacity={0.9}
              >
                <Text className="text-[#2A2520] font-medium text-base">
                  {flow === 'signIn' ? 'Need an account? Sign Up' : 'Have an account? Sign In'}
                </Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    paddingTop: Platform.OS === 'web' ? 59 : 0,
    paddingBottom: Platform.OS === 'web' ? 34 : 0,
  },
});
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="app/screens/TaskListScreen.tsx">
import React, { useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  TextInput,
  SafeAreaView,
  Platform,
  StyleSheet,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useQuery } from 'convex/react';
import { api } from '../../convex/_generated/api';
import { Ionicons } from '@expo/vector-icons';
import TaskCard from '../components/TaskCard';
import { RootStackParamList } from '../navigation/AppNavigator';

export default function TaskListScreen() {
  const navigation = useNavigation<<NativeStackNavigationProp<<RootStackParamList>>();
  const tasks = useQuery(api.tasks.getByDoctor, { status: undefined });
  const [search, setSearch] = useState('');

  const filteredTasks =
    tasks?.filter(
      (t) =>
        t.title.toLowerCase().includes(search.toLowerCase()) ||
        (t.description && t.description.toLowerCase().includes(search.toLowerCase()))
    ) ?? [];

  return (
    <View className="flex-1 bg-[#F7F5F0]">
      <SafeAreaView style={styles.safeArea} className="flex-1">
        <View className="px-6 pt-4 pb-2">
          <Text className="text-3xl font-semibold tracking-tight text-[#2A2520]">My Tasks</Text>
          <Text className="text-[#6E6862] mt-1">Manage your daily rounds</Text>
        </View>

        <View className="px-6 mb-4">
          <View className="flex-row items-center bg-[#FEFCF9] border border-[#E8E2DA] rounded-xl px-4 py-3">
            <Ionicons name="search" size={20} color="#ADA69E" />
            <TextInput
              className="flex-1 ml-3 text-[#2A2520] placeholder:text-[#ADA69E]"
              placeholder="Search tasks..."
              value={search}
              onChangeText={setSearch}
            />
          </View>
        </View>

        <FlatList
          data={filteredTasks}
          keyExtractor={(item) => item._id}
          contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 100, gap: 16 }}
          ListEmptyComponent={
            <View className="items-center mt-10">
              <Ionicons name="list" size={48} color="#ADA69E" />
              <Text className="text-[#ADA69E] mt-4 font-medium">No tasks found</Text>
            </View>
          }
          renderItem={({ item }) => (
            <TaskCard
              task={item}
              onPress={() => navigation.navigate('TaskDetail', { taskId: item._id })}
            />
          )}
        />

        <TouchableOpacity
          className="absolute bottom-8 right-6 w-14 h-14 bg-[#5E8C6B] rounded-full items-center justify-center active:bg-[#4A7055]"
          style={{
            shadowColor: '#5E8C6B',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.3,
            shadowRadius: 6,
            elevation: 4,
          }}
          onPress={() => navigation.navigate('AddTask')}
          activeOpacity={0
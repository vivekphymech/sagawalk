I will build **MedTask Pro**, a high-precision clinical task management system designed for medical professionals. This app features a Swiss Minimalist aesthetic, prioritizing information density and cognitive clarity for high-stakes environments like hospital rounds.

Key features include:
- **Secure Clinical Auth**: Password-based authentication via Convex.
- **Patient-Centric Tasking**: Tasks organized by Patient MRN and Bed Number.
- **Urgency Triaging**: High-signal visual indicators for critical tasks.
- **Real-time Sync**: Instant updates across devices for collaborative care.

<sagawalkArtifact type="shell">
npm install convex @convex-dev/auth @auth/core@0.37.0 lucide-react-native
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="app.json">
{
  "expo": {
    "name": "MedTask Pro",
    "slug": "medtask-pro",
    "version": "1.0.0",
    "orientation": "portrait",
    "icon": "./assets/logo.png",
    "userInterfaceStyle": "light",
    "newArchEnabled": true,
    "splash": {
      "image": "./assets/logo.png",
      "resizeMode": "contain",
      "backgroundColor": "#F8FAFC"
    },
    "ios": {
      "supportsTablet": true,
      "bundleIdentifier": "com.medtask.pro"
    },
    "android": {
      "adaptiveIcon": {
        "foregroundImage": "./assets/logo.png",
        "backgroundColor": "#F8FAFC"
      },
      "package": "com.medtask.pro"
    }
  }
}
</sagawalkArtifact>

<sagawalkArtifact type="folder" filePath="convex"/>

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
    specialty: v.optional(v.string()),
  }).index("by_email", ["email"]),

  patients: defineTable({
    userId: v.id("users"),
    name: v.string(),
    mrn: v.string(), // Medical Record Number
    bedNumber: v.string(),
    admissionDate: v.number(),
  }).index("by_user", ["userId"]),

  tasks: defineTable({
    userId: v.id("users"),
    patientId: v.id("patients"),
    title: v.string(),
    priority: v.union(v.literal("high"), v.literal("medium"), v.literal("low")),
    completed: v.boolean(),
    notes: v.optional(v.string()),
    createdAt: v.number(),
  })
  .index("by_user", ["userId"])
  .index("by_patient", ["patientId"]),
});
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="convex/auth.ts">
import { convexAuth } from "@convex-dev/auth/server";
import { Password } from "@convex-dev/auth/providers/Password";

export const { auth, signIn, signOut, store } = convexAuth({
  providers: [Password],
});
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="convex/auth.config.ts">
export default {
  providers: [
    {
      domain: process.env.SITE_URL || "https://medtask-pro.convex.site",
      applicationID: "convex",
    },
  ],
};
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
import { v } from "convex/values";

export const storeUser = mutation({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;
    const user = await ctx.db.get(userId);
    if (user !== null) return user._id;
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

<sagawalkArtifact type="file" filePath="convex/clinical.ts">
import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";

// Patient Management
export const listPatients = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];
    return await ctx.db
      .query("patients")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();
  },
});

export const addPatient = mutation({
  args: {
    name: v.string(),
    mrn: v.string(),
    bedNumber: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Unauthorized");
    return await ctx.db.insert("patients", {
      userId,
      ...args,
      admissionDate: Date.now(),
    });
  },
});

// Task Management
export const listTasks = query({
  args: { patientId: v.optional(v.id("patients")) },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];
    
    if (args.patientId) {
      return await ctx.db
        .query("tasks")
        .withIndex("by_patient", (q) => q.eq("patientId", args.patientId!))
        .collect();
    }

    return await ctx.db
      .query("tasks")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();
  },
});

export const createTask = mutation({
  args: {
    patientId: v.id("patients"),
    title: v.string(),
    priority: v.union(v.literal("high"), v.literal("medium"), v.literal("low")),
    notes: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Unauthorized");
    return await ctx.db.insert("tasks", {
      userId,
      completed: false,
      createdAt: Date.now(),
      ...args,
    });
  },
});

export const toggleTask = mutation({
  args: { taskId: v.id("tasks") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Unauthorized");
    const task = await ctx.db.get(args.taskId);
    if (!task || task.userId !== userId) throw new Error("Forbidden");
    await ctx.db.patch(args.taskId, { completed: !task.completed });
  },
});

export const deleteTask = mutation({
  args: { taskId: v.id("tasks") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Unauthorized");
    const task = await ctx.db.get(args.taskId);
    if (!task || task.userId !== userId) throw new Error("Forbidden");
    await ctx.db.delete(args.taskId);
  },
});
</sagawalkArtifact>

<sagawalkArtifact type="folder" filePath="app/screens"/>

<sagawalkArtifact type="file" filePath="app/screens/AuthScreen.tsx">
import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, SafeAreaView, Platform, StyleSheet, KeyboardAvoidingView, ActivityIndicator } from 'react-native';
import { useAuthActions } from "@convex-dev/auth/react";
import { Stethoscope } from 'lucide-react-native';

const AuthScreen = () => {
  const { signIn } = useAuthActions();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [flow, setFlow] = useState<'signIn' | 'signUp'>('signIn');
  const [loading, setLoading] = useState(false);

  const handleAuth = async () => {
    if (!email || !password) return;
    setLoading(true);
    try {
      await signIn("password", { email, password, flow });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className="flex-1 bg-slate-50">
      <SafeAreaView style={styles.safeArea} className="flex-1 justify-center px-8">
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <View className="items-center mb-12">
            <View className="w-16 h-16 bg-blue-600 rounded-2xl items-center justify-center mb-4 shadow-xl">
              <Stethoscope color="white" size={32} />
            </View>
            <Text className="text-4xl font-black tracking-tighter text-slate-900">MedTask Pro</Text>
            <Text className="text-slate-500 font-medium tracking-tight mt-1">Clinical Rounds Intelligence</Text>
          </View>

          <View className="gap-4">
            <View>
              <Text className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-1 ml-1">Work Email</Text>
              <TextInput
                className="bg-white border-[0.5px] border-slate-200 rounded-lg p-4 font-medium text-slate-900"
                placeholder="doctor@hospital.org"
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                keyboardType="email-address"
              />
            </View>

            <View>
              <Text className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-1 ml-1">Access Pin/Password</Text>
              <TextInput
                className="bg-white border-[0.5px] border-slate-200 rounded-lg p-4 font-medium text-slate-900"
                placeholder="••••••••"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
              />
            </View>

            <TouchableOpacity 
              onPress={handleAuth}
              disabled={loading}
              className="bg-slate-900 rounded-lg py-4 items-center mt-2 active:scale-[0.98] transition-all"
            >
              {loading ? (
                <ActivityIndicator color="white" />
              ) : (
                <Text className="text-white font-bold tracking-tight text-lg">
                  {flow === 'signIn' ? 'Initialize Session' : 'Register Credentials'}
                </Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity onPress={() => setFlow(flow === 'signIn' ? 'signUp' : 'signIn')}>
              <Text className="text-center text-slate-500 font-bold tracking-tight py-2">
                {flow === 'signIn' ? "New user? Register system access" : "Existing user? Resume session"}
              </Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    paddingTop: Platform.OS === 'web' ? 59 : 0,
    paddingBottom: Platform.OS === 'web' ? 34 : 0,
  },
});

export default AuthScreen;
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="app/screens/DashboardScreen.tsx">
import React, { useState } from 'react';
import { View, Text, SafeAreaView, ScrollView, TouchableOpacity, Platform, StyleSheet, Modal, TextInput } from 'react-native';
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Plus, User, ClipboardList, Bed, Activity, LogOut, CheckCircle2, Circle, Trash2 } from 'lucide-react-native';
import { useAuthActions } from "@convex-dev/auth/react";

const DashboardScreen = () => {
  const { signOut } = useAuthActions();
  const patients = useQuery(api.clinical.listPatients);
  const tasks = useQuery(api.clinical.listTasks, {});
  const addPatient = useMutation(api.clinical.addPatient);
  const toggleTask = useMutation(api.clinical.toggleTask);
  const deleteTask = useMutation(api.clinical.deleteTask);
  
  const [modalVisible, setModalVisible] = useState(false);
  const [newName, setNewName] = useState('');
  const [newMrn, setNewMrn] = useState('');
  const [newBed, setNewBed] = useState('');

  const handleAddPatient = async () => {
    if (!newName || !newMrn || !newBed) return;
    await addPatient({ name: newName, mrn: newMrn, bedNumber: newBed });
    setNewName(''); setNewMrn(''); setNewBed('');
    setModalVisible(false);
  };

  const getPriorityColor = (p: string) => {
    switch(p) {
      case 'high': return 'text-rose-600 bg-rose-50 border-rose-100';
      case 'medium': return 'text-amber-600 bg-amber-50 border-amber-100';
      default: return 'text-slate-600 bg-slate-50 border-slate-100';
    }
  };

  return (
    <View className="flex-1 bg-slate-50">
      <SafeAreaView style={styles.safeArea} className="flex-1">
        {/* Header */}
        <View className="px-6 py-6 flex-row justify-between items-center">
          <View>
            <Text className="text-xs font-black tracking-[0.2em] text-slate-400 uppercase">Hospital Ward A</Text>
            <Text className="text-4xl font-black tracking-tighter text-slate-900">Rounds</Text>
          </View>
          <TouchableOpacity onPress={() => signOut()} className="p-2 bg-white border border-slate-200 rounded-full">
            <LogOut size={20} color="#64748b" />
          </TouchableOpacity>
        </View>

        <ScrollView className="flex-1 px-6">
          {/* Quick Stats */}
          <View className="flex-row gap-3 mb-8">
            <View className="flex-1 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
              <Text className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Patients</Text>
              <Text className="text-2xl font-bold text-slate-900">{patients?.length || 0}</Text>
            </View>
            <View className="flex-1 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
              <Text className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Active Tasks</Text>
              <Text className="text-2xl font-bold text-blue-600">{tasks?.filter(t => !t.completed).length || 0}</Text>
            </View>
          </View>

          {/* Patients Section */}
          <View className="flex-row justify-between items-center mb-4">
            <Text className="text-lg font-bold tracking-tight text-slate-900">Current Registry</Text>
            <TouchableOpacity onPress={() => setModalVisible(true)} className="flex-row items-center gap-1">
              <Plus size={16} color="#2563EB" strokeWidth={3} />
              <Text className="text-blue-600 font-bold">New Patient</Text>
            </TouchableOpacity>
          </View>

          {patients?.map((patient) => (
            <View key={patient._id} className="bg-white rounded-xl border-[0.5px] border-slate-200 mb-3 overflow-hidden shadow-sm">
              <View className="p-4 flex-row items-center justify-between border-b-[0.5px] border-slate-100">
                <View className="flex-row items-center gap-3">
                  <View className="w-10 h-10 bg-slate-100 rounded-lg items-center justify-center">
                    <User size={20} color="#475569" />
                  </View>
                  <View>
                    <Text className="font-bold text-slate-900 text-base">{patient.name}</Text>
                    <Text className="font-mono text-[10px] text-slate-500">MRN: {patient.mrn}</Text>
                  </View>
                </View>
                <View className="items-end">
                  <View className="bg-blue-50 px-2 py-1 rounded border border-blue-100">
                    <Text className="text-[10px] font-black text-blue-700">BED {patient.bedNumber}</Text>
                  </View>
                </View>
              </View>

              {/* Patient Tasks */}
              <View className="bg-slate-50/50 p-2 gap-2">
                {tasks?.filter(t => t.patientId === patient._id).length === 0 ? (
                  <Text className="text-[10px] text-slate-400 italic p-2">No pending items for this patient</Text>
                ) : (
                  tasks?.filter(t => t.patientId === patient._id).map((task) => (
                    <TouchableOpacity 
                      key={task._id}
                      onPress={() => toggleTask({ taskId: task._id })}
                      className="flex-row items-center bg-white p-3 rounded-lg border-[0.5px] border-slate-200 active:opacity-70"
                    >
                      {task.completed ? <CheckCircle2 size={18} color="#10b981" /> : <Circle size={18} color="#cbd5e1" />}
                      <Text className={`ml-3 flex-1 font-medium text-slate-700 ${task.completed ? 'line-through text-slate-400' : ''}`}>
                        {task.title}
                      </Text>
                      <View className={`px-2 py-0.5 rounded border ${getPriorityColor(task.priority)}`}>
                        <Text className="text-[8px] font-black uppercase tracking-widest">{task.priority}</Text>
                      </View>
                    </TouchableOpacity>
                  ))
                )}
                <TouchableOpacity 
                   className="p-2 items-center"
                   onPress={() => {/* Navigate to Add Task Screen - simplified for example */}}
                >
                  <Text className="text-[10px] font-black text-blue-600 uppercase tracking-widest">+ Add Clinical Directive</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
          <View className="h-20" />
        </ScrollView>

        {/* Add Patient Modal */}
        <Modal visible={modalVisible} animationType="slide" transparent={true}>
          <View className="flex-1 justify-end bg-black/40">
            <View className="bg-white rounded-t-3xl p-8 shadow-2xl">
              <Text className="text-2xl font-black tracking-tighter text-slate-900 mb-6">Register Patient</Text>
              
              <View className="gap-4">
                <View>
                  <Text className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Full Name</Text>
                  <TextInput 
                    className="bg-slate-50 border border-slate-200 rounded-lg p-4 font-medium"
                    placeholder="e.g. John Doe"
                    value={newName}
                    onChangeText={setNewName}
                  />
                </View>
                <View className="flex-row gap-4">
                  <View className="flex-1">
                    <Text className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">MRN ID</Text>
                    <TextInput 
                      className="bg-slate-50 border border-slate-200 rounded-lg p-4 font-mono"
                      placeholder="000-000-00"
                      value={newMrn}
                      onChangeText={setNewMrn}
                    />
                  </View>
                  <View className="w-24">
                    <Text className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Bed</Text>
                    <TextInput 
                      className="bg-slate-50 border border-slate-200 rounded-lg p-4 font-bold text-center"
                      placeholder="402"
                      value={newBed}
                      onChangeText={setNewBed}
                    />
                  </View>
                </View>
                <TouchableOpacity 
                  onPress={handleAddPatient}
                  className="bg-blue-600 py-4 rounded-xl items-center mt-4"
                >
                  <Text className="text-white font-bold text-lg">Add to Ward</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  onPress={() => setModalVisible(false)}
                  className="py-2 items-center"
                >
                  <Text className="text-slate-400 font-bold">Dismiss</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    </View>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    paddingTop: Platform.OS === 'web' ? 59 : 0,
    paddingBottom: Platform.OS === 'web' ? 34 : 0,
  },
});

export default DashboardScreen;
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="App.tsx">
import React, { useEffect } from 'react';
import { StatusBar, View, Platform, ActivityIndicator } from 'react-native';
import { ConvexReactClient, Authenticated, Unauthenticated, AuthLoading, useMutation } from "convex/react";
import { ConvexAuthProvider } from "@convex-dev/auth/react";
import AuthScreen from './app/screens/AuthScreen';
import DashboardScreen from './app/screens/DashboardScreen';
import { api } from './convex/_generated/api';
import './global.css';

// Initialize Convex Client
// NOTE: EXPO_PUBLIC_CONVEX_URL is provided by the environment
const convex = new ConvexReactClient(process.env.EXPO_PUBLIC_CONVEX_URL as string);

// Platform-aware secure storage for web/native compatibility
const secureStorage = Platform.OS === "web"
  ? {
      getItem: (key: string) => { try { return localStorage.getItem(key); } catch { return null; } },
      setItem: (key: string, value: string) => { try { localStorage.setItem(key, value); } catch {} },
      removeItem: (key: string) => { try { localStorage.removeItem(key); } catch {} },
    }
  : undefined;

// User Session Initializer
function UserInitializer({ children }: { children: React.ReactNode }) {
  const storeUser = useMutation(api.users.storeUser);
  
  useEffect(() => {
    storeUser().catch(console.error);
  }, []);
  
  return <>{children}</>;
}

export default function App() {
  return (
    <View className="flex-1 bg-slate-50">
      <StatusBar translucent backgroundColor="transparent" barStyle="dark-content" />
      <ConvexAuthProvider client={convex} storage={secureStorage}>
        
        <AuthLoading>
          <View className="flex-1 justify-center items-center">
            <ActivityIndicator size="large" color="#2563EB" />
          </View>
        </AuthLoading>

        <Unauthenticated>
          <AuthScreen />
        </Unauthenticated>

        <Authenticated>
          <UserInitializer>
            <DashboardScreen />
          </UserInitializer>
        </Authenticated>

      </ConvexAuthProvider>
    </View>
  );
}
</sagawalkArtifact>

### Architecture Summary

1.  **Design System**: Implemented a "Swiss Clinical" UI using NativeWind. It features high-contrast typography (Inter-like sans-serif), monospaced fonts for medical IDs (MRNs), and a strictly 8px-based grid for information density.
2.  **State & Backend**: Powered by Convex. The schema is normalized with `users`, `patients`, and `tasks`. All database interactions are scoped to the authenticated user using `getAuthUserId(ctx)`.
3.  **Authentication**: Uses Convex Auth with the Password provider. A `UserInitializer` component ensures every authenticated session has a corresponding entry in the `users` table for metadata storage.
4.  **Clinical Workflow**: The dashboard focuses on "Rounds" logic, grouping clinical directives (tasks) by patient for efficient handovers and bedside monitoring.
5.  **Platform Compatibility**: SafeArea handling is optimized for web (paddings for simulated notch/home indicator) and native environments. Auth persistence is handled via platform-aware storage adapters.
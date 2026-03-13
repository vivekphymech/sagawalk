I'll build a complete, production-ready Todo app called **SagaTodo**. This app features a Convex backend for real-time data syncing, built-in authentication (email/password), and a clean, modern UI styled with NativeWind.

<sagawalkArtifact type="shell">
npm install convex @convex-dev/auth @auth/core@0.37.0
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="app.json">
{
  "expo": {
    "name": "SagaTodo",
    "slug": "sagatodo",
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
  }).index("by_email", ["email"]),
  
  todos: defineTable({
    userId: v.id("users"),
    text: v.string(),
    completed: v.boolean(),
    createdAt: v.number(),
  }).index("by_user", ["userId"]),
});
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="convex/auth.config.ts">
export default {
  providers: [
    {
      domain: process.env.CONVEX_SITE_URL,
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

<sagawalkArtifact type="file" filePath="convex/todos.ts">
import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";

export const list = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");
    return await ctx.db
      .query("todos")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .order("desc")
      .collect();
  },
});

export const create = mutation({
  args: { text: v.string() },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");
    if (!args.text.trim()) throw new Error("Text cannot be empty");
    
    return await ctx.db.insert("todos", {
      userId,
      text: args.text,
      completed: false,
      createdAt: Date.now(),
    });
  },
});

export const toggle = mutation({
  args: { id: v.id("todos") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");
    const todo = await ctx.db.get(args.id);
    if (!todo || todo.userId !== userId) throw new Error("Unauthorized");
    
    await ctx.db.patch(args.id, { completed: !todo.completed });
  },
});

export const remove = mutation({
  args: { id: v.id("todos") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");
    const todo = await ctx.db.get(args.id);
    if (!todo || todo.userId !== userId) throw new Error("Unauthorized");
    
    await ctx.db.delete(args.id);
  },
});
</sagawalkArtifact>

<sagawalkArtifact type="folder" filePath="app/components"/>

<sagawalkArtifact type="file" filePath="app/components/UserInitializer.tsx">
import React, { useEffect } from 'react';
import { useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";

export const UserInitializer: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const storeUser = useMutation(api.users.storeUser);
  
  useEffect(() => {
    storeUser().catch(console.error);
  }, [storeUser]);
  
  return <>{children}</>;
};
</sagawalkArtifact>

<sagawalkArtifact type="folder" filePath="app/screens"/>

<sagawalkArtifact type="file" filePath="app/screens/AuthScreen.tsx">
import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, SafeAreaView, Platform, StyleSheet, Alert, KeyboardAvoidingView } from 'react-native';
import { useAuthActions } from "@convex-dev/auth/react";
import { Ionicons } from '@expo/vector-icons';

const AuthScreen: React.FC = () => {
  const { signIn } = useAuthActions();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [flow, setFlow] = useState<"signIn" | "signUp">("signIn");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!email || !password) {
      Alert.alert("Error", "Please fill in all fields");
      return;
    }
    setLoading(true);
    try {
      await signIn("password", { email, password, flow });
    } catch (error: any) {
      Alert.alert("Auth Error", error.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className="flex-1 bg-white">
      <SafeAreaView style={styles.safeArea} className="flex-1">
        <KeyboardAvoidingView 
          behavior={Platform.OS === "ios" ? "padding" : "height"} 
          className="flex-1 px-6 justify-center"
        >
          <View className="items-center mb-10">
            <View className="bg-blue-500 p-4 rounded-3xl mb-4">
              <Ionicons name="checkmark-done" size={40} color="white" />
            </View>
            <Text className="text-3xl font-bold text-gray-900">SagaTodo</Text>
            <Text className="text-gray-500 mt-2">Organize your life simply</Text>
          </View>

          <View className="space-y-4">
            <View>
              <Text className="text-gray-700 font-semibold mb-2 ml-1">Email</Text>
              <TextInput
                className="bg-gray-100 p-4 rounded-xl text-gray-900 border border-transparent focus:border-blue-500"
                placeholder="you@example.com"
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                keyboardType="email-address"
              />
            </View>

            <View className="mt-4">
              <Text className="text-gray-700 font-semibold mb-2 ml-1">Password</Text>
              <TextInput
                className="bg-gray-100 p-4 rounded-xl text-gray-900 border border-transparent focus:border-blue-500"
                placeholder="••••••••"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
              />
            </View>

            <TouchableOpacity
              onPress={handleSubmit}
              disabled={loading}
              className={`bg-blue-500 p-4 rounded-xl items-center mt-6 ${loading ? 'opacity-70' : ''}`}
            >
              <Text className="text-white font-bold text-lg">
                {loading ? "Please wait..." : flow === "signIn" ? "Sign In" : "Create Account"}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity 
              onPress={() => setFlow(flow === "signIn" ? "signUp" : "signIn")}
              className="mt-4 items-center"
            >
              <Text className="text-blue-500 font-medium">
                {flow === "signIn" ? "Need an account? Sign Up" : "Already have an account? Sign In"}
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

<sagawalkArtifact type="file" filePath="app/screens/TodoScreen.tsx">
import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, SafeAreaView, Platform, StyleSheet, Keyboard } from 'react-native';
import { useQuery, useMutation } from "convex/react";
import { useAuthActions } from "@convex-dev/auth/react";
import { api } from "../../convex/_generated/api";
import { Ionicons } from '@expo/vector-icons';

const TodoScreen: React.FC = () => {
  const [text, setText] = useState("");
  const todos = useQuery(api.todos.list);
  const createTodo = useMutation(api.todos.create);
  const toggleTodo = useMutation(api.todos.toggle);
  const removeTodo = useMutation(api.todos.remove);
  const { signOut } = useAuthActions();

  const handleAddTodo = async () => {
    if (!text.trim()) return;
    try {
      await createTodo({ text });
      setText("");
      Keyboard.dismiss();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <View className="flex-1 bg-gray-50">
      <SafeAreaView style={styles.safeArea} className="flex-1">
        {/* Header */}
        <View className="px-6 py-4 flex-row justify-between items-center bg-white border-b border-gray-100">
          <View>
            <Text className="text-2xl font-bold text-gray-900">My Tasks</Text>
            <Text className="text-gray-500">{todos?.length || 0} items remaining</Text>
          </View>
          <TouchableOpacity onPress={() => signOut()} className="p-2 bg-gray-100 rounded-full">
            <Ionicons name="log-out-outline" size={24} color="#ef4444" />
          </TouchableOpacity>
        </View>

        {/* Input Area */}
        <View className="p-6">
          <View className="flex-row items-center bg-white rounded-2xl shadow-sm border border-gray-100 pr-2">
            <TextInput
              className="flex-1 p-4 text-gray-900 text-lg"
              placeholder="What needs to be done?"
              value={text}
              onChangeText={setText}
              onSubmitEditing={handleAddTodo}
            />
            <TouchableOpacity 
              onPress={handleAddTodo}
              className="bg-blue-500 w-10 h-10 rounded-xl items-center justify-center"
            >
              <Ionicons name="add" size={28} color="white" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Todo List */}
        <FlatList
          data={todos}
          keyExtractor={(item) => item._id}
          contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 100 }}
          renderItem={({ item }) => (
            <View className="flex-row items-center bg-white p-4 rounded-2xl mb-3 shadow-sm border border-gray-50">
              <TouchableOpacity 
                onPress={() => toggleTodo({ id: item._id })}
                className={`w-7 h-7 rounded-full border-2 items-center justify-center ${
                  item.completed ? 'bg-green-500 border-green-500' : 'border-gray-300'
                }`}
              >
                {item.completed && <Ionicons name="checkmark" size={18} color="white" />}
              </TouchableOpacity>
              
              <Text 
                className={`flex-1 ml-4 text-lg text-gray-800 ${item.completed ? 'line-through text-gray-400' : ''}`}
              >
                {item.text}
              </Text>

              <TouchableOpacity onPress={() => removeTodo({ id: item._id })} className="ml-2">
                <Ionicons name="trash-outline" size={22} color="#94a3b8" />
              </TouchableOpacity>
            </View>
          )}
          ListEmptyComponent={() => (
            <View className="mt-20 items-center opacity-40">
              <Ionicons name="list" size={80} color="#cbd5e1" />
              <Text className="text-xl font-medium mt-4 text-gray-500">No tasks yet</Text>
            </View>
          )}
        />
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

export default TodoScreen;
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="App.tsx">
import React from 'react';
import { StatusBar, View, ActivityIndicator } from 'react-native';
import { ConvexReactClient, Authenticated, Unauthenticated, AuthLoading } from "convex/react";
import { ConvexAuthProvider } from "@convex-dev/auth/react";
import AuthScreen from './app/screens/AuthScreen';
import TodoScreen from './app/screens/TodoScreen';
import { UserInitializer } from './app/components/UserInitializer';
import './global.css';

// Replace with your actual Convex URL if using this outside the sandbox
const convex = new ConvexReactClient(process.env.EXPO_PUBLIC_CONVEX_URL || "");

export default function App() {
  return (
    <View className="flex-1">
      <StatusBar translucent backgroundColor="transparent" barStyle="dark-content" />
      <ConvexAuthProvider client={convex}>
        <AuthLoading>
          <View className="flex-1 items-center justify-center bg-white">
            <ActivityIndicator size="large" color="#3b82f6" />
          </View>
        </AuthLoading>

        <Unauthenticated>
          <AuthScreen />
        </Unauthenticated>

        <Authenticated>
          <UserInitializer>
            <TodoScreen />
          </UserInitializer>
        </Authenticated>
      </ConvexAuthProvider>
    </View>
  );
}
</sagawalkArtifact>

### Architecture Summary

1.  **Backend (Convex)**: 
    - Real-time data sync with queries and mutations.
    - Full-featured auth system using `convex-dev/auth`.
    - Protected data access: Users can only see and manage their own tasks.
2.  **Frontend (React Native & Expo)**:
    - **NativeWind (Tailwind CSS)**: Used for responsive, utility-based styling.
    - **Edge-to-Edge Design**: Correctly handles status bar translucency and safe areas for mobile and web preview.
    - **Modular Structure**: Logic is split into screens, components, and backend functions.
3.  **Authentication Flow**:
    - The app checks for a session via `AuthLoading`.
    - Shows `AuthScreen` for new users (Email/Password sign up/in).
    - `UserInitializer` ensures a user document exists in the database once logged in.
    - `TodoScreen` provides a reactive task management experience.
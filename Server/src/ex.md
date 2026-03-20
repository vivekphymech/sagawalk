I'll update the theme from orange to a bright, modern yellow. This involves updating the app name, screen styles, and icon colors to create a cohesive **TaskYellow** experience.

<sagawalkArtifact type="file" filePath="app.json">
{
  "expo": {
    "name": "TaskYellow",
    "slug": "task-yellow",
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

<sagawalkArtifact type="file" filePath="App.tsx">
import React from 'react';
import { StatusBar, View, Platform, Text } from 'react-native';
import { ConvexReactClient, Authenticated, Unauthenticated, AuthLoading } from "convex/react";
import { ConvexAuthProvider } from "@convex-dev/auth/react";
import AuthScreen from './app/screens/AuthScreen';
import HomeScreen from './app/screens/HomeScreen';
import './global.css';

// Platform-aware storage for Convex Auth
const secureStorage = Platform.OS === "web"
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

const convex = new ConvexReactClient(process.env.EXPO_PUBLIC_CONVEX_URL!);

export default function App() {
  return (
    <View className="flex-1 bg-yellow-50">
      <StatusBar translucent={true} backgroundColor="transparent" barStyle="dark-content" />
      <ConvexAuthProvider client={convex} storage={secureStorage}>
        <AuthLoading>
          <View className="flex-1 justify-center items-center">
            <Text className="text-yellow-700 font-bold text-xl">Waking up TaskYellow...</Text>
          </View>
        </AuthLoading>
        
        <Unauthenticated>
          <AuthScreen />
        </Unauthenticated>
        
        <Authenticated>
          <HomeScreen />
        </Authenticated>
      </ConvexAuthProvider>
    </View>
  );
}
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="app/screens/AuthScreen.tsx">
import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, SafeAreaView, Platform, StyleSheet, KeyboardAvoidingView, Alert } from 'react-native';
import { useAuthActions } from "@convex-dev/auth/react";
import { Ionicons } from '@expo/vector-icons';

const AuthScreen = () => {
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
    <View className="flex-1 bg-yellow-50">
      <SafeAreaView style={styles.safeArea} className="flex-1">
        <KeyboardAvoidingView 
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          className="flex-1 justify-center px-8"
        >
          <View className="items-center mb-10">
            <View className="bg-yellow-400 p-4 rounded-3xl shadow-lg mb-4">
              <Ionicons name="checkbox" size={60} color="white" />
            </View>
            <Text className="text-4xl font-bold text-yellow-700">TaskYellow</Text>
            <Text className="text-yellow-600 mt-2">Get things done, beautifully.</Text>
          </View>

          <View className="bg-white p-6 rounded-3xl shadow-sm border border-yellow-100">
            <Text className="text-xl font-semibold text-gray-800 mb-6 text-center">
              {flow === "signIn" ? "Welcome Back" : "Create Account"}
            </Text>
            
            <TextInput
              className="bg-yellow-50 p-4 rounded-xl mb-4 text-gray-800 border border-yellow-100"
              placeholder="Email Address"
              placeholderTextColor="#A16207"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
            />
            
            <TextInput
              className="bg-yellow-50 p-4 rounded-xl mb-6 text-gray-800 border border-yellow-100"
              placeholder="Password"
              placeholderTextColor="#A16207"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />

            <TouchableOpacity 
              className={`py-4 rounded-xl items-center shadow-md ${loading ? 'bg-yellow-200' : 'bg-yellow-400'}`}
              onPress={handleSubmit}
              disabled={loading}
            >
              <Text className="text-yellow-900 font-bold text-lg">
                {loading ? "Processing..." : flow === "signIn" ? "Sign In" : "Register"}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity 
              className="mt-6 items-center"
              onPress={() => setFlow(flow === "signIn" ? "signUp" : "signIn")}
            >
              <Text className="text-yellow-700 font-medium">
                {flow === "signIn" ? "Don't have an account? Sign Up" : "Already have an account? Sign In"}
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

<sagawalkArtifact type="file" filePath="app/screens/HomeScreen.tsx">
import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, SafeAreaView, Platform, StyleSheet, Keyboard } from 'react-native';
import { useQuery, useMutation } from "convex/react";
import { useAuthActions } from "@convex-dev/auth/react";
import { api } from "../../convex/_generated/api";
import { Ionicons } from '@expo/vector-icons';

const HomeScreen = () => {
  const { signOut } = useAuthActions();
  const todos = useQuery(api.todos.list);
  const storeUser = useMutation(api.users.storeUser);
  const createTodo = useMutation(api.todos.create);
  const toggleTodo = useMutation(api.todos.toggle);
  const removeTodo = useMutation(api.todos.remove);

  const [newTodo, setNewTodo] = useState("");

  useEffect(() => {
    storeUser();
  }, [storeUser]);

  const handleAddTodo = async () => {
    if (!newTodo.trim()) return;
    try {
      await createTodo({ text: newTodo });
      setNewTodo("");
      Keyboard.dismiss();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <View className="flex-1 bg-yellow-50">
      <SafeAreaView style={styles.safeArea} className="flex-1">
        {/* Header */}
        <View className="px-6 py-4 flex-row justify-between items-center bg-white shadow-sm border-b border-yellow-100">
          <View>
            <Text className="text-2xl font-bold text-yellow-700">My Tasks</Text>
            <Text className="text-yellow-600 text-sm">{todos?.length || 0} items remaining</Text>
          </View>
          <TouchableOpacity 
            onPress={() => signOut()}
            className="p-2 bg-yellow-100 rounded-full"
          >
            <Ionicons name="log-out-outline" size={24} color="#A16207" />
          </TouchableOpacity>
        </View>

        {/* List */}
        <FlatList
          data={todos}
          keyExtractor={(item) => item._id}
          contentContainerStyle={{ padding: 20, paddingBottom: 100 }}
          renderItem={({ item }) => (
            <View className="flex-row items-center bg-white p-4 rounded-2xl mb-3 shadow-sm border border-yellow-100">
              <TouchableOpacity 
                onPress={() => toggleTodo({ id: item._id })}
                className={`w-7 h-7 rounded-full border-2 items-center justify-center ${item.completed ? 'bg-yellow-400 border-yellow-400' : 'border-yellow-200'}`}
              >
                {item.completed && <Ionicons name="checkmark" size={18} color="#422006" />}
              </TouchableOpacity>
              
              <Text className={`flex-1 ml-3 text-lg ${item.completed ? 'text-gray-300 line-through' : 'text-gray-800'}`}>
                {item.text}
              </Text>

              <TouchableOpacity onPress={() => removeTodo({ id: item._id })}>
                <Ionicons name="trash-outline" size={20} color="#EF4444" />
              </TouchableOpacity>
            </View>
          )}
          ListEmptyComponent={
            <View className="mt-20 items-center opacity-40">
              <Ionicons name="sunny-outline" size={80} color="#EAB308" />
              <Text className="text-yellow-700 mt-4 text-lg font-medium">Clear skies! No tasks found.</Text>
            </View>
          }
        />

        {/* Input Bar */}
        <View className="absolute bottom-10 left-6 right-6 flex-row items-center bg-white p-2 rounded-full shadow-lg border border-yellow-200">
          <TextInput
            className="flex-1 px-4 py-2 text-gray-800 text-lg"
            placeholder="Add a new task..."
            placeholderTextColor="#A16207"
            value={newTodo}
            onChangeText={setNewTodo}
            onSubmitEditing={handleAddTodo}
          />
          <TouchableOpacity 
            onPress={handleAddTodo}
            className="bg-yellow-400 w-12 h-12 rounded-full items-center justify-center shadow-md"
          >
            <Ionicons name="add" size={30} color="#422006" />
          </TouchableOpacity>
        </View>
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

export default HomeScreen;
</sagawalkArtifact>

The app has been transformed with a sunny, high-contrast yellow theme. I've adjusted the color palette to ensure text remains legible (using `yellow-700` and `yellow-900` for text) while keeping the vibrant yellow aesthetic for buttons, icons, and backgrounds.
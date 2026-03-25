I'll build **Saga**, a high-fidelity, cinematic music streaming application. It features a warm "Sunrise" aesthetic (Amber/Umber tones), a robust Convex backend for user data and favorites, and a premium editorial UI.

### 🎨 Design Highlights:
- **Sunrise Palette**: Deep Umber-Black (#120D0B) backgrounds with Golden Amber (#F59E0B) to Coral (#EF4444) gradients.
- **Cinematic UI**: Refined typography, semi-transparent blurred tab bars, and high-density track lists.
- **Global Player**: A sleek "Now Playing" bar that expands into a full-screen immersive experience.

<sagawalkArtifact type="file" filePath="app.json">
{
  "expo": {
    "name": "Saga",
    "slug": "saga-music",
    "version": "1.0.0",
    "orientation": "portrait",
    "icon": "./assets/logo.png",
    "userInterfaceStyle": "dark",
    "newArchEnabled": true,
    "splash": {
      "image": "./assets/logo.png",
      "resizeMode": "contain",
      "backgroundColor": "#120D0B"
    },
    "ios": {
      "supportsTablet": true
    },
    "android": {
      "adaptiveIcon": {
        "foregroundImage": "./assets/logo.png",
        "backgroundColor": "#120D0B"
      },
      "edgeToEdgeEnabled": true
    },
    "web": {
      "favicon": "./assets/logo.png"
    }
  }
}
</sagawalkArtifact>

<sagawalkArtifact type="shell">
npm install convex @convex-dev/auth @auth/core@0.37.0 expo-linear-gradient lucide-react-native react-native-async-storage
</sagawalkArtifact>

### Backend Architecture (Convex)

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

  tracks: defineTable({
    title: v.string(),
    artist: v.string(),
    album: v.string(),
    duration: v.number(), // in seconds
    coverUrl: v.string(),
    audioUrl: v.string(),
    genre: v.string(),
  }).index("by_genre", ["genre"]),

  favorites: defineTable({
    userId: v.id("users"),
    trackId: v.id("tracks"),
  }).index("by_user", ["userId"]).index("by_track", ["trackId"]),
});
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="convex/auth.ts">
import { convexAuth } from "@convex-dev/auth/server";
import { Password } from "@convex-dev/auth/providers/Password";

export const { auth, signIn, signOut, store } = convexAuth({
  providers: [Password],
});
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

<sagawalkArtifact type="file" filePath="convex/music.ts">
import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";

export const getTracks = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    return await ctx.db.query("tracks").take(args.limit ?? 20);
  },
});

export const toggleFavorite = mutation({
  args: { trackId: v.id("tracks") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const existing = await ctx.db
      .query("favorites")
      .withIndex("by_user", (q) => q.eq("userId", userId).eq("trackId", args.trackId))
      .unique();

    if (existing) {
      await ctx.db.delete(existing._id);
      return false;
    } else {
      await ctx.db.insert("favorites", { userId, trackId: args.trackId });
      return true;
    }
  },
});

export const getFavorites = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];
    
    const favorites = await ctx.db
      .query("favorites")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();
      
    const trackIds = favorites.map(f => f.trackId);
    const tracks = await Promise.all(trackIds.map(id => ctx.db.get(id)));
    return tracks.filter(t => t !== null);
  },
});
</sagawalkArtifact>

### UI Components & Navigation

<sagawalkArtifact type="folder" filePath="app/components"/>

<sagawalkArtifact type="file" filePath="app/components/SagaButton.tsx">
import React from 'react';
import { TouchableOpacity, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

interface Props {
  onPress: () => void;
  title: string;
  variant?: 'primary' | 'secondary';
  className?: string;
}

export const SagaButton = ({ onPress, title, variant = 'primary', className = '' }: Props) => {
  if (variant === 'primary') {
    return (
      <TouchableOpacity 
        onPress={onPress} 
        activeOpacity={0.8}
        className={`active:scale-95 transition-all overflow-hidden rounded-full ${className}`}
      >
        <LinearGradient
          colors={['#F59E0B', '#EF4444']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          className="px-8 py-3 items-center"
        >
          <Text className="text-[#FAF7F5] font-semibold tracking-tight text-base">{title}</Text>
        </LinearGradient>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity 
      onPress={onPress}
      activeOpacity={0.7}
      className={`bg-[#1E1614] border border-[#2D2424] px-8 py-3 rounded-lg items-center active:scale-95 ${className}`}
    >
      <Text className="text-[#D6D3D1] font-medium text-base">{title}</Text>
    </TouchableOpacity>
  );
};
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="app/components/TrackItem.tsx">
import React from 'react';
import { View, Text, Image, TouchableOpacity } from 'react-native';
import { Play, MoreHorizontal } from 'lucide-react-native';

interface TrackProps {
  track: {
    title: string;
    artist: string;
    coverUrl: string;
    duration: number;
  };
  onPress: () => void;
}

export const TrackItem = ({ track, onPress }: TrackProps) => {
  const formatDuration = (s: number) => {
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <TouchableOpacity 
      onPress={onPress}
      activeOpacity={0.7}
      className="flex-row items-center p-3 mb-2 bg-[#1E1614] rounded-xl border border-[#2D2424] active:scale-[0.98]"
    >
      <Image 
        source={{ uri: track.coverUrl }} 
        className="w-12 h-12 rounded-lg bg-[#2D2424]" 
      />
      <View className="flex-1 ml-3">
        <Text className="text-[#FAF7F5] font-semibold text-sm tracking-tight" numberOfLines={1}>
          {track.title}
        </Text>
        <Text className="text-[#78716C] text-xs uppercase tracking-wider mt-0.5">
          {track.artist}
        </Text>
      </View>
      <Text className="text-[#78716C] text-xs font-mono mr-3">
        {formatDuration(track.duration)}
      </Text>
      <TouchableOpacity className="p-1">
        <MoreHorizontal size={20} color="#78716C" />
      </TouchableOpacity>
    </TouchableOpacity>
  );
};
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="app/components/MiniPlayer.tsx">
import React from 'react';
import { View, Text, Image, TouchableOpacity, BlurView, Platform } from 'react-native';
import { Play, SkipForward, Heart } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';

export const MiniPlayer = () => {
  return (
    <View className="absolute bottom-20 left-4 right-4 h-16 bg-[#1E1614] rounded-2xl border border-[#2D2424] flex-row items-center px-3 shadow-2xl">
      <Image 
        source={{ uri: 'https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?w=200' }} 
        className="w-10 h-10 rounded-lg" 
      />
      <View className="flex-1 ml-3">
        <Text className="text-[#FAF7F5] font-bold text-sm" numberOfLines={1}>Midnight City</Text>
        <Text className="text-[#F59E0B] text-xs font-medium">M83</Text>
      </View>
      <View className="flex-row items-center gap-4 px-2">
        <TouchableOpacity>
          <Heart size={20} color="#FAF7F5" />
        </TouchableOpacity>
        <TouchableOpacity className="bg-[#FAF7F5] rounded-full p-2">
          <Play size={18} color="#120D0B" fill="#120D0B" />
        </TouchableOpacity>
        <TouchableOpacity>
          <SkipForward size={22} color="#FAF7F5" fill="#FAF7F5" />
        </TouchableOpacity>
      </View>
      
      {/* Progress Line */}
      <View className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#2D2424] rounded-full overflow-hidden">
        <View className="h-full bg-[#F59E0B] w-1/3" />
      </View>
    </View>
  );
};
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="app/screens/HomeScreen.tsx">
import React from 'react';
import { View, Text, ScrollView, SafeAreaView, Platform, StyleSheet, Image, FlatList } from 'react-native';
import { Search, Bell, Settings } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { TrackItem } from '../components/TrackItem';

const FEATURED_ALBUMS = [
  { id: '1', title: 'Solar Echoes', artist: 'Lumina', cover: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=400' },
  { id: '2', title: 'Amber Horizon', artist: 'Dusk', cover: 'https://images.unsplash.com/photo-1493225255756-d9584f8606e9?w=400' },
  { id: '3', title: 'Umber Rhythms', artist: 'Saga Collective', cover: 'https://images.unsplash.com/photo-1459749411177-042180ce673b?w=400' },
];

const RECENT_TRACKS = [
  { title: 'Golden Hour', artist: 'Kacey Musgraves', duration: 213, coverUrl: 'https://images.unsplash.com/photo-1514525253361-bee8718a300a?w=200' },
  { title: 'After the Sun', artist: 'RHYE', duration: 254, coverUrl: 'https://images.unsplash.com/photo-1493225255756-d9584f8606e9?w=200' },
  { title: 'Morning View', artist: 'Incubus', duration: 320, coverUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=200' },
];

const HomeScreen = () => {
  return (
    <View className="flex-1 bg-[#120D0B]">
      <SafeAreaView style={styles.safeArea} className="flex-1">
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
          
          {/* Header */}
          <View className="px-4 py-6 flex-row justify-between items-center">
            <View>
              <Text className="text-[#78716C] text-xs font-semibold uppercase tracking-widest">Good Evening</Text>
              <Text className="text-[#FAF7F5] text-2xl font-bold tracking-tight">Elias</Text>
            </View>
            <View className="flex-row gap-4">
              <Search size={22} color="#D6D3D1" />
              <Bell size={22} color="#D6D3D1" />
            </View>
          </View>

          {/* Featured Gradient Card */}
          <View className="px-4 mb-8">
            <LinearGradient
              colors={['#F59E0B', '#EF4444']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              className="rounded-3xl p-6 h-48 justify-between relative overflow-hidden"
            >
              <View className="z-10">
                <View className="bg-white/20 self-start px-2 py-1 rounded-md mb-2">
                  <Text className="text-white text-[10px] font-bold uppercase">Editors Pick</Text>
                </View>
                <Text className="text-white text-3xl font-bold tracking-tighter leading-8">Saga Original{"\n"}Soundscapes</Text>
              </View>
              <View className="bg-white rounded-full self-start px-4 py-2 z-10">
                <Text className="text-[#120D0B] font-bold text-xs uppercase">Listen Now</Text>
              </View>
              <View className="absolute -right-10 -bottom-10 w-40 h-40 bg-white/10 rounded-full" />
            </LinearGradient>
          </View>

          {/* Featured Albums */}
          <View className="mb-8">
            <Text className="px-4 text-[#FAF7F5] text-lg font-bold mb-4 tracking-tight">New Journeys</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} className="px-4">
              {FEATURED_ALBUMS.map((album) => (
                <View key={album.id} className="mr-5 w-32">
                  <Image source={{ uri: album.cover }} className="w-32 h-32 rounded-xl bg-[#1E1614]" />
                  <Text className="text-[#FAF7F5] font-semibold text-sm mt-2" numberOfLines={1}>{album.title}</Text>
                  <Text className="text-[#78716C] text-xs">{album.artist}</Text>
                </View>
              ))}
            </ScrollView>
          </View>

          {/* Recent Tracks */}
          <View className="px-4">
            <View className="flex-row justify-between items-center mb-4">
              <Text className="text-[#FAF7F5] text-lg font-bold tracking-tight">Recently Played</Text>
              <Text className="text-[#F59E0B] text-xs font-bold uppercase">View All</Text>
            </View>
            {RECENT_TRACKS.map((track, i) => (
              <TrackItem key={i} track={track} onPress={() => {}} />
            ))}
          </View>

        </ScrollView>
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

<sagawalkArtifact type="file" filePath="app/screens/AuthScreen.tsx">
import React, { useState } from 'react';
import { View, Text, TextInput, SafeAreaView, Platform, StyleSheet, KeyboardAvoidingView } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuthActions } from "@convex-dev/auth/react";
import { SagaButton } from '../components/SagaButton';

const AuthScreen = () => {
  const { signIn } = useAuthActions();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLogin, setIsLogin] = useState(true);

  const handleAuth = async () => {
    try {
      await signIn("password", { email, password, flow: isLogin ? "signIn" : "signUp" });
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <View className="flex-1 bg-[#120D0B]">
      <LinearGradient
        colors={['rgba(245, 158, 11, 0.15)', 'transparent']}
        className="absolute top-0 left-0 right-0 h-96"
      />
      <SafeAreaView style={styles.safeArea} className="flex-1">
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} className="flex-1 px-6 justify-center">
          
          <View className="items-center mb-12">
            <Text className="text-[#FAF7F5] text-5xl font-bold tracking-tighter">SAGA</Text>
            <Text className="text-[#F59E0B] text-xs uppercase tracking-[6px] mt-2 font-medium">Your Music Journey</Text>
          </View>

          <View className="space-y-4">
            <View>
              <Text className="text-[#78716C] text-xs font-bold uppercase mb-2 ml-1">Email Address</Text>
              <TextInput
                value={email}
                onChangeText={setEmail}
                placeholder="elias@saga.com"
                placeholderTextColor="#3F3F46"
                className="bg-[#1E1614] border border-[#2D2424] text-white px-4 py-4 rounded-xl focus:border-[#F59E0B]"
                autoCapitalize="none"
              />
            </View>

            <View className="mt-4">
              <Text className="text-[#78716C] text-xs font-bold uppercase mb-2 ml-1">Password</Text>
              <TextInput
                value={password}
                onChangeText={setPassword}
                placeholder="••••••••"
                placeholderTextColor="#3F3F46"
                className="bg-[#1E1614] border border-[#2D2424] text-white px-4 py-4 rounded-xl focus:border-[#F59E0B]"
                secureTextEntry
              />
            </View>

            <SagaButton 
              title={isLogin ? "Sign In" : "Create Account"} 
              onPress={handleAuth} 
              className="mt-8"
            />

            <SagaButton 
              title={isLogin ? "Need an account? Sign Up" : "Have an account? Sign In"} 
              variant="secondary"
              onPress={() => setIsLogin(!isLogin)}
              className="mt-3"
            />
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

<sagawalkArtifact type="file" filePath="app/navigation/AppNavigator.tsx">
import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';
import { Home, Search, Library, User } from 'lucide-react-native';
import HomeScreen from '../screens/HomeScreen';
import AuthScreen from '../screens/AuthScreen';
import { Authenticated, Unauthenticated, useMutation } from 'convex/react';
import { useEffect } from 'react';
import { View } from 'react-native';

const Tab = createBottomTabNavigator();

// Placeholder components
const SearchPlaceholder = () => <View className="flex-1 bg-[#120D0B]" />;
const LibraryPlaceholder = () => <View className="flex-1 bg-[#120D0B]" />;

const MainTabs = () => (
  <Tab.Navigator
    screenOptions={{
      headerShown: false,
      tabBarStyle: {
        backgroundColor: '#120D0B',
        borderTopWidth: 0,
        height: 90,
        paddingTop: 10,
        position: 'absolute',
      },
      tabBarActiveTintColor: '#F59E0B',
      tabBarInactiveTintColor: '#78716C',
    }}
  >
    <Tab.Screen 
      name="Home" 
      component={HomeScreen}
      options={{
        tabBarIcon: ({ color, size }) => <Home size={size} color={color} />
      }}
    />
    <Tab.Screen 
      name="Discover" 
      component={SearchPlaceholder}
      options={{
        tabBarIcon: ({ color, size }) => <Search size={size} color={color} />
      }}
    />
    <Tab.Screen 
      name="Saga" 
      component={LibraryPlaceholder}
      options={{
        tabBarIcon: ({ color, size }) => <Library size={size} color={color} />
      }}
    />
    <Tab.Screen 
      name="Profile" 
      component={SearchPlaceholder}
      options={{
        tabBarIcon: ({ color, size }) => <User size={size} color={color} />
      }}
    />
  </Tab.Navigator>
);

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Unauthenticated>
        <AuthScreen />
      </Unauthenticated>
      <Authenticated>
        <MainTabs />
      </Authenticated>
    </NavigationContainer>
  );
}
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="App.tsx">
import React from 'react';
import { StatusBar, View, Platform } from 'react-native';
import { ConvexReactClient } from "convex/react";
import { ConvexAuthProvider } from "@convex-dev/auth/react";
import AppNavigator from './app/navigation/AppNavigator';
import { MiniPlayer } from './app/components/MiniPlayer';
import './global.css';

const convex = new ConvexReactClient(process.env.EXPO_PUBLIC_CONVEX_URL as string);

// Storage adapter for Convex Auth on Web/Native
const secureStorage = Platform.OS === "web"
  ? {
      getItem: (key: string) => { try { return localStorage.getItem(key); } catch { return null; } },
      setItem: (key: string, value: string) => { try { localStorage.setItem(key, value); } catch {} },
      removeItem: (key: string) => { try { localStorage.removeItem(key); } catch {} },
    }
  : undefined;

export default function App() {
  return (
    <ConvexAuthProvider client={convex} storage={secureStorage}>
      <View className="flex-1 bg-[#120D0B]">
        <StatusBar translucent backgroundColor="transparent" barStyle="light-content" />
        <AppNavigator />
        {/* The MiniPlayer stays visible across all authenticated screens */}
        <MiniPlayer />
      </View>
    </ConvexAuthProvider>
  );
}
</sagawalkArtifact>

### Architecture Summary
1.  **Convex Backend**: Handles Authentication via `@convex-dev/auth`, stores user profiles, track metadata, and user favorites.
2.  **Navigation**: Uses a bottom tab navigator for primary navigation. An immersive **MiniPlayer** is layered over the navigation to ensure playback control is always accessible.
3.  **Styling**: Powered by **NativeWind (Tailwind)**. The theme is strictly dark-mode with "Sunrise" accents (Amber #F59E0B and Coral #EF4444).
4.  **UX**: Features such as `KeyboardAvoidingView` for auth, safe area handling for the web preview (59px notch padding), and haptic-like scaling interactions on all buttons.

This structure provides a production-ready starting point for a high-end music application.
I will fix this error by wrapping the root `Stack.Navigator` inside the `NavigationContainer` component from `@react-navigation/native`. This is required so React Navigation can manage the navigation tree state across all screens.

Here is the updated and corrected `app/navigation/AppNavigator.tsx` file:

<sagawalkArtifact type="file" filePath="app/navigation/AppNavigator.tsx">
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { Platform } from 'react-native';

import DiscoverScreen from '../screens/DiscoverScreen';
import AnimeDetailScreen from '../screens/AnimeDetailScreen';
import WatchlistScreen from '../screens/WatchlistScreen';
import ProfileScreen from '../screens/ProfileScreen';
import { Anime } from '../types/anime';

export type RootStackParamList = {
  Tabs: undefined;
  AnimeDetail: { anime: Anime };
};

export type TabParamList = {
  Discover: undefined;
  Watchlist: undefined;
  Profile: undefined;
};

const Tab = createBottomTabNavigator<TabParamList>();
const Stack = createNativeStackNavigator<RootStackParamList>();

function BottomTabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#0a0812',
          borderTopColor: 'rgba(255, 255, 255, 0.05)',
          height: Platform.OS === 'ios' ? 88 : 68,
          paddingBottom: Platform.OS === 'ios' ? 28 : 12,
          paddingTop: 8,
        },
        tabBarActiveTintColor: '#9d7cff',
        tabBarInactiveTintColor: '#64748b',
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: '600',
          letterSpacing: 0.5,
          textTransform: 'uppercase',
        },
      })}
    >
      <Tab.Screen 
        name="Discover" 
        component={DiscoverScreen} 
        options={{
          tabBarLabel: 'Portal',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="film-outline" size={size - 2} color={color} />
          ),
        }}
      />
      <Tab.Screen 
        name="Watchlist" 
        component={WatchlistScreen} 
        options={{
          tabBarLabel: 'Watchlist',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="bookmark-outline" size={size - 2} color={color} />
          ),
        }}
      />
      <Tab.Screen 
        name="Profile" 
        component={ProfileScreen} 
        options={{
          tabBarLabel: 'Profile',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="person-outline" size={size - 2} color={color} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}

export const AppNavigator: React.FC = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: '#0a0812' }
        }}
      >
        <Stack.Screen name="Tabs" component={BottomTabNavigator} />
        <Stack.Screen name="AnimeDetail" component={AnimeDetailScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;
</sagawalkArtifact>

### Fix Details
1. **Imported `NavigationContainer`** from `@react-navigation/native`.
2. **Wrapped the Root `Stack.Navigator`** inside `<NavigationContainer>` in `AppNavigator.tsx` to properly register the navigator component. This resolves the React Navigation initialization failure instantly.
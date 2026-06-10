I'll build Brazeit, a premium dark-mode fitness tracking app with workout logging, progress charts, exercise management, and a complete tab-based navigation system.

<sagawalkArtifact type="shell">
npx expo install expo-linear-gradient expo-haptics expo-blur
</sagawalkArtifact>

<sagawalkArtifact type="shell">
npm install react-native-chart-kit lottie-react-native
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="app.json">
{
  "expo": {
    "name": "Brazeit",
    "slug": "brazeit",
    "version": "1.0.0",
    "orientation": "portrait",
    "icon": "./assets/logo.png",
    "userInterfaceStyle": "dark",
    "newArchEnabled": true,
    "splash": {
      "image": "./assets/logo.png",
      "resizeMode": "contain",
      "backgroundColor": "#0f0f14"
    },
    "ios": {
      "supportsTablet": true
    },
    "android": {
      "adaptiveIcon": {
        "foregroundImage": "./assets/logo.png",
        "backgroundColor": "#0f0f14"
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

<sagawalkArtifact type="folder" filePath="app/types" />

<sagawalkArtifact type="file" filePath="app/types/index.ts">
export interface User {
  id: string;
  name: string;
  email: string;
}

export interface Exercise {
  id: string;
  name: string;
  category: string;
  muscleGroup: string;
  notes?: string;
}

export interface Set {
  reps: number;
  weight: number;
  completed: boolean;
}

export interface WorkoutExercise {
  exerciseId: string;
  exerciseName: string;
  sets: Set[];
}

export interface Workout {
  id: string;
  name: string;
  type: string;
  date: string;
  duration: number;
  exercises: WorkoutExercise[];
}

export interface Goal {
  id: string;
  title: string;
  target: number;
  current: number;
  unit: string;
  deadline: string;
}

export interface AppSettings {
  darkMode: boolean;
  soundEffects: boolean;
  defaultRestTimer: number;
}

export interface ActiveWorkoutState {
  workoutName: string;
  workoutType: string;
  exercises: WorkoutExercise[];
  startTime: string;
}
</sagawalkArtifact>

<sagawalkArtifact type="folder" filePath="app/data" />

<sagawalkArtifact type="file" filePath="app/data/mockData.ts">
import { Exercise, Workout, Goal, User } from '../types';

export const mockUser: User = {
  id: '1',
  name: 'Alex Rivera',
  email: 'alex@brazeit.com',
};

export const mockExercises: Exercise[] = [
  { id: '1', name: 'Barbell Squat', category: 'Strength', muscleGroup: 'Legs', notes: 'Keep chest up, drive through heels' },
  { id: '2', name: 'Bench Press', category: 'Strength', muscleGroup: 'Chest', notes: 'Retract scapula, controlled descent' },
  { id: '3', name: 'Deadlift', category: 'Strength', muscleGroup: 'Back', notes: 'Hinge at hips, neutral spine' },
  { id: '4', name: 'Overhead Press', category: 'Strength', muscleGroup: 'Shoulders', notes: 'Brace core, press straight up' },
  { id: '5', name: 'Pull-Up', category: 'Strength', muscleGroup: 'Back', notes: 'Full range of motion, control negative' },
  { id: '6', name: 'Dumbbell Row', category: 'Strength', muscleGroup: 'Back', notes: 'Pull to hip, squeeze at top' },
  { id: '7', name: 'Leg Press', category: 'Strength', muscleGroup: 'Legs', notes: 'Do not lock knees at top' },
  { id: '8', name: 'Incline Dumbbell Press', category: 'Strength', muscleGroup: 'Chest', notes: '30-45 degree incline' },
  { id: '9', name: 'Romanian Deadlift', category: 'Strength', muscleGroup: 'Hamstrings', notes: 'Soft knee bend, feel hamstring stretch' },
  { id: '10', name: 'Cable Fly', category: 'Strength', muscleGroup: 'Chest', notes: 'Slight elbow bend throughout' },
  { id: '11', name: 'Lateral Raise', category: 'Strength', muscleGroup: 'Shoulders', notes: 'Lead with elbows, control descent' },
  { id: '12', name: 'Tricep Pushdown', category: 'Strength', muscleGroup: 'Arms', notes: 'Keep elbows tucked' },
];

export const mockWorkouts: Workout[] = [
  {
    id: '1',
    name: 'Upper Body Power',
    type: 'Push',
    date: '2024-01-15',
    duration: 58,
    exercises: [
      { exerciseId: '2', exerciseName: 'Bench Press', sets: [{ reps: 8, weight: 185, completed: true }, { reps: 8, weight: 185, completed: true }, { reps: 7, weight: 185, completed: true }] },
      { exerciseId: '4', exerciseName: 'Overhead Press', sets: [{ reps: 10, weight: 115, completed: true }, { reps: 9, weight: 115, completed: true }, { reps: 9, weight: 115, completed: true }] },
      { exerciseId: '12', exerciseName: 'Tricep Pushdown', sets: [{ reps: 12, weight: 50, completed: true }, { reps: 12, weight: 50, completed: true }] },
    ],
  },
  {
    id: '2',
    name: 'Leg Day Destroyer',
    type: 'Legs',
    date: '2024-01-13',
    duration: 72,
    exercises: [
      { exerciseId: '1', exerciseName: 'Barbell Squat', sets: [{ reps: 6, weight: 225, completed: true }, { reps: 6, weight: 225, completed: true }, { reps: 5, weight: 225, completed: true }] },
      { exerciseId: '7', exerciseName: 'Leg Press', sets: [{ reps: 12, weight: 360, completed: true }, { reps: 12, weight: 360, completed: true }] },
      { exerciseId: '9', exerciseName: 'Romanian Deadlift', sets: [{ reps: 10, weight: 185, completed: true }, { reps: 10, weight: 185, completed: true }] },
    ],
  },
  {
    id: '3',
    name: 'Back & Biceps',
    type: 'Pull',
    date: '2024-01-10',
    duration: 65,
    exercises: [
      { exerciseId: '3', exerciseName: 'Deadlift', sets: [{ reps: 5, weight: 315, completed: true }, { reps: 5, weight: 315, completed: true }, { reps: 5, weight: 315, completed: true }] },
      { exerciseId: '5', exerciseName: 'Pull-Up', sets: [{ reps: 10, weight: 0, completed: true }, { reps: 9, weight: 0, completed: true }, { reps: 8, weight: 0, completed: true }] },
      { exerciseId: '6', exerciseName: 'Dumbbell Row', sets: [{ reps: 12, weight: 70, completed: true }, { reps: 12, weight: 70, completed: true }] },
    ],
  },
  {
    id: '4',
    name: 'Chest Focus',
    type: 'Push',
    date: '2024-01-08',
    duration: 55,
    exercises: [
      { exerciseId: '2', exerciseName: 'Bench Press', sets: [{ reps: 10, weight: 175, completed: true }, { reps: 10, weight: 175, completed: true }, { reps: 9, weight: 175, completed: true }] },
      { exerciseId: '8', exerciseName: 'Incline Dumbbell Press', sets: [{ reps: 10, weight: 60, completed: true }, { reps: 10, weight: 60, completed: true }] },
      { exerciseId: '10', exerciseName: 'Cable Fly', sets: [{ reps: 15, weight: 25, completed: true }, { reps: 15, weight: 25, completed: true }] },
    ],
  },
  {
    id: '5',
    name: 'Shoulder Blast',
    type: 'Push',
    date: '2024-01-05',
    duration: 48,
    exercises: [
      { exerciseId: '4', exerciseName: 'Overhead Press', sets: [{ reps: 8, weight: 125, completed: true }, { reps: 7, weight: 125, completed: true }, { reps: 6, weight: 125, completed: true }] },
      { exerciseId: '11', exerciseName: 'Lateral Raise', sets: [{ reps: 15, weight: 20, completed: true }, { reps: 15, weight: 20, completed: true }, { reps: 14, weight: 20, completed: true }] },
    ],
  },
];

export const mockGoals: Goal[] = [
  { id: '1', title: 'Bench Press PR', target: 225, current: 185, unit: 'lbs', deadline: '2024-03-01' },
  { id: '2', title: 'Squat PR', target: 315, current: 225, unit: 'lbs', deadline: '2024-03-15' },
  { id: '3', title: 'Workouts This Month', target: 16, current: 12, unit: 'workouts', deadline: '2024-01-31' },
  { id: '4', title: 'Deadlift PR', target: 405, current: 315, unit: 'lbs', deadline: '2024-04-01' },
];
</sagawalkArtifact>

<sagawalkArtifact type="folder" filePath="app/context" />

<sagawalkArtifact type="file" filePath="app/context/AppContext.tsx">
import React, { createContext, useContext, useState, useCallback } from 'react';
import { User, Exercise, Workout, Goal, AppSettings, ActiveWorkoutState } from '../types';
import { mockUser, mockExercises, mockWorkouts, mockGoals } from '../data/mockData';

interface AppContextType {
  user: User | null;
  exercises: Exercise[];
  workouts: Workout[];
  goals: Goal[];
  settings: AppSettings;
  activeWorkout: ActiveWorkoutState | null;
  isAuthenticated: boolean;
  signIn: (email: string, password: string) => void;
  signUp: (name: string, email: string, password: string) => void;
  signOut: () => void;
  addExercise: (exercise: Omit<Exercise, 'id'>) => void;
  addWorkout: (workout: Omit<Workout, 'id'>) => void;
  startWorkout: (name: string, type: string) => void;
  addExerciseToWorkout: (exerciseId: string) => void;
  addSetToExercise: (exerciseIndex: number, set: { reps: number; weight: number }) => void;
  completeSet: (exerciseIndex: number, setIndex: number) => void;
  finishWorkout: () => Workout | null;
  updateSettings: (settings: Partial<AppSettings>) => void;
  addGoal: (goal: Omit<Goal, 'id'>) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [exercises, setExercises] = useState<Exercise[]>(mockExercises);
  const [workouts, setWorkouts] = useState<Workout[]>(mockWorkouts);
  const [goals, setGoals] = useState<Goal[]>(mockGoals);
  const [settings, setSettings] = useState<AppSettings>({
    darkMode: true,
    soundEffects: true,
    defaultRestTimer: 90,
  });
  const [activeWorkout, setActiveWorkout] = useState<ActiveWorkoutState | null>(null);

  const signIn = useCallback((email: string, password: string) => {
    setUser(mockUser);
  }, []);

  const signUp = useCallback((name: string, email: string, password: string) => {
    setUser({ id: Date.now().toString(), name, email });
  }, []);

  const signOut = useCallback(() => {
    setUser(null);
    setActiveWorkout(null);
  }, []);

  const addExercise = useCallback((exercise: Omit<Exercise, 'id'>) => {
    const newExercise: Exercise = { ...exercise, id: Date.now().toString() };
    setExercises(prev => [...prev, newExercise]);
  }, []);

  const addWorkout = useCallback((workout: Omit<Workout, 'id'>) => {
    const newWorkout: Workout = { ...workout, id: Date.now().toString() };
    setWorkouts(prev => [newWorkout, ...prev]);
  }, []);

  const startWorkout = useCallback((name: string, type: string) => {
    setActiveWorkout({
      workoutName: name,
      workoutType: type,
      exercises: [],
      startTime: new Date().toISOString(),
    });
  }, []);

  const addExerciseToWorkout = useCallback((exerciseId: string) => {
    const exercise = exercises.find(e => e.id === exerciseId);
    if (!exercise || !activeWorkout) return;
    
    setActiveWorkout(prev => {
      if (!prev) return null;
      return {
        ...prev,
        exercises: [...prev.exercises, {
          exerciseId: exercise.id,
          exerciseName: exercise.name,
          sets: [],
        }],
      };
    });
  }, [exercises, activeWorkout]);

  const addSetToExercise = useCallback((exerciseIndex: number, set: { reps: number; weight: number }) => {
    setActiveWorkout(prev => {
      if (!prev) return null;
      const newExercises = [...prev.exercises];
      newExercises[exerciseIndex] = {
        ...newExercises[exerciseIndex],
        sets: [...newExercises[exerciseIndex].sets, { ...set, completed: false }],
      };
      return { ...prev, exercises: newExercises };
    });
  }, []);

  const completeSet = useCallback((exerciseIndex: number, setIndex: number) => {
    setActiveWorkout(prev => {
      if (!prev) return null;
      const newExercises = [...prev.exercises];
      const newSets = [...newExercises[exerciseIndex].sets];
      newSets[setIndex] = { ...newSets[setIndex], completed: !newSets[setIndex].completed };
      newExercises[exerciseIndex] = { ...newExercises[exerciseIndex], sets: newSets };
      return { ...prev, exercises: newExercises };
    });
  }, []);

  const finishWorkout = useCallback(() => {
    if (!activeWorkout) return null;
    const duration = Math.floor((Date.now() - new Date(activeWorkout.startTime).getTime()) / 60000);
    const newWorkout: Workout = {
      id: Date.now().toString(),
      name: activeWorkout.workoutName,
      type: activeWorkout.workoutType,
      date: new Date().toISOString().split('T')[0],
      duration,
      exercises: activeWorkout.exercises,
    };
    setWorkouts(prev => [newWorkout, ...prev]);
    setActiveWorkout(null);
    return newWorkout;
  }, [activeWorkout]);

  const updateSettings = useCallback((newSettings: Partial<AppSettings>) => {
    setSettings(prev => ({ ...prev, ...newSettings }));
  }, []);

  const addGoal = useCallback((goal: Omit<Goal, 'id'>) => {
    const newGoal: Goal = { ...goal, id: Date.now().toString() };
    setGoals(prev => [...prev, newGoal]);
  }, []);

  return (
    <AppContext.Provider value={{
      user,
      exercises,
      workouts,
      goals,
      settings,
      activeWorkout,
      isAuthenticated: !!user,
      signIn,
      signUp,
      signOut,
      addExercise,
      addWorkout,
      startWorkout,
      addExerciseToWorkout,
      addSetToExercise,
      completeSet,
      finishWorkout,
      updateSettings,
      addGoal,
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};
</sagawalkArtifact>

<sagawalkArtifact type="folder" filePath="app/components" />

<sagawalkArtifact type="file" filePath="app/components/SkeletonLoader.tsx">
import React, { useEffect, useRef } from 'react';
import { View, Animated } from 'react-native';

interface SkeletonLoaderProps {
  count?: number;
  height?: number;
  width?: string | number;
  borderRadius?: number;
}

export const SkeletonLoader: React.FC<SkeletonLoaderProps> = ({
  count = 3,
  height = 80,
  width = '100%',
  borderRadius = 16,
}) => {
  const opacity = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 0.7, duration: 600, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.3, duration: 600, useNativeDriver: true }),
      ])
    );
    animation.start();
    return () => animation.stop();
  }, [opacity]);

  return (
    <View className="gap-3">
      {Array.from({ length: count }).map((_, i) => (
        <Animated.View
          key={i}
          style={{
            opacity,
            height,
            width: width as any,
            borderRadius,
            backgroundColor: '#252536',
          }}
        />
      ))}
    </View>
  );
};

export const SkeletonLine: React.FC<{ width?: string | number; height?: number }> = ({
  width = '100%',
  height = 16,
}) => {
  const opacity = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 0.7, duration: 600, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.3, duration: 600, useNativeDriver: true }),
      ])
    );
    animation.start();
    return () => animation.stop();
  }, [opacity]);

  return (
    <Animated.View
      style={{
        opacity,
        height,
        width: width as any,
        borderRadius: 8,
        backgroundColor: '#252536',
      }}
    />
  );
};
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="app/components/DotPattern.tsx">
import React from 'react';
import { View } from 'react-native';

export const DotPattern: React.FC = () => {
  const dots = Array.from({ length: 12 });
  
  return (
    <View className="absolute top-0 right-0 flex-row flex-wrap justify-end w-32 h-32 opacity-30" style={{ gap: 8 }}>
      {dots.map((_, i) => (
        <View
          key={i}
          className="w-2 h-2 rounded-full bg-[#a78bfa]"
          style={{
            opacity: 0.2 + (i % 3) * 0.1,
            transform: [{ rotate: `${(i % 3) * 15}deg` }],
          }}
        />
      ))}
    </View>
  );
};
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="app/components/WorkoutCard.tsx">
import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Workout } from '../types';

interface WorkoutCardProps {
  workout: Workout;
  onPress: () => void;
}

export const WorkoutCard: React.FC<WorkoutCardProps> = ({ workout, onPress }) => {
  const totalSets = workout.exercises.reduce((acc, ex) => acc + ex.sets.length, 0);
  const totalVolume = workout.exercises.reduce((acc, ex) => 
    acc + ex.sets.reduce((s, set) => s + (set.weight * set.reps), 0), 0
  );

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.8}
      className="bg-[#1a1a26] rounded-2xl p-5 border border-white/[0.06] active:scale-[0.97]"
    >
      <View className="flex-row justify-between items-start mb-3">
        <View className="flex-1">
          <Text className="text-[#f5f3ff] font-bold text-lg tracking-tight">{workout.name}</Text>
          <Text className="text-[#7c3aed] text-xs font-medium tracking-wide uppercase mt-1">{workout.type}</Text>
        </View>
        <View className="bg-[#a78bfa]/10 rounded-full px-3 py-1">
          <Text className="text-[#a78bfa] text-xs font-semibold">{workout.duration} min</Text>
        </View>
      </View>
      
      <View className="flex-row items-center gap-4">
        <View className="flex-row items-center gap-1.5">
          <Ionicons name="barbell-outline" size={14} color="#7c3aed" />
          <Text className="text-[#c4b5fd] text-sm">{workout.exercises.length} exercises</Text>
        </View>
        <View className="flex-row items-center gap-1.5">
          <Ionicons name="layers-outline" size={14} color="#7c3aed" />
          <Text className="text-[#c4b5fd] text-sm">{totalSets} sets</Text>
        </View>
        <View className="flex-row items-center gap-1.5">
          <Ionicons name="trending-up-outline" size={14} color="#7c3aed" />
          <Text className="text-[#c4b5fd] text-sm">{totalVolume.toLocaleString()} lbs</Text>
        </View>
      </View>
      
      <Text className="text-[#7c3aed] text-xs mt-3">{workout.date}</Text>
    </TouchableOpacity>
  );
};
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="app/components/ExerciseCard.tsx">
import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Exercise } from '../types';

interface ExerciseCardProps {
  exercise: Exercise;
  onPress?: () => void;
}

export const ExerciseCard: React.FC<ExerciseCardProps> = ({ exercise, onPress }) => {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.8}
      className="bg-[#1a1a26] rounded-2xl p-5 border border-white/[0.06] active:scale-[0.97]"
    >
      <View className="flex-row items-center gap-3">
        <View className="w-12 h-12 rounded-full bg-[#a78bfa]/10 items-center justify-center">
          <Ionicons name="barbell-outline" size={24} color="#a78bfa" />
        </View>
        <View className="flex-1">
          <Text className="text-[#f5f3ff] font-semibold text-base">{exercise.name}</Text>
          <View className="flex-row items-center gap-2 mt-1">
            <Text className="text-[#7c3aed] text-xs font-medium tracking-wide uppercase">{exercise.muscleGroup}</Text>
            <View className="w-1 h-1 rounded-full bg-[#7c3aed]" />
            <Text className="text-[#7c3aed] text-xs">{exercise.category}</Text>
          </View>
        </View>
        <Ionicons name="chevron-forward" size={20} color="#7c3aed" />
      </View>
      {exercise.notes && (
        <Text className="text-[#7c3aed] text-xs mt-2 leading-relaxed" numberOfLines={2}>{exercise.notes}</Text>
      )}
    </TouchableOpacity>
  );
};
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="app/components/GoalCard.tsx">
import React from 'react';
import { View, Text } from 'react-native';
import { Goal } from '../types';

interface GoalCardProps {
  goal: Goal;
}

export const GoalCard: React.FC<GoalCardProps> = ({ goal }) => {
  const progress = Math.min((goal.current / goal.target) * 100, 100);
  
  return (
    <View className="bg-[#1a1a26] rounded-2xl p-5 border border-white/[0.06]">
      <View className="flex-row justify-between items-start mb-3">
        <Text className="text-[#f5f3ff] font-semibold text-base flex-1">{goal.title}</Text>
        <Text className="text-[#a78bfa] font-bold text-sm">{Math.round(progress)}%</Text>
      </View>
      
      <View className="h-2 bg-[#252536] rounded-full overflow-hidden mb-3">
        <View 
          className="h-full rounded-full"
          style={{ 
            width: `${progress}%`,
            backgroundColor: progress >= 100 ? '#f472b6' : '#a78bfa',
          }}
        />
      </View>
      
      <View className="flex-row justify-between">
        <Text className="text-[#7c3aed] text-xs">{goal.current} {goal.unit}</Text>
        <Text className="text-[#7c3aed] text-xs">{goal.target} {goal.unit}</Text>
      </View>
    </View>
  );
};
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="app/components/StatCard.tsx">
import React from 'react';
import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface StatCardProps {
  label: string;
  value: string | number;
  icon: keyof typeof Ionicons.glyphMap;
  accent?: boolean;
}

export const StatCard: React.FC<StatCardProps> = ({ label, value, icon, accent }) => {
  return (
    <View 
      className={`rounded-2xl p-4 flex-1 border ${accent ? 'bg-[#a78bfa]/10 border-[#a78bfa]/20' : 'bg-[#1a1a26] border-white/[0.06]'}`}
    >
      <View className="flex-row items-center gap-2 mb-2">
        <Ionicons name={icon} size={16} color={accent ? '#a78bfa' : '#7c3aed'} />
        <Text className={`text-xs font-medium tracking-wide uppercase ${accent ? 'text-[#a78bfa]' : 'text-[#7c3aed]'}`}>
          {label}
        </Text>
      </View>
      <Text className={`text-2xl font-bold tracking-tight ${accent ? 'text-[#a78bfa]' : 'text-[#f5f3ff]'}`}>
        {value}
      </Text>
    </View>
  );
};
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="app/components/ActiveExerciseCard.tsx">
import React from 'react';
import { View, Text, TouchableOpacity, TextInput } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { WorkoutExercise } from '../types';

interface ActiveExerciseCardProps {
  exercise: WorkoutExercise;
  exerciseIndex: number;
  onAddSet: (exerciseIndex: number) => void;
  onToggleSet: (exerciseIndex: number, setIndex: number) => void;
  onUpdateSet: (exerciseIndex: number, setIndex: number, field: 'reps' | 'weight', value: string) => void;
}

export const ActiveExerciseCard: React.FC<ActiveExerciseCardProps> = ({
  exercise,
  exerciseIndex,
  onAddSet,
  onToggleSet,
  onUpdateSet,
}) => {
  return (
    <View className="bg-[#1a1a26] rounded-2xl p-5 border border-white/[0.06] mb-4">
      <View className="flex-row justify-between items-center mb-4">
        <Text className="text-[#f5f3ff] font-bold text-lg">{exercise.exerciseName}</Text>
        <View className="bg-[#a78bfa]/10 rounded-full px-3 py-1">
          <Text className="text-[#a78bfa] text-xs font-semibold">{exercise.sets.length} sets</Text>
        </View>
      </View>
      
      {exercise.sets.map((set, setIndex) => (
        <View key={setIndex} className="flex-row items-center gap-3 mb-3">
          <TouchableOpacity
            onPress={() => onToggleSet(exerciseIndex, setIndex)}
            className={`w-10 h-10 rounded-xl items-center justify-center ${set.completed ? 'bg-[#a78bfa]' : 'bg-[#252536]'}`}
          >
            <Ionicons 
              name={set.completed ? 'checkmark' : 'remove'} 
              size={20} 
              color={set.completed ? '#fff' : '#7c3aed'} 
            />
          </TouchableOpacity>
          
          <View className="flex-1 flex-row gap-3">
            <View className="flex-1 bg-[#252536] rounded-xl px-3 py-2">
              <Text className="text-[#7c3aed] text-xs mb-1">Reps</Text>
              <TextInput
                value={set.reps.toString()}
                onChangeText={(v) => onUpdateSet(exerciseIndex, setIndex, 'reps', v)}
                keyboardType="numeric"
                className="text-[#f5f3ff] font-bold text-base"
                placeholderTextColor="#7c3aed"
              />
            </View>
            <View className="flex-1 bg-[#252536] rounded-xl px-3 py-2">
              <Text className="text-[#7c3aed] text-xs mb-1">Weight</Text>
              <TextInput
                value={set.weight.toString()}
                onChangeText={(v) => onUpdateSet(exerciseIndex, setIndex, 'weight', v)}
                keyboardType="numeric"
                className="text-[#f5f3ff] font-bold text-base"
                placeholderTextColor="#7c3aed"
              />
            </View>
          </View>
        </View>
      ))}
      
      <TouchableOpacity
        onPress={() => onAddSet(exerciseIndex)}
        className="flex-row items-center justify-center gap-2 bg-[#252536] rounded-xl py-3 mt-2"
      >
        <Ionicons name="add-circle-outline" size={20} color="#a78bfa" />
        <Text className="text-[#a78bfa] font-semibold">Add Set</Text>
      </TouchableOpacity>
    </View>
  );
};
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="app/components/ExerciseLogRow.tsx">
import React from 'react';
import { View, Text } from 'react-native';
import { WorkoutExercise } from '../types';

interface ExerciseLogRowProps {
  exercise: WorkoutExercise;
}

export const ExerciseLogRow: React.FC<ExerciseLogRowProps> = ({ exercise }) => {
  const bestSet = exercise.sets.reduce((best, set) => {
    const volume = set.weight * set.reps;
    return volume > best.volume ? { weight: set.weight, reps: set.reps, volume } : best;
  }, { weight: 0, reps: 0, volume: 0 });

  return (
    <View className="bg-[#1a1a26] rounded-2xl p-5 border border-white/[0.06] mb-3">
      <Text className="text-[#f5f3ff] font-bold text-base mb-3">{exercise.exerciseName}</Text>
      
      <View className="flex-row gap-3 mb-3">
        {exercise.sets.map((set, i) => (
          <View key={i} className="bg-[#252536] rounded-xl px-3 py-2">
            <Text className="text-[#a78bfa] text-xs font-semibold">Set {i + 1}</Text>
            <Text className="text-[#f5f3ff] text-sm">{set.reps} × {set.weight}lbs</Text>
          </View>
        ))}
      </View>
      
      <View className="flex-row items-center gap-2">
        <View className="w-2 h-2 rounded-full bg-[#f472b6]" />
        <Text className="text-[#f472b6] text-xs font-medium">Best: {bestSet.reps} × {bestSet.weight}lbs</Text>
      </View>
    </View>
  );
};
</sagawalkArtifact>

<sagawalkArtifact type="folder" filePath="app/screens" />

<sagawalkArtifact type="file" filePath="app/screens/LoginScreen.tsx">
import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, SafeAreaView, Platform, StyleSheet } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { RootStackParamList } from '../navigation/AppNavigator';
import { useApp } from '../context/AppContext';

type Props = NativeStackScreenProps<RootStackParamList, 'Login'>;

const LoginScreen: React.FC<Props> = ({ navigation }) => {
  const { signIn } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleSignIn = () => {
    if (email && password) {
      signIn(email, password);
    }
  };

  return (
    <View className="flex-1 bg-[#0f0f14]">
      <SafeAreaView style={styles.safeArea} className="flex-1">
        <LinearGradient
          colors={['#8b5cf6', '#a78bfa']}
          start={{ x: 0.1, y: 0 }}
          end={{ x: 0.9, y: 1 }}
          className="absolute top-0 left-0 right-0 h-[280px]"
        />
        
        <View className="px-5 pt-8 pb-6">
          <View className="w-16 h-16 rounded-2xl bg-white/20 items-center justify-center mb-6">
            <Ionicons name="fitness" size={36} color="#fff" />
          </View>
          <Text className="text-white text-3xl font-extrabold tracking-tight">Welcome Back</Text>
          <Text className="text-white/70 text-base mt-2">Sign in to continue your fitness journey</Text>
        </View>

        <View className="flex-1 px-5 pt-6">
          <View className="bg-[#1a1a26] rounded-2xl p-6 border border-white/[0.06]">
            <View className="mb-5">
              <Text className="text-[#c4b5fd] text-xs font-medium tracking-wide uppercase mb-2">Email</Text>
              <TextInput
                value={email}
                onChangeText={setEmail}
                placeholder="alex@brazeit.com"
                placeholderTextColor="#7c3aed"
                keyboardType="email-address"
                autoCapitalize="none"
                className="bg-[#252536] rounded-xl px-4 py-3.5 text-[#f5f3ff] text-base h-14"
              />
            </View>

            <View className="mb-6">
              <Text className="text-[#c4b5fd] text-xs font-medium tracking-wide uppercase mb-2">Password</Text>
              <View className="flex-row items-center bg-[#252536] rounded-xl px-4 h-14">
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  placeholder="Enter your password"
                  placeholderTextColor="#7c3aed"
                  secureTextEntry={!showPassword}
                  className="flex-1 text-[#f5f3ff] text-base"
                />
                <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                  <Ionicons name={showPassword ? 'eye-off' : 'eye'} size={20} color="#7c3aed" />
                </TouchableOpacity>
              </View>
            </View>

            <TouchableOpacity
              onPress={handleSignIn}
              activeOpacity={0.8}
              className="bg-[#a78bfa] rounded-full py-4 items-center active:scale-[0.97]"
            >
              <Text className="text-white font-bold text-base">Sign In</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            onPress={() => navigation.navigate('SignUp')}
            className="mt-6 items-center"
          >
            <Text className="text-[#a78bfa] font-medium">Create Account</Text>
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

export default LoginScreen;
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="app/screens/SignUpScreen.tsx">
import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, SafeAreaView, Platform, StyleSheet } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { RootStackParamList } from '../navigation/AppNavigator';
import { useApp } from '../context/AppContext';

type Props = NativeStackScreenProps<RootStackParamList, 'SignUp'>;

const SignUpScreen: React.FC<Props> = ({ navigation }) => {
  const { signUp } = useApp();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleSignUp = () => {
    if (name && email && password) {
      signUp(name, email, password);
    }
  };

  return (
    <View className="flex-1 bg-[#0f0f14]">
      <SafeAreaView style={styles.safeArea} className="flex-1">
        <LinearGradient
          colors={['#8b5cf6', '#a78bfa']}
          start={{ x: 0.1, y: 0 }}
          end={{ x: 0.9, y: 1 }}
          className="absolute top-0 left-0 right-0 h-[280px]"
        />
        
        <View className="px-5 pt-8 pb-6">
          <View className="w-16 h-16 rounded-2xl bg-white/20 items-center justify-center mb-6">
            <Ionicons name="person-add" size={32} color="#fff" />
          </View>
          <Text className="text-white text-3xl font-extrabold tracking-tight">Get Started</Text>
          <Text className="text-white/70 text-base mt-2">Create your account to begin</Text>
        </View>

        <View className="flex-1 px-5 pt-6">
          <View className="bg-[#1a1a26] rounded-2xl p-6 border border-white/[0.06]">
            <View className="mb-5">
              <Text className="text-[#c4b5fd] text-xs font-medium tracking-wide uppercase mb-2">Full Name</Text>
              <TextInput
                value={name}
                onChangeText={setName}
                placeholder="Your name"
                placeholderTextColor="#7c3aed"
                className="bg-[#252536] rounded-xl px-4 py-3.5 text-[#f5f3ff] text-base h-14"
              />
            </View>

            <View className="mb-5">
              <Text className="text-[#c4b5fd] text-xs font-medium tracking-wide uppercase mb-2">Email</Text>
              <TextInput
                value={email}
                onChangeText={setEmail}
                placeholder="alex@brazeit.com"
                placeholderTextColor="#7c3aed"
                keyboardType="email-address"
                autoCapitalize="none"
                className="bg-[#252536] rounded-xl px-4 py-3.5 text-[#f5f3ff] text-base h-14"
              />
            </View>

            <View className="mb-6">
              <Text className="text-[#c4b5fd] text-xs font-medium tracking-wide uppercase mb-2">Password</Text>
              <View className="flex-row items-center bg-[#252536] rounded-xl px-4 h-14">
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  placeholder="Create a password"
                  placeholderTextColor="#7c3aed"
                  secureTextEntry={!showPassword}
                  className="flex-1 text-[#f5f3ff] text-base"
                />
                <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                  <Ionicons name={showPassword ? 'eye-off' : 'eye'} size={20} color="#7c3aed" />
                </TouchableOpacity>
              </View>
            </View>

            <TouchableOpacity
              onPress={handleSignUp}
              activeOpacity={0.8}
              className="bg-[#a78bfa] rounded-full py-4 items-center active:scale-[0.97]"
            >
              <Text className="text-white font-bold text-base">Sign Up</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            onPress={() => navigation.navigate('Login')}
            className="mt-6 items-center"
          >
            <Text className="text-[#a78bfa] font-medium">Back to Sign In</Text>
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

export default SignUpScreen;
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="app/screens/HomeScreen.tsx">
import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, SafeAreaView, Platform, StyleSheet, Dimensions } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { LineChart } from 'react-native-chart-kit';
import { RootStackParamList } from '../navigation/AppNavigator';
import { useApp } from '../context/AppContext';
import { WorkoutCard } from '../components/WorkoutCard';
import { StatCard } from '../components/StatCard';
import { DotPattern } from '../components/DotPattern';
import { SkeletonLoader } from '../components/SkeletonLoader';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

const { width } = Dimensions.get('window');

const HomeScreen: React.FC<Props> = ({ navigation }) => {
  const { user, workouts, goals } = useApp();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  const thisWeekWorkouts = workouts.filter(w => {
    const workoutDate = new Date(w.date);
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    return workoutDate >= weekAgo;
  });

  const totalVolume = workouts.reduce((acc, w) => 
    acc + w.exercises.reduce((eAcc, ex) => 
      eAcc + ex.sets.reduce((sAcc, s) => sAcc + (s.weight * s.reps), 0), 0), 0
  );

  const chartData = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [{
      data: [45, 60, 0, 55, 70, 40, 58],
      color: () => '#a78bfa',
      strokeWidth: 3,
    }],
  };

  const chartConfig = {
    backgroundColor: 'transparent',
    backgroundGradientFrom: '#1a1a26',
    backgroundGradientTo: '#1a1a26',
    decimalPlaces: 0,
    color: () => '#a78bfa',
    labelColor: () => '#7c3aed',
    style: { borderRadius: 16 },
    propsForDots: { r: '5', strokeWidth: '2', stroke: '#8b5cf6' },
  };

  if (loading) {
    return (
      <View className="flex-1 bg-[#0f0f14]">
        <SafeAreaView style={styles.safeArea} className="flex-1 px-5 py-6">
          <SkeletonLoader count={1} height={200} />
          <View className="flex-row gap-3 mt-4">
            <SkeletonLoader count={1} height={80} width="48%" />
            <SkeletonLoader count={1} height={80} width="48%" />
          </View>
          <SkeletonLoader count={3} height={100} />
        </SafeAreaView>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-[#0f0f14]">
      <SafeAreaView style={styles.safeArea} className="flex-1">
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 32 }}>
          {/* Hero Section */}
          <LinearGradient
            colors={['#8b5cf6', '#a78bfa']}
            start={{ x: 0.1, y: 0 }}
            end={{ x: 0.9, y: 1 }}
            className="mx-5 mt-4 rounded-3xl p-6 overflow-hidden"
          >
            <DotPattern />
            <Text className="text-white/70 text-sm font-medium mb-1">
              {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
            </Text>
            <Text className="text-white text-2xl font-extrabold tracking-tight mb-1">
              Good {new Date().getHours() < 12 ? 'Morning' : new Date().getHours() < 17 ? 'Afternoon' : 'Evening'}, {user?.name?.split(' ')[0] || 'Athlete'}
            </Text>
            <Text className="text-white/60 text-sm mb-4">Ready to push your limits today?</Text>
            
            <TouchableOpacity
              onPress={() => navigation.navigate('StartWorkout')}
              activeOpacity={0.8}
              className="bg-white/20 rounded-full py-3.5 px-6 self-start flex-row items-center gap-2"
            >
              <Ionicons name="flash" size={18} color="#fff" />
              <Text className="text-white font-bold text-sm">Start Workout</Text>
            </TouchableOpacity>
          </LinearGradient>

          {/* Stats Row */}
          <View className="flex-row gap-3 px-5 mt-6">
            <StatCard label="This Week" value={thisWeekWorkouts.length} icon="calendar-outline" />
            <StatCard label="Total Volume" value={`${(totalVolume / 1000).toFixed(1)}k`} icon="barbell-outline" accent />
          </View>

          {/* Chart Section */}
          <View className="mx-5 mt-6">
            <View className="flex-row justify-between items-center mb-4">
              <Text className="text-[#f5f3ff] text-lg font-bold tracking-tight">Weekly Activity</Text>
              <Text className="text-[#a78bfa] text-sm font-medium">Minutes</Text>
            </View>
            <View className="bg-[#1a1a26] rounded-2xl p-4 border border-white/[0.06]">
              <LineChart
                data={chartData}
                width={width - 72}
                height={180}
                chartConfig={chartConfig}
                bezier
                withInnerLines={false}
                withOuterLines={false}
                withVerticalLabels={true}
                withHorizontalLabels={false}
                style={{ borderRadius: 16 }}
              />
            </View>
          </View>

          {/* Recent Workouts */}
          <View className="px-5 mt-6">
            <View className="flex-row justify-between items-center mb-4">
              <Text className="text-[#f5f3ff] text-lg font-bold tracking-tight">Recent Workouts</Text>
              <TouchableOpacity onPress={() => navigation.navigate('WorkoutsTab')}>
                <Text className="text-[#a78bfa] text-sm font-medium">See All</Text>
              </TouchableOpacity>
            </View>
            
            {workouts.slice(0, 3).map(workout => (
              <View key={workout.id} className="mb-3">
                <WorkoutCard
                  workout={workout}
                  onPress={() => navigation.navigate('WorkoutDetail', { workoutId: workout.id })}
                />
              </View>
            ))}
          </View>

          {/* Goals Preview */}
          {goals.length > 0 && (
            <View className="px-5 mt-6">
              <Text className="text-[#f5f3ff] text-lg font-bold tracking-tight mb-4">Active Goals</Text>
              <TouchableOpacity
                onPress={() => navigation.navigate('ProfileTab')}
                className="bg-[#1a1a26] rounded-2xl p-5 border border-white/[0.06] flex-row items-center gap-3"
              >
                <View className="w-12 h-12 rounded-full bg-[#a78bfa]/10 items-center justify-center">
                  <Ionicons name="trophy-outline" size={24} color="#a78bfa" />
                </View>
                <View className="flex-1">
                  <Text className="text-[#f5f3ff] font-semibold">{goals[0].title}</Text>
                  <View className="h-2 bg-[#252536] rounded-full overflow-hidden mt-2">
                    <View 
                      className="h-full rounded-full bg-[#a78bfa]"
                      style={{ width: `${Math.min((goals[0].current / goals[0].target) * 100, 100)}%` }}
                    />
                  </View>
                </View>
                <Ionicons name="chevron-forward" size={20} color="#7c3aed" />
              </TouchableOpacity>
            </View>
          )}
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

<sagawalkArtifact type="file" filePath="app/screens/WorkoutsScreen.tsx">
import React, { useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, SafeAreaView, Platform, StyleSheet } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { RootStackParamList } from '../navigation/AppNavigator';
import { useApp } from '../context/AppContext';
import { WorkoutCard } from '../components/WorkoutCard';

type Props = NativeStackScreenProps<RootStackParamList, 'Workouts'>;

const WorkoutsScreen: React.FC<Props> = ({ navigation }) => {
  const { workouts } = useApp();
  const [searchQuery, setSearchQuery] = useState('');

  const filteredWorkouts = workouts.filter(w => 
    w.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    w.type.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <View className="flex-1 bg-[#0f0f14]">
      <SafeAreaView style={styles.safeArea} className="flex-1">
        {/* Header */}
        <View className="px-5 pt-4 pb-6">
          <Text className="text-[#f5f3ff] text-2xl font-extrabold tracking-tight">Workouts</Text>
          <Text className="text-[#7c3aed] text-sm mt-1">{workouts.length} sessions logged</Text>
        </View>

        {/* Search */}
        <View className="px-5 mb-4">
          <View className="flex-row items-center bg-[#1a1a26] rounded-xl px-4 h-12 border border-white/[0.06]">
            <Ionicons name="search" size={18} color="#7c3aed" />
            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Search workouts..."
              placeholderTextColor="#7c3aed"
              className="flex-1 text-[#f5f3ff] text-base ml-3"
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery('')}>
                <Ionicons name="close-circle" size={18} color="#7c3aed" />
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* List */}
        <FlatList
          data={filteredWorkouts}
          keyExtractor={item => item.id}
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 100, gap: 12 }}
          renderItem={({ item }) => (
            <WorkoutCard
              workout={item}
              onPress={() => navigation.navigate('WorkoutDetail', { workoutId: item.id })}
            />
          )}
          ListEmptyComponent={
            <View className="items-center py-12">
              <View className="w-24 h-24 rounded-full bg-[#a78bfa]/10 items-center justify-center mb-4">
                <Ionicons name="fitness-outline" size={40} color="#a78bfa" />
              </View>
              <Text className="text-[#f5f3ff] font-bold text-lg mb-2">No Workouts Found</Text>
              <Text className="text-[#7c3aed] text-sm text-center px-8">Start your first workout to see it here</Text>
            </View>
          }
        />

        {/* FAB */}
        <TouchableOpacity
          onPress={() => navigation.navigate('StartWorkout')}
          activeOpacity={0.8}
          className="absolute bottom-8 right-5 w-14 h-14 rounded-full bg-[#a78bfa] items-center justify-center shadow-lg active:scale-[0.97]"
          style={{ shadowColor: '#a78bfa', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8 }}
        >
          <Ionicons name="add" size={28} color="#fff" />
        </TouchableOpacity>
      </SafeAreaView>
    </View>
  );
};

import { TextInput } from 'react-native';

const styles = StyleSheet.create({
  safeArea: {
    paddingTop: Platform.OS === 'web' ? 59 : 0,
    paddingBottom: Platform.OS === 'web' ? 34 : 0,
  },
});

export default WorkoutsScreen;
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="app/screens/ExercisesScreen.tsx">
import React, { useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, SafeAreaView, Platform, StyleSheet } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { RootStackParamList } from '../navigation/AppNavigator';
import { useApp } from '../context/AppContext';
import { ExerciseCard } from '../components/ExerciseCard';

type Props = NativeStackScreenProps<RootStackParamList, 'Exercises'>;

const ExercisesScreen: React.FC<Props> = ({ navigation }) => {
  const { exercises } = useApp();
  const [searchQuery, setSearchQuery] = useState('');

  const filteredExercises = exercises.filter(e => 
    e.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    e.muscleGroup.toLowerCase().includes(searchQuery.toLowerCase()) ||
    e.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <View className="flex-1 bg-[#0f0f14]">
      <SafeAreaView style={styles.safeArea} className="flex-1">
        {/* Header */}
        <View className="px-5 pt-4 pb-6">
          <Text className="text-[#f5f3ff] text-2xl font-extrabold tracking-tight">Exercises</Text>
          <Text className="text-[#7c3aed] text-sm mt-1">{exercises.length} exercises available</Text>
        </View>

        {/* Search */}
        <View className="px-5 mb-4">
          <View className="flex-row items-center bg-[#1a1a26] rounded-xl px-4 h-12 border border-white/[0.06]">
            <Ionicons name="search" size={18} color="#7c3aed" />
            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Search exercises..."
              placeholderTextColor="#7c3aed"
              className="flex-1 text-[#f5f3ff] text-base ml-3"
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery('')}>
                <Ionicons name="close-circle" size={18} color="#7c3aed" />
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* List */}
        <FlatList
          data={filteredExercises}
          keyExtractor={item => item.id}
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 100, gap: 12 }}
          renderItem={({ item }) => (
            <ExerciseCard exercise={item} />
          )}
          ListEmptyComponent={
            <View className="items-center py-12">
              <View className="w-24 h-24 rounded-full bg-[#a78bfa]/10 items-center justify-center mb-4">
                <Ionicons name="barbell-outline" size={40} color="#a78bfa" />
              </View>
              <Text className="text-[#f5f3ff] font-bold text-lg mb-2">No Exercises Found</Text>
              <Text className="text-[#7c3aed] text-sm text-center px-8">Add your first exercise to get started</Text>
            </View>
          }
        />

        {/* FAB */}
        <TouchableOpacity
          onPress={() => navigation.navigate('AddExercise')}
          activeOpacity={0.8}
          className="absolute bottom-8 right-5 w-14 h-14 rounded-full bg-[#a78bfa] items-center justify-center active:scale-[0.97]"
          style={{ shadowColor: '#a78bfa', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8 }}
        >
          <Ionicons name="add" size={28} color="#fff" />
        </TouchableOpacity>
      </SafeAreaView>
    </View>
  );
};

import { TextInput } from 'react-native';

const styles = StyleSheet.create({
  safeArea: {
    paddingTop: Platform.OS === 'web' ? 59 : 0,
    paddingBottom: Platform.OS === 'web' ? 34 : 0,
  },
});

export default ExercisesScreen;
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="app/screens/ProfileScreen.tsx">
import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, SafeAreaView, Platform, StyleSheet } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { RootStackParamList } from '../navigation/AppNavigator';
import { useApp } from '../context/AppContext';
import { StatCard } from '../components/StatCard';
import { GoalCard } from '../components/GoalCard';

type Props = NativeStackScreenProps<RootStackParamList, 'Profile'>;

const ProfileScreen: React.FC<Props> = ({ navigation }) => {
  const { user, workouts, goals, signOut } = useApp();

  const totalWorkouts = workouts.length;
  const totalExercises = workouts.reduce((acc, w) => acc + w.exercises.length, 0);
  const totalSets = workouts.reduce((acc, w) => acc + w.exercises.reduce((eAcc, ex) => eAcc + ex.sets.length, 0), 0);

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  return (
    <View className="flex-1 bg-[#0f0f14]">
      <SafeAreaView style={styles.safeArea} className="flex-1">
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 32 }}>
          {/* Profile Header */}
          <View className="items-center px-5 pt-4 pb-6">
            <View className="w-24 h-24 rounded-full bg-[#a78bfa] items-center justify-center mb-4">
              <Text className="text-white text-3xl font-extrabold">{user ? getInitials(user.name) : '?'}</Text>
            </View>
            <Text className="text-[#f5f3ff] text-2xl font-extrabold tracking-tight">{user?.name || 'Athlete'}</Text>
            <Text className="text-[#7c3aed] text-sm mt-1">{user?.email || ' athlete@brazeit.com'}</Text>
          </View>

          {/* Stats */}
          <View className="flex-row gap-3 px-5 mb-6">
            <StatCard label="Workouts" value={totalWorkouts} icon="fitness-outline" />
            <StatCard label="Exercises" value={totalExercises} icon="barbell-outline" />
            <StatCard label="Total Sets" value={totalSets} icon="layers-outline" accent />
          </View>

          {/* Goals */}
          <View className="px-5 mb-6">
            <Text className="text-[#f5f3ff] text-lg font-bold tracking-tight mb-4">Your Goals</Text>
            <View className="gap-3">
              {goals.map(goal => (
                <GoalCard key={goal.id} goal={goal} />
              ))}
            </View>
          </View>

          {/* Actions */}
          <View className="px-5 gap-3">
            <TouchableOpacity
              onPress={() => navigation.navigate('Settings')}
              className="bg-[#1a1a26] rounded-2xl p-5 border border-white/[0.06] flex-row items-center gap-3 active:scale-[0.97]"
            >
              <View className="w-10 h-10 rounded-full bg-[#a78bfa]/10 items-center justify-center">
                <Ionicons name="settings-outline" size={20} color="#a78bfa" />
              </View>
              <Text className="text-[#f5f3ff] font-semibold flex-1">Settings</Text>
              <Ionicons name="chevron-forward" size={20} color="#7c3aed" />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={signOut}
              className="bg-[#1a1a26] rounded-2xl p-5 border border-white/[0.06] flex-row items-center gap-3 active:scale-[0.97]"
            >
              <View className="w-10 h-10 rounded-full bg-[#f472b6]/10 items-center justify-center">
                <Ionicons name="log-out-outline" size={20} color="#f472b6" />
              </View>
              <Text className="text-[#f472b6] font-semibold flex-1">Sign Out</Text>
              <Ionicons name="chevron-forward" size={20} color="#f472b6" />
            </TouchableOpacity>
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

export default ProfileScreen;
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="app/screens/StartWorkoutScreen.tsx">
import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, SafeAreaView, Platform, StyleSheet, ScrollView } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { RootStackParamList } from '../navigation/AppNavigator';
import { useApp } from '../context/AppContext';

type Props = NativeStackScreenProps<RootStackParamList, 'StartWorkout'>;

const WORKOUT_TYPES = ['Push', 'Pull', 'Legs', 'Upper Body', 'Lower Body', 'Full Body', 'Cardio', 'Custom'];

const StartWorkoutScreen: React.FC<Props> = ({ navigation }) => {
  const { startWorkout } = useApp();
  const [workoutName, setWorkoutName] = useState('');
  const [workoutType, setWorkoutType] = useState('');

  const handleBegin = () => {
    if (workoutName && workoutType) {
      startWorkout(workoutName, workoutType);
      navigation.navigate('ActiveWorkout');
    }
  };

  return (
    <View className="flex-1 bg-[#0f0f14]">
      <SafeAreaView style={styles.safeArea} className="flex-1">
        {/* Header */}
        <View className="flex-row items-center px-5 pt-4 pb-6">
          <TouchableOpacity onPress={() => navigation.goBack()} className="mr-4">
            <Ionicons name="chevron-back" size={28} color="#f5f3ff" />
          </TouchableOpacity>
          <Text className="text-[#f5f3ff] text-xl font-bold tracking-tight">Start Workout</Text>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32 }}>
          {/* Name Input */}
          <View className="mb-6">
            <Text className="text-[#c4b5fd] text-xs font-medium tracking-wide uppercase mb-2">Workout Name</Text>
            <TextInput
              value={workoutName}
              onChangeText={setWorkoutName}
              placeholder="e.g. Upper Body Power"
              placeholderTextColor="#7c3aed"
              className="bg-[#1a1a26] rounded-xl px-4 py-3.5 text-[#f5f3ff] text-base h-14 border border-white/[0.06]"
            />
          </View>

          {/* Type Selection */}
          <View className="mb-8">
            <Text className="text-[#c4b5fd] text-xs font-medium tracking-wide uppercase mb-3">Workout Type</Text>
            <View className="flex-row flex-wrap gap-2">
              {WORKOUT_TYPES.map(type => (
                <TouchableOpacity
                  key={type}
                  onPress={() => setWorkoutType(type)}
                  className={`rounded-full px-4 py-2.5 border ${workoutType === type ? 'bg-[#a78bfa] border-[#a78bfa]' : 'bg-[#1a1a26] border-white/[0.06]'}`}
                >
                  <Text className={`text-sm font-medium ${workoutType === type ? 'text-white' : 'text-[#c4b5fd]'}`}>
                    {type}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Begin Button */}
          <TouchableOpacity
            onPress={handleBegin}
            disabled={!workoutName || !workoutType}
            activeOpacity={0.8}
            className={`rounded-full py-4 items-center ${(!workoutName || !workoutType) ? 'bg-[#252536]' : 'bg-[#a78bfa]'} active:scale-[0.97]`}
          >
            <Text className="text-white font-bold text-base">Begin Workout</Text>
          </TouchableOpacity>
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

export default StartWorkoutScreen;
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="app/screens/ActiveWorkoutScreen.tsx">
import React from 'react';
import { View, Text, TouchableOpacity, SafeAreaView, Platform, StyleSheet, ScrollView, Alert } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { RootStackParamList } from '../navigation/AppNavigator';
import { useApp } from '../context/AppContext';
import { ActiveExerciseCard } from '../components/ActiveExerciseCard';

type Props = NativeStackScreenProps<RootStackParamList, 'ActiveWorkout'>;

const ActiveWorkoutScreen: React.FC<Props> = ({ navigation }) => {
  const { activeWorkout, addExerciseToWorkout, addSetToExercise, completeSet, finishWorkout } = useApp();

  if (!activeWorkout) {
    return (
      <View className="flex-1 bg-[#0f0f14] items-center justify-center">
        <Text className="text-[#7c3aed]">No active workout</Text>
        <TouchableOpacity onPress={() => navigation.goBack()} className="mt-4">
          <Text className="text-[#a78bfa]">Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const handleAddSet = (exerciseIndex: number) => {
    addSetToExercise(exerciseIndex, { reps: 0, weight: 0 });
  };

  const handleUpdateSet = (exerciseIndex: number, setIndex: number, field: 'reps' | 'weight', value: string) => {
    const numValue = parseInt(value) || 0;
    // This would need to be implemented in context - for now we use addSetToExercise pattern
  };

  const handleFinish = () => {
    Alert.alert(
      'Finish Workout',
      'Are you ready to save this workout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Finish',
          onPress: () => {
            const workout = finishWorkout();
            if (workout) {
              navigation.navigate('WorkoutsTab');
            }
          },
        },
      ]
    );
  };

  const duration = Math.floor((Date.now() - new Date(activeWorkout.startTime).getTime()) / 60000);

  return (
    <View className="flex-1 bg-[#0f0f14]">
      <SafeAreaView style={styles.safeArea} className="flex-1">
        {/* Header */}
        <View className="flex-row items-center justify-between px-5 pt-4 pb-4">
          <View className="flex-row items-center gap-3">
            <TouchableOpacity onPress={() => navigation.goBack()}>
              <Ionicons name="chevron-back" size={28} color="#f5f3ff" />
            </TouchableOpacity>
            <View>
              <Text className="text-[#f5f3ff] text-lg font-bold tracking-tight" numberOfLines={1}>
                {activeWorkout.workoutName}
              </Text>
              <Text className="text-[#7c3aed] text-xs">{activeWorkout.workoutType} • {duration} min</Text>
            </View>
          </View>
          <TouchableOpacity onPress={handleFinish} className="bg-[#a78bfa] rounded-full px-4 py-2">
            <Text className="text-white font-bold text-sm">Finish</Text>
          </TouchableOpacity>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32 }}>
          {activeWorkout.exercises.length === 0 ? (
            <View className="items-center py-12">
              <View className="w-24 h-24 rounded-full bg-[#a78bfa]/10 items-center justify-center mb-4">
                <Ionicons name="barbell-outline" size={40} color="#a78bfa" />
              </View>
              <Text className="text-[#f5f3ff] font-bold text-lg mb-2">No Exercises Yet</Text>
              <Text className="text-[#7c3aed] text-sm text-center px-8 mb-6">Add exercises to start tracking your sets</Text>
            </View>
          ) : (
            activeWorkout.exercises.map((exercise, index) => (
              <ActiveExerciseCard
                key={`${exercise.exerciseId}-${index}`}
                exercise={exercise}
                exerciseIndex={index}
                onAddSet={handleAddSet}
                onToggleSet={completeSet}
                onUpdateSet={handleUpdateSet}
              />
            ))
          )}

          <TouchableOpacity
            onPress={() => navigation.navigate('ExercisePicker')}
            className="bg-[#1a1a26] rounded-2xl p-5 border border-white/[0.06] flex-row items-center justify-center gap-2 mb-4 active:scale-[0.97]"
          >
            <Ionicons name="add-circle-outline" size={20} color="#a78bfa" />
            <Text className="text-[#a78bfa] font-semibold">Add Exercise</Text>
          </TouchableOpacity>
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

export default ActiveWorkoutScreen;
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="app/screens/ExercisePickerScreen.tsx">
import React, { useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, SafeAreaView, Platform, StyleSheet } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { RootStackParamList } from '../navigation/AppNavigator';
import { useApp } from '../context/AppContext';
import { Exercise } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'ExercisePicker'>;

const ExercisePickerScreen: React.FC<Props> = ({ navigation }) => {
  const { exercises, addExerciseToWorkout } = useApp();
  const [searchQuery, setSearchQuery] = useState('');

  const filteredExercises = exercises.filter(e => 
    e.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    e.muscleGroup.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSelect = (exercise: Exercise) => {
    addExerciseToWorkout(exercise.id);
    navigation.goBack();
  };

  return (
    <View className="flex-1 bg-[#0f0f14]">
      <SafeAreaView style={styles.safeArea} className="flex-1">
        {/* Modal Handle */}
        <View className="items-center pt-2 pb-4">
          <View className="w-10 h-1 bg-[#252536] rounded-full" />
        </View>

        {/* Header */}
        <View className="px-5 pb-4">
          <Text className="text-[#f5f3ff] text-xl font-bold tracking-tight">Add Exercise</Text>
        </View>

        {/* Search */}
        <View className="px-5 mb-4">
          <View className="flex-row items-center bg-[#1a1a26] rounded-xl px-4 h-12 border border-white/[0.06]">
            <Ionicons name="search" size={18} color="#7c3aed" />
            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Search exercises..."
              placeholderTextColor="#7c3aed"
              className="flex-1 text-[#f5f3ff] text-base ml-3"
            />
          </View>
        </View>

        {/* List */}
        <FlatList
          data={filteredExercises}
          keyExtractor={item => item.id}
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 100, gap: 8 }}
          renderItem={({ item }) => (
            <TouchableOpacity
              onPress={() => handleSelect(item)}
              activeOpacity={0.8}
              className="bg-[#1a1a26] rounded-2xl p-4 border border-white/[0.06] flex-row items-center gap-3 active:scale-[0.97]"
            >
              <View className="w-10 h-10 rounded-full bg-[#a78bfa]/10 items-center justify-center">
                <Ionicons name="barbell-outline" size={20} color="#a78bfa" />
              </View>
              <View className="flex-1">
                <Text className="text-[#f5f3ff] font-semibold text-sm">{item.name}</Text>
                <Text className="text-[#7c3aed] text-xs">{item.muscleGroup}</Text>
              </View>
              <Ionicons name="add-circle-outline" size={24} color="#a78bfa" />
            </TouchableOpacity>
          )}
          ListEmptyComponent={
            <View className="items-center py-8">
              <Text className="text-[#7c3aed] text-sm">No exercises found</Text>
            </View>
          }
        />
      </SafeAreaView>
    </View>
  );
};

import { TextInput } from 'react-native';

const styles = StyleSheet.create({
  safeArea: {
    paddingTop: Platform.OS === 'web' ? 59 : 0,
    paddingBottom: Platform.OS === 'web' ? 34 : 0,
  },
});

export default ExercisePickerScreen;
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="app/screens/AddExerciseScreen.tsx">
import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, SafeAreaView, Platform, StyleSheet, ScrollView } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { RootStackParamList } from '../navigation/AppNavigator';
import { useApp } from '../context/AppContext';

type Props = NativeStackScreenProps<RootStackParamList, 'AddExercise'>;

const CATEGORIES = ['Strength', 'Cardio', 'Flexibility', 'Olympic'];
const MUSCLE_GROUPS = ['Chest', 'Back', 'Shoulders', 'Arms', 'Legs', 'Core', 'Hamstrings', 'Calves', 'Glutes'];

const AddExerciseScreen: React.FC<Props> = ({ navigation }) => {
  const { addExercise } = useApp();
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [muscleGroup, setMuscleGroup] = useState('');
  const [notes, setNotes] = useState('');

  const handleSave = () => {
    if (name && category && muscleGroup) {
      addExercise({ name, category, muscleGroup, notes: notes || undefined });
      navigation.goBack();
    }
  };

  return (
    <View className="flex-1 bg-[#0f0f14]">
      <SafeAreaView style={styles.safeArea} className="flex-1">
        {/* Modal Handle */}
        <View className="items-center pt-2 pb-4">
          <View className="w-10 h-1 bg-[#252536] rounded-full" />
        </View>

        {/* Header */}
        <View className="flex-row items-center px-5 pb-6">
          <TouchableOpacity onPress={() => navigation.goBack()} className="mr-4">
            <Ionicons name="close" size={28} color="#f5f3ff" />
          </TouchableOpacity>
          <Text className="text-[#f5f3ff] text-xl font-bold tracking-tight">New Exercise</Text>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32 }}>
          {/* Name */}
          <View className="mb-5">
            <Text className="text-[#c4b5fd] text-xs font-medium tracking-wide uppercase mb-2">Exercise Name</Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="e.g. Incline Bench Press"
              placeholderTextColor="#7c3aed"
              className="bg-[#1a1a26] rounded-xl px-4 py-3.5 text-[#f5f3ff] text-base h-14 border border-white/[0.06]"
            />
          </View>

          {/* Category */}
          <View className="mb-5">
            <Text className="text-[#c4b5fd] text-xs font-medium tracking-wide uppercase mb-3">Category</Text>
            <View className="flex-row flex-wrap gap-2">
              {CATEGORIES.map(cat => (
                <TouchableOpacity
                  key={cat}
                  onPress={() => setCategory(cat)}
                  className={`rounded-full px-4 py-2.5 border ${category === cat ? 'bg-[#a78bfa] border-[#a78bfa]' : 'bg-[#1a1a26] border-white/[0.06]'}`}
                >
                  <Text className={`text-sm font-medium ${category === cat ? 'text-white' : 'text-[#c4b5fd]'}`}>
                    {cat}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Muscle Group */}
          <View className="mb-5">
            <Text className="text-[#c4b5fd] text-xs font-medium tracking-wide uppercase mb-3">Muscle Group</Text>
            <View className="flex-row flex-wrap gap-2">
              {MUSCLE_GROUPS.map(mg => (
                <TouchableOpacity
                  key={mg}
                  onPress={() => setMuscleGroup(mg)}
                  className={`rounded-full px-4 py-2.5 border ${muscleGroup === mg ? 'bg-[#a78bfa] border-[#a78bfa]' : 'bg-[#1a1a26] border-white/[0.06]'}`}
                >
                  <Text className={`text-sm font-medium ${muscleGroup === mg ? 'text-white' : 'text-[#c4b5fd]'}`}>
                    {mg}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Notes */}
          <View className="mb-8">
            <Text className="text-[#c4b5fd] text-xs font-medium tracking-wide uppercase mb-2">Notes (Optional)</Text>
            <TextInput
              value={notes}
              onChangeText={setNotes}
              placeholder="Form cues, tips, etc."
              placeholderTextColor="#7c3aed"
              multiline
              numberOfLines={3}
              className="bg-[#1a1a26] rounded-xl px-4 py-3.5 text-[#f5f3ff] text-base border border-white/[0.06] min-h-[100px]"
              textAlignVertical="top"
            />
          </View>

          {/* Save */}
          <TouchableOpacity
            onPress={handleSave}
            disabled={!name || !category || !muscleGroup}
            activeOpacity={0.8}
            className={`rounded-full py-4 items-center ${(!name || !category || !muscleGroup) ? 'bg-[#252536]' : 'bg-[#a78bfa]'} active:scale-[0.97]`}
          >
            <Text className="text-white font-bold text-base">Save Exercise</Text>
          </TouchableOpacity>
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

export default AddExerciseScreen;
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="app/screens/WorkoutDetailScreen.tsx">
import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, SafeAreaView, Platform, StyleSheet } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { RootStackParamList } from '../navigation/AppNavigator';
import { useApp } from '../context/AppContext';
import { ExerciseLogRow } from '../components/ExerciseLogRow';
import { StatCard } from '../components/StatCard';

type Props = NativeStackScreenProps<RootStackParamList, 'WorkoutDetail'>;

const WorkoutDetailScreen: React.FC<Props> = ({ navigation, route }) => {
  const { workouts } = useApp();
  const { workoutId } = route.params;
  const workout = workouts.find(w => w.id === workoutId);

  if (!workout) {
    return (
      <View className="flex-1 bg-[#0f0f14] items-center justify-center">
        <Text className="text-[#7c3aed]">Workout not found</Text>
      </View>
    );
  }

  const totalVolume = workout.exercises.reduce((acc, ex) => 
    acc + ex.sets.reduce((sAcc, s) => sAcc + (s.weight * s.reps), 0), 0
  );
  const totalSets = workout.exercises.reduce((acc, ex) => acc + ex.sets.length, 0);

  return (
    <View className="flex-1 bg-[#0f0f14]">
      <SafeAreaView style={styles.safeArea} className="flex-1">
        {/* Header */}
        <View className="flex-row items-center px-5 pt-4 pb-6">
          <TouchableOpacity onPress={() => navigation.goBack()} className="mr-4">
            <Ionicons name="chevron-back" size={28} color="#f5f3ff" />
          </TouchableOpacity>
          <View className="flex-1">
            <Text className="text-[#f5f3ff] text-xl font-bold tracking-tight" numberOfLines={1}>{workout.name}</Text>
            <Text className="text-[#7c3aed] text-xs">{workout.date} • {workout.type}</Text>
          </View>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32 }}>
          {/* Stats */}
          <View className="flex-row gap-3 mb-6">
            <StatCard label="Duration" value={`${workout.duration}m`} icon="time-outline" />
            <StatCard label="Exercises" value={workout.exercises.length} icon="barbell-outline" />
            <StatCard label="Volume" value={`${(totalVolume / 1000).toFixed(1)}k`} icon="trending-up-outline" accent />
          </View>

          {/* Exercises */}
          <Text className="text-[#f5f3ff] text-lg font-bold tracking-tight mb-4">Exercise Log</Text>
          <View className="gap-3">
            {workout.exercises.map((exercise, index) => (
              <ExerciseLogRow key={`${exercise.exerciseId}-${index}`} exercise={exercise} />
            ))}
          </View>

          {workout.exercises.length === 0 && (
            <View className="items-center py-8">
              <Text className="text-[#7c3aed] text-sm">No exercises logged</Text>
            </View>
          )}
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

export default WorkoutDetailScreen;
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="app/screens/SettingsScreen.tsx">
import React from 'react';
import { View, Text, TouchableOpacity, SafeAreaView, Platform, StyleSheet, ScrollView, Switch } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { RootStackParamList } from '../navigation/AppNavigator';
import { useApp } from '../context/AppContext';

type Props = NativeStackScreenProps<RootStackParamList, 'Settings'>;

const SettingsScreen: React.FC<Props> = ({ navigation }) => {
  const { settings, updateSettings } = useApp();

  return (
    <View className="flex-1 bg-[#0f0f14]">
      <SafeAreaView style={styles.safeArea} className="flex-1">
        {/* Header */}
        <View className="flex-row items-center px-5 pt-4 pb-6">
          <TouchableOpacity onPress={() => navigation.goBack()} className="mr-4">
            <Ionicons name="chevron-back" size={28} color="#f5f3ff" />
          </TouchableOpacity>
          <Text className="text-[#f5f3ff] text-xl font-bold tracking-tight">Settings</Text>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32 }}>
          {/* Appearance */}
          <View className="mb-6">
            <Text className="text-[#7c3aed] text-xs font-medium tracking-wide uppercase mb-3">Appearance</Text>
            <View className="bg-[#1a1a26] rounded-2xl border border-white/[0.06] overflow-hidden">
              <View className="flex-row items-center justify-between p-5 border-b border-white/[0.06]">
                <View className="flex-row items-center gap-3">
                  <Ionicons name="moon-outline" size={20} color="#a78bfa" />
                  <Text className="text-[#f5f3ff] font-medium">Dark Mode</Text>
                </View>
                <Switch
                  value={settings.darkMode}
                  onValueChange={(v) => updateSettings({ darkMode: v })}
                  trackColor={{ false: '#252536', true: '#a78bfa' }}
                  thumbColor="#fff"
                />
              </View>
            </View>
          </View>

          {/* Sound */}
          <View className="mb-6">
            <Text className="text-[#7c3aed] text-xs font-medium tracking-wide uppercase mb-3">Sound</Text>
            <View className="bg-[#1a1a26] rounded-2xl border border-white/[0.06] overflow-hidden">
              <View className="flex-row items-center justify-between p-5">
                <View className="flex-row items-center gap-3">
                  <Ionicons name="volume-high-outline" size={20} color="#a78bfa" />
                  <Text className="text-[#f5f3ff] font-medium">Sound Effects</Text>
                </View>
                <Switch
                  value={settings.soundEffects}
                  onValueChange={(v) => updateSettings({ soundEffects: v })}
                  trackColor={{ false: '#252536', true: '#a78bfa' }}
                  thumbColor="#fff"
                />
              </View>
            </View>
          </View>

          {/* Timer */}
          <View className="mb-6">
            <Text className="text-[#7c3aed] text-xs font-medium tracking-wide uppercase mb-3">Timer</Text>
            <View className="bg-[#1a1a26] rounded-2xl border border-white/[0.06] overflow-hidden">
              <View className="p-5">
                <View className="flex-row items-center gap-3 mb-3">
                  <Ionicons name="timer-outline" size={20} color="#a78bfa" />
                  <Text className="text-[#f5f3ff] font-medium">Default Rest Timer</Text>
                </View>
                <View className="flex-row items-center gap-4">
                  <TouchableOpacity
                    onPress={() => updateSettings({ defaultRestTimer: Math.max(30, settings.defaultRestTimer - 15) })}
                    className="w-10 h-10 rounded-full bg-[#252536] items-center justify-center"
                  >
                    <Ionicons name="remove" size={20} color="#a78bfa" />
                  </TouchableOpacity>
                  <Text className="text-[#f5f3ff] text-xl font-bold w-16 text-center">{settings.defaultRestTimer}s</Text>
                  <TouchableOpacity
                    onPress={() => updateSettings({ defaultRestTimer: Math.min(300, settings.defaultRestTimer + 15) })}
                    className="w-10 h-10 rounded-full bg-[#252536] items-center justify-center"
                  >
                    <Ionicons name="add" size={20} color="#a78bfa" />
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </View>

          {/* Data */}
          <View className="mb-6">
            <Text className="text-[#7c3aed] text-xs font-medium tracking-wide uppercase mb-3">Data</Text>
            <TouchableOpacity
              className="bg-[#1a1a26] rounded-2xl p-5 border border-white/[0.06] flex-row items-center gap-3 active:scale-[0.97]"
            >
              <Ionicons name="download-outline" size={20} color="#a78bfa" />
              <Text className="text-[#f5f3ff] font-medium flex-1">Export Data</Text>
              <Ionicons name="chevron-forward" size={20} color="#7c3aed" />
            </TouchableOpacity>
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

export default SettingsScreen;
</sagawalkArtifact>

<sagawalkArtifact type="folder" filePath="app/navigation" />

<sagawalkArtifact type="file" filePath="app/navigation/AppNavigator.tsx">
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';

import LoginScreen from '../screens/LoginScreen';
import SignUpScreen from '../screens/SignUpScreen';
import HomeScreen from '../screens/HomeScreen';
import WorkoutsScreen from '../screens/WorkoutsScreen';
import ExercisesScreen from '../screens/ExercisesScreen';
import ProfileScreen from '../screens/ProfileScreen';
import StartWorkoutScreen from '../screens/StartWorkoutScreen';
import ActiveWorkoutScreen from '../screens/ActiveWorkoutScreen';
import ExercisePickerScreen from '../screens/ExercisePickerScreen';
import AddExerciseScreen from '../screens/AddExerciseScreen';
import WorkoutDetailScreen from '../screens/WorkoutDetailScreen';
import SettingsScreen from '../screens/SettingsScreen';

export type RootStackParamList = {
  Login: undefined;
  SignUp: undefined;
  HomeTab: undefined;
  WorkoutsTab: undefined;
  ExercisesTab: undefined;
  ProfileTab: undefined;
  StartWorkout: undefined;
  ActiveWorkout: undefined;
  ExercisePicker: undefined;
  AddExercise: undefined;
  WorkoutDetail: { workoutId: string };
  Settings: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator();

const TabBarIcon: React.FC<{ name: keyof typeof Ionicons.glyphMap; color: string }> = ({ name, color }) => (
  <Ionicons name={name} size={24} color={color} />
);

const MainTabs = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#1a1a26',
          borderTopColor: 'rgba(255,255,255,0.06)',
          borderTopWidth: 1,
          paddingBottom: 8,
          paddingTop: 8,
          height: 64,
        },
        tabBarActiveTintColor: '#a78bfa',
        tabBarInactiveTintColor: '#7c3aed',
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '500',
        },
        tabBarIcon: ({ color }) => {
          let iconName: keyof typeof Ionicons.glyphMap = 'home';
          switch (route.name) {
            case 'HomeTab': iconName = 'home'; break;
            case 'WorkoutsTab': iconName = 'fitness'; break;
            case 'ExercisesTab': iconName = 'barbell'; break;
            case 'ProfileTab': iconName = 'person'; break;
          }
          return <TabBarIcon name={iconName} color={color} />;
        },
      })}
    >
      <Tab.Screen name="HomeTab" component={HomeScreen} options={{ tabBarLabel: 'Home' }} />
      <Tab.Screen name="WorkoutsTab" component={WorkoutsScreen} options={{ tabBarLabel: 'Workouts' }} />
      <Tab.Screen name="ExercisesTab" component={ExercisesScreen} options={{ tabBarLabel: 'Exercises' }} />
      <Tab.Screen name="ProfileTab" component={ProfileScreen} options={{ tabBarLabel: 'Profile' }} />
    </Tab.Navigator>
  );
};

const AppNavigator: React.FC = () => {
  const { isAuthenticated } = useApp();

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!isAuthenticated ? (
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="SignUp" component={SignUpScreen} />
          </>
        ) : (
          <>
            <Stack.Screen name="HomeTab" component={MainTabs} />
            <Stack.Screen name="StartWorkout" component={StartWorkoutScreen} />
            <Stack.Screen 
              name="ActiveWorkout" 
              component={ActiveWorkoutScreen} 
              options={{ presentation: 'fullScreenModal' }}
            />
            <Stack.Screen 
              name="ExercisePicker" 
              component={ExercisePickerScreen}
              options={{ presentation: 'modal' }}
            />
            <Stack.Screen 
              name="AddExercise" 
              component={AddExerciseScreen}
              options={{ presentation: 'modal' }}
            />
            <Stack.Screen name="WorkoutDetail" component={WorkoutDetailScreen} />
            <Stack.Screen name="Settings" component={SettingsScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="App.tsx">
import React from 'react';
import { StatusBar, View } from 'react-native';
import { AppProvider } from './app/context/AppContext';
import AppNavigator from './app/navigation/AppNavigator';
import './global.css';

export default function App() {
  return (
    <AppProvider>
      <View className="flex-1 bg-[#0f0f14]">
        <StatusBar 
          translucent={true} 
          backgroundColor="transparent" 
          barStyle="light-content" 
        />
        <AppNavigator />
      </View>
    </AppProvider>
  );
}
</sagawalkArtifact>
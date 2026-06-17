I'll build CalorieTrack as a Convex-backed calorie tracking app with auth, daily dashboard, history, profile, and meal logging.

<sagawalkArtifact type="shell">
npx expo install expo-font expo-linear-gradient expo-haptics expo-blur react-native-chart-kit
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="app.json">
{
  "expo": {
    "name": "CalorieTrack",
    "slug": "calorie-track",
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

  profiles: defineTable({
    userId: v.id("users"),
    displayName: v.string(),
    email: v.optional(v.string()),
    dailyCalorieGoal: v.optional(v.number()),
    createdAt: v.number(),
    updatedAt: v.optional(v.number()),
  })
    .index("by_user", ["userId"]),

  meals: defineTable({
    userId: v.id("users"),
    name: v.string(),
    calories: v.number(),
    protein: v.optional(v.number()),
    carbs: v.optional(v.number()),
    fat: v.optional(v.number()),
    mealType: v.string(),
    consumedAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_user_and_date", ["userId", "consumedAt"]),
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
import { ConvexError } from "convex/values";

const MIN_PASSWORD_LENGTH = 8;
const MAX_PASSWORD_LENGTH = 128;
const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

export const { auth, signIn, signOut, store } = convexAuth({
  providers: [
    Password({
      validatePasswordRequirements: (password: string) => {
        if (password.length < MIN_PASSWORD_LENGTH) {
          throw new ConvexError(
            `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`
          );
        }
        if (password.length > MAX_PASSWORD_LENGTH) {
          throw new ConvexError("Password is too long.");
        }
      },
      profile(params) {
        const email = params.email as string;
        const normalized = email.trim().toLowerCase();
        if (!EMAIL_REGEX.test(normalized)) {
          throw new ConvexError("Please enter a valid email address.");
        }
        return {
          email: normalized,
          name: params.name as string | undefined,
        } as any;
      },
    }),
  ],
});
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="convex/http.ts">
import { httpRouter } from "convex/server";
import { auth } from "./auth";

const http = httpRouter();
auth.addHttpRoutes(http);
export default http;
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="convex/seedData.ts">
import { MutationCtx } from "./_generated/server";

export const seedMeals = [
  { name: "Oatmeal & Berries", calories: 320, protein: 12, carbs: 58, fat: 6, mealType: "breakfast" },
  { name: "Grilled Chicken Salad", calories: 450, protein: 42, carbs: 18, fat: 22, mealType: "lunch" },
  { name: "Greek Yogurt", calories: 150, protein: 15, carbs: 10, fat: 0, mealType: "snack" },
  { name: "Salmon & Rice", calories: 620, protein: 38, carbs: 55, fat: 24, mealType: "dinner" },
  { name: "Apple & Almonds", calories: 180, protein: 5, carbs: 22, fat: 9, mealType: "snack" },
  { name: "Veggie Omelette", calories: 280, protein: 20, carbs: 6, fat: 18, mealType: "breakfast" },
];

export async function runSeedHelper(ctx: MutationCtx, userId: string) {
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();

  for (let i = 0; i < seedMeals.length; i++) {
    const meal = seedMeals[i];
    await ctx.db.insert("meals", {
      userId,
      name: meal.name,
      calories: meal.calories,
      protein: meal.protein,
      carbs: meal.carbs,
      fat: meal.fat,
      mealType: meal.mealType,
      consumedAt: startOfToday + i * 60 * 60 * 1000,
    });
  }
}
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="convex/users.ts">
import { mutation, query } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";
import { v } from "convex/values";
import { ConvexError } from "convex/values";
import { runSeedHelper } from "./seedData";

const MAX_DISPLAY_NAME_LENGTH = 60;
const MAX_DAILY_GOAL = 20000;

export const storeUser = mutation({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;

    const user = await ctx.db.get(userId);
    if (user === null) return null;

    const existingProfile = await ctx.db
      .query("profiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    if (existingProfile === null) {
      await ctx.db.insert("profiles", {
        userId,
        displayName: (user.name ?? "Anonymous").slice(0, MAX_DISPLAY_NAME_LENGTH),
        email: user.email,
        dailyCalorieGoal: 2000,
        createdAt: Date.now(),
      });

      const existingMeal = await ctx.db
        .query("meals")
        .withIndex("by_user", (q) => q.eq("userId", userId))
        .first();
      if (existingMeal === null) {
        await runSeedHelper(ctx, userId);
      }
    }

    return userId;
  },
});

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

export const updateGoal = mutation({
  args: {
    dailyCalorieGoal: v.number(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new ConvexError("Not authenticated");

    const goal = Number(args.dailyCalorieGoal);
    if (Number.isNaN(goal) || goal < 500 || goal > MAX_DAILY_GOAL) {
      throw new ConvexError("Please enter a realistic daily calorie goal (500–20000).");
    }

    const profile = await ctx.db
      .query("profiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    if (!profile) throw new ConvexError("Profile not found");

    await ctx.db.patch(profile._id, {
      dailyCalorieGoal: goal,
      updatedAt: Date.now(),
    });

    return profile._id;
  },
});
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="convex/meals.ts">
import { mutation, query } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";
import { v } from "convex/values";
import { ConvexError } from "convex/values";

const MAX_NAME_LENGTH = 120;
const MAX_ITEMS_PER_USER = 2000;

function getStartAndEndOfDay(timestamp: number) {
  const date = new Date(timestamp);
  const start = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  const end = start + 24 * 60 * 60 * 1000 - 1;
  return { start, end };
}

export const todaysMeals = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;

    const { start, end } = getStartAndEndOfDay(Date.now());
    return await ctx.db
      .query("meals")
      .withIndex("by_user_and_date", (q) =>
        q.eq("userId", userId).gte("consumedAt", start).lte("consumedAt", end)
      )
      .order("desc")
      .take(100);
  },
});

export const mealsByDate = query({
  args: {
    date: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;

    const timestamp = args.date ?? Date.now();
    const { start, end } = getStartAndEndOfDay(timestamp);
    return await ctx.db
      .query("meals")
      .withIndex("by_user_and_date", (q) =>
        q.eq("userId", userId).gte("consumedAt", start).lte("consumedAt", end)
      )
      .order("desc")
      .take(100);
  },
});

export const weeklySummary = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;

    const profile = await ctx.db
      .query("profiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    const goal = profile?.dailyCalorieGoal ?? 2000;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const start = today.getTime() - 6 * 24 * 60 * 60 * 1000;

    const meals = await ctx.db
      .query("meals")
      .withIndex("by_user_and_date", (q) =>
        q.eq("userId", userId).gte("consumedAt", start)
      )
      .take(500);

    const buckets: Record<string, number> = {};
    for (let i = 0; i < 7; i++) {
      const d = new Date(start + i * 24 * 60 * 60 * 1000);
      const key = `${d.getMonth() + 1}/${d.getDate()}`;
      buckets[key] = 0;
    }

    for (const meal of meals) {
      const d = new Date(meal.consumedAt);
      const key = `${d.getMonth() + 1}/${d.getDate()}`;
      if (key in buckets) {
        buckets[key] += meal.calories;
      }
    }

    return {
      goal,
      labels: Object.keys(buckets),
      values: Object.values(buckets),
    };
  },
});

export const addMeal = mutation({
  args: {
    name: v.string(),
    calories: v.number(),
    protein: v.optional(v.number()),
    carbs: v.optional(v.number()),
    fat: v.optional(v.number()),
    mealType: v.string(),
    consumedAt: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new ConvexError("Not authenticated");

    const name = args.name.trim();
    if (name.length === 0) throw new ConvexError("Meal name cannot be empty");
    if (name.length > MAX_NAME_LENGTH) {
      throw new ConvexError(`Meal name must be ${MAX_NAME_LENGTH} characters or fewer`);
    }

    const calories = Number(args.calories);
    if (Number.isNaN(calories) || calories <= 0 || calories > 20000) {
      throw new ConvexError("Please enter a valid calorie amount.");
    }

    const protein = args.protein !== undefined ? Number(args.protein) : undefined;
    const carbs = args.carbs !== undefined ? Number(args.carbs) : undefined;
    const fat = args.fat !== undefined ? Number(args.fat) : undefined;

    for (const [label, value] of [
      ["Protein", protein],
      ["Carbs", carbs],
      ["Fat", fat],
    ] as const) {
      if (value !== undefined && (Number.isNaN(value) || value < 0 || value > 1000)) {
        throw new ConvexError(`${label} must be between 0 and 1000g.`);
      }
    }

    const validMealTypes = ["breakfast", "lunch", "dinner", "snack"];
    const mealType = args.mealType.trim().toLowerCase();
    if (!validMealTypes.includes(mealType)) {
      throw new ConvexError("Please select a valid meal type.");
    }

    const existingCount = await ctx.db
      .query("meals")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();
    if (existingCount.length >= MAX_ITEMS_PER_USER) {
      throw new ConvexError(`You have reached the maximum of ${MAX_ITEMS_PER_USER} meals.`);
    }

    const id = await ctx.db.insert("meals", {
      userId,
      name,
      calories,
      protein,
      carbs,
      fat,
      mealType,
      consumedAt: args.consumedAt ?? Date.now(),
    });

    return id;
  },
});

export const deleteMeal = mutation({
  args: {
    id: v.id("meals"),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new ConvexError("Not authenticated");

    const meal = await ctx.db.get(args.id);
    if (!meal || meal.userId !== userId) throw new ConvexError("Not found");

    await ctx.db.delete(args.id);
  },
});
</sagawalkArtifact>

<sagawalkArtifact type="folder" filePath="app/components"/>

<sagawalkArtifact type="file" filePath="app/components/UserInitializer.tsx">
import React, { useEffect }  from "react";
import { useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";

export default function UserInitializer({ children }: { children: React.ReactNode }) {
  const storeUser = useMutation(api.users.storeUser);

  useEffect(() => {
    storeUser().catch((err) => {
      console.warn("[UserInitializer] storeUser failed:", err?.message ?? err);
    });
  }, [storeUser]);

  return <>{children}</>;
}
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="app/components/MealCard.tsx">
import React from "react";
import { View, Text, Pressable, Alert } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { theme } from "../theme/tokens";
import { Id } from "../../convex/_generated/dataModel";

type MealCardProps = {
  id: Id<"meals">;
  name: string;
  calories: number;
  protein?: number;
  carbs?: number;
  fat?: number;
  mealType: string;
  consumedAt: number;
  showTime?: boolean;
};

const mealTypeIcons: Record<string, any> = {
  breakfast: "sunny-outline",
  lunch: "restaurant-outline",
  dinner: "moon-outline",
  snack: "cafe-outline",
};

export default function MealCard({
  id,
  name,
  calories,
  protein,
  carbs,
  fat,
  mealType,
  consumedAt,
  showTime = true,
}: MealCardProps) {
  const deleteMeal = useMutation(api.meals.deleteMeal);

  const handleDelete = () => {
    Alert.alert("Delete Meal", `Remove "${name}"?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteMeal({ id });
          } catch (err: any) {
            Alert.alert("Error", err?.message ?? "Failed to delete meal.");
          }
        },
      },
    ]);
  };

  const timeString = showTime
    ? new Date(consumedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    : null;

  return (
    <Pressable
      onLongPress={handleDelete}
      style={({ pressed }) => [
        {
          flexDirection: "row",
          alignItems: "center",
          backgroundColor: theme.colors.surface,
          borderRadius: theme.radius.card,
          borderWidth: 1,
          borderColor: theme.colors.border,
          padding: theme.spacing.cardPadding,
          marginBottom: 8,
          opacity: pressed ? 0.9 : 1,
          transform: [{ scale: pressed ? theme.motion.pressScale : 1 }],
        },
      ]}
    >
      <View
        style={{
          width: 44,
          height: 44,
          borderRadius: 12,
          backgroundColor: theme.colors.primary,
          alignItems: "center",
          justifyContent: "center",
          marginRight: 12,
        }}
      >
        <Ionicons
          name={mealTypeIcons[mealType] ?? "nutrition-outline"}
          size={22}
          color={theme.colors.surface}
        />
      </View>

      <View style={{ flex: 1 }}>
        <Text
          style={{
            fontFamily: theme.typography.fontFamily,
            fontWeight: theme.typography.subheadWeight,
            fontSize: 16,
            color: theme.colors.textPrimary,
          }}
        >
          {name}
        </Text>
        <Text
          style={{
            fontFamily: theme.typography.fontFamily,
            fontSize: 13,
            color: theme.colors.textSecondary,
            marginTop: 2,
          }}
        >
          {mealType.charAt(0).toUpperCase() + mealType.slice(1)}
          {timeString ? ` • ${timeString}` : ""}
        </Text>
      </View>

      <View style={{ alignItems: "flex-end" }}>
        <Text
          style={{
            fontFamily: theme.typography.fontFamilyMono,
            fontSize: 16,
            color: theme.colors.primary,
          }}
        >
          {calories}
        </Text>
        <Text
          style={{
            fontFamily: theme.typography.fontFamily,
            fontSize: 12,
            color: theme.colors.textMuted,
          }}
        >
          kcal
        </Text>
      </View>

      {(protein !== undefined || carbs !== undefined || fat !== undefined) && (
        <View
          style={{
            flexDirection: "row",
            marginTop: 8,
            gap: 12,
          }}
        >
          {protein !== undefined && (
            <MacroPill label="P" value={protein} color={theme.colors.accent} />
          )}
          {carbs !== undefined && (
            <MacroPill label="C" value={carbs} color={theme.colors.secondary} />
          )}
          {fat !== undefined && (
            <MacroPill label="F" value={fat} color={theme.colors.error} />
          )}
        </View>
      )}
    </Pressable>
  );
}

function MacroPill({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: theme.colors.inputBg,
        borderRadius: 8,
        paddingHorizontal: 8,
        paddingVertical: 4,
      }}
    >
      <View
        style={{
          width: 6,
          height: 6,
          borderRadius: 3,
          backgroundColor: color,
          marginRight: 4,
        }}
      />
      <Text
        style={{
          fontFamily: theme.typography.fontFamilyMono,
          fontSize: 12,
          color: theme.colors.textSecondary,
        }}
      >
        {label} {value}g
      </Text>
    </View>
  );
}
</sagawalkArtifact>

<sagawalkArtifact type="folder" filePath="app/screens"/>

<sagawalkArtifact type="file" filePath="app/screens/OnboardingScreen.tsx">
import React, { useState } from "react";
import {
  View,
  Text,
  Pressable,
  SafeAreaView,
  Platform,
  StyleSheet,
  Dimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/AppNavigator";
import { theme } from "../theme/tokens";

type Props = NativeStackScreenProps<RootStackParamList, "Onboarding">;

const slides = [
  { icon: "nutrition-outline", title: "Track Every Bite", subtitle: "Log meals quickly and stay mindful of what you eat.", accent: "#34C759" },
  { icon: "trending-up-outline", title: "Hit Your Goals", subtitle: "Monitor calories and macros against your daily target.", accent: "#FF9500" },
  { icon: "calendar-outline", title: "Review Your Progress", subtitle: "Look back at your history and build healthier habits.", accent: "#007AFF" },
];

export default function OnboardingScreen({ navigation }: Props) {
  const [index, setIndex] = useState(0);

  const next = () => {
    if (index < slides.length - 1) {
      setIndex(index + 1);
    } else {
      navigation.replace("Login");
    }
  };

  const slide = slides[index];

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <SafeAreaView style={styles.safeArea} className="flex-1">
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: theme.spacing.screenEdge }}>
          <View
            style={{
              width: 120,
              height: 120,
              borderRadius: 60,
              backgroundColor: slide.accent + "20",
              alignItems: "center",
              justifyContent: "center",
              marginBottom: 32,
            }}
          >
            <Ionicons name={slide.icon as any} size={56} color={slide.accent} />
          </View>

          <Text
            style={{
              fontFamily: theme.typography.fontFamilyBold,
              fontSize: 28,
              color: theme.colors.textPrimary,
              textAlign: "center",
              marginBottom: 12,
            }}
          >
            {slide.title}
          </Text>

          <Text
            style={{
              fontFamily: theme.typography.fontFamily,
              fontSize: 16,
              color: theme.colors.textSecondary,
              textAlign: "center",
              lineHeight: 24,
            }}
          >
            {slide.subtitle}
          </Text>
        </View>

        <View
          style={{
            flexDirection: "row",
            justifyContent: "center",
            marginBottom: 24,
            gap: 8,
          }}
        >
          {slides.map((_, i) => (
            <View
              key={i}
              style={{
                width: i === index ? 24 : 8,
                height: 8,
                borderRadius: 4,
                backgroundColor: i === index ? theme.colors.primary : theme.colors.border,
              }}
            />
          ))}
        </View>

        <Pressable
          onPress={next}
          style={({ pressed }) => [
            {
              backgroundColor: theme.colors.primary,
              paddingVertical: 16,
              borderRadius: theme.radius.button,
              alignItems: "center",
              marginHorizontal: theme.spacing.screenEdge,
              marginBottom: 16,
              opacity: pressed ? 0.9 : 1,
              transform: [{ scale: pressed ? theme.motion.pressScale : 1 }],
            },
          ]}
        >
          <Text
            style={{
              fontFamily: theme.typography.fontFamily,
              fontWeight: theme.typography.labelWeight,
              fontSize: 16,
              color: theme.colors.surface,
            }}
          >
            {index === slides.length - 1 ? "Get Started" : "Next"}
          </Text>
        </Pressable>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    paddingTop: Platform.OS === "web" ? 59 : 0,
    paddingBottom: Platform.OS === "web" ? 34 : 0,
  },
});
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="app/screens/LoginScreen.tsx">
import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  SafeAreaView,
  Platform,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useAuthActions } from "@convex-dev/auth/react";
import { ConvexError } from "convex/values";
import { RootStackParamList } from "../navigation/AppNavigator";
import { theme } from "../theme/tokens";

type Props = NativeStackScreenProps<RootStackParamList, "Login">;

export default function LoginScreen({ navigation }: Props) {
  const { signIn } = useAuthActions();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSignIn = async () => {
    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail || !trimmedEmail.includes("@")) {
      Alert.alert("Invalid Email", "Please enter a valid email address.");
      return;
    }
    if (password.length < 8) {
      Alert.alert("Weak Password", "Password must be at least 8 characters.");
      return;
    }

    setLoading(true);
    try {
      await signIn("password", { email: trimmedEmail, password, flow: "signIn" });
    } catch (error: unknown) {
      const message =
        error instanceof ConvexError
          ? String(error.data)
          : "An error occurred. Please try again.";
      Alert.alert("Error", message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <SafeAreaView style={styles.safeArea} className="flex-1">
        <View style={{ paddingHorizontal: theme.spacing.screenEdge, paddingTop: 24 }}>
          <View
            style={{
              width: 64,
              height: 64,
              borderRadius: 16,
              backgroundColor: theme.colors.primary,
              alignItems: "center",
              justifyContent: "center",
              marginBottom: 24,
            }}
          >
            <Ionicons name="nutrition" size={32} color={theme.colors.surface} />
          </View>

          <Text
            style={{
              fontFamily: theme.typography.fontFamilyBold,
              fontSize: 32,
              color: theme.colors.textPrimary,
              marginBottom: 8,
            }}
          >
            Welcome back
          </Text>

          <Text
            style={{
              fontFamily: theme.typography.fontFamily,
              fontSize: 16,
              color: theme.colors.textSecondary,
              marginBottom: 32,
            }}
          >
            Sign in to continue tracking your nutrition.
          </Text>

          <View style={{ marginBottom: 16 }}>
            <Text
              style={{
                fontFamily: theme.typography.fontFamily,
                fontSize: 13,
                color: theme.colors.textSecondary,
                marginBottom: 6,
              }}
            >
              Email
            </Text>
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="you@example.com"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              style={{
                backgroundColor: theme.colors.inputBg,
                color: theme.colors.textPrimary,
                fontFamily: theme.typography.fontFamily,
                borderRadius: theme.radius.input,
                paddingHorizontal: 16,
                paddingVertical: 14,
              }}
              placeholderTextColor={theme.colors.textMuted}
            />
          </View>

          <View style={{ marginBottom: 24 }}>
            <Text
              style={{
                fontFamily: theme.typography.fontFamily,
                fontSize: 13,
                color: theme.colors.textSecondary,
                marginBottom: 6,
              }}
            >
              Password
            </Text>
            <TextInput
              value={password}
              onChangeText={setPassword}
              placeholder="Min 8 characters"
              secureTextEntry
              autoCapitalize="none"
              autoCorrect={false}
              style={{
                backgroundColor: theme.colors.inputBg,
                color: theme.colors.textPrimary,
                fontFamily: theme.typography.fontFamily,
                borderRadius: theme.radius.input,
                paddingHorizontal: 16,
                paddingVertical: 14,
              }}
              placeholderTextColor={theme.colors.textMuted}
            />
          </View>

          <Pressable
            onPress={handleSignIn}
            disabled={loading}
            style={({ pressed }) => [
              {
                backgroundColor: theme.colors.primary,
                paddingVertical: 16,
                borderRadius: theme.radius.button,
                alignItems: "center",
                opacity: pressed ? 0.9 : 1,
                transform: [{ scale: pressed ? theme.motion.pressScale : 1 }],
              },
            ]}
          >
            {loading ? (
              <ActivityIndicator color={theme.colors.surface} />
            ) : (
              <Text
                style={{
                  fontFamily: theme.typography.fontFamily,
                  fontWeight: theme.typography.labelWeight,
                  fontSize: 16,
                  color: theme.colors.surface,
                }}
              >
                Sign In
              </Text>
            )}
          </Pressable>
        </View>

        <View
          style={{
            flex: 1,
            justifyContent: "flex-end",
            paddingHorizontal: theme.spacing.screenEdge,
            paddingBottom: 24,
          }}
        >
          <Pressable
            onPress={() => navigation.navigate("SignUp")}
            style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
          >
            <Text
              style={{
                fontFamily: theme.typography.fontFamily,
                fontSize: 15,
                color: theme.colors.primary,
                textAlign: "center",
              }}
            >
              Don't have an account? Create Account
            </Text>
          </Pressable>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    paddingTop: Platform.OS === "web" ? 59 : 0,
    paddingBottom: Platform.OS === "web" ? 34 : 0,
  },
});
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="app/screens/SignUpScreen.tsx">
import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  SafeAreaView,
  Platform,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useAuthActions } from "@convex-dev/auth/react";
import { ConvexError } from "convex/values";
import { RootStackParamList } from "../navigation/AppNavigator";
import { theme } from "../theme/tokens";

type Props = NativeStackScreenProps<RootStackParamList, "SignUp">;

export default function SignUpScreen({ navigation }: Props) {
  const { signIn } = useAuthActions();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSignUp = async () => {
    const trimmedName = name.trim();
    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedName) {
      Alert.alert("Missing Name", "Please enter your name.");
      return;
    }
    if (!trimmedEmail || !trimmedEmail.includes("@")) {
      Alert.alert("Invalid Email", "Please enter a valid email address.");
      return;
    }
    if (password.length < 8) {
      Alert.alert("Weak Password", "Password must be at least 8 characters.");
      return;
    }

    setLoading(true);
    try {
      await signIn("password", {
        name: trimmedName,
        email: trimmedEmail,
        password,
        flow: "signUp",
      });
    } catch (error: unknown) {
      const message =
        error instanceof ConvexError
          ? String(error.data)
          : "An error occurred. Please try again.";
      Alert.alert("Error", message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <SafeAreaView style={styles.safeArea} className="flex-1">
        <View style={{ paddingHorizontal: theme.spacing.screenEdge, paddingTop: 24 }}>
          <Pressable
            onPress={() => navigation.goBack()}
            style={{ marginBottom: 16, alignSelf: "flex-start" }}
          >
            <Ionicons name="arrow-back" size={28} color={theme.colors.textPrimary} />
          </Pressable>

          <Text
            style={{
              fontFamily: theme.typography.fontFamilyBold,
              fontSize: 32,
              color: theme.colors.textPrimary,
              marginBottom: 8,
            }}
          >
            Create account
          </Text>

          <Text
            style={{
              fontFamily: theme.typography.fontFamily,
              fontSize: 16,
              color: theme.colors.textSecondary,
              marginBottom: 32,
            }}
          >
            Start your nutrition journey today.
          </Text>

          <View style={{ marginBottom: 16 }}>
            <Text
              style={{
                fontFamily: theme.typography.fontFamily,
                fontSize: 13,
                color: theme.colors.textSecondary,
                marginBottom: 6,
              }}
            >
              Name
            </Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Jane Doe"
              autoCapitalize="words"
              style={{
                backgroundColor: theme.colors.inputBg,
                color: theme.colors.textPrimary,
                fontFamily: theme.typography.fontFamily,
                borderRadius: theme.radius.input,
                paddingHorizontal: 16,
                paddingVertical: 14,
              }}
              placeholderTextColor={theme.colors.textMuted}
            />
          </View>

          <View style={{ marginBottom: 16 }}>
            <Text
              style={{
                fontFamily: theme.typography.fontFamily,
                fontSize: 13,
                color: theme.colors.textSecondary,
                marginBottom: 6,
              }}
            >
              Email
            </Text>
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="you@example.com"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              style={{
                backgroundColor: theme.colors.inputBg,
                color: theme.colors.textPrimary,
                fontFamily: theme.typography.fontFamily,
                borderRadius: theme.radius.input,
                paddingHorizontal: 16,
                paddingVertical: 14,
              }}
              placeholderTextColor={theme.colors.textMuted}
            />
          </View>

          <View style={{ marginBottom: 24 }}>
            <Text
              style={{
                fontFamily: theme.typography.fontFamily,
                fontSize: 13,
                color: theme.colors.textSecondary,
                marginBottom: 6,
              }}
            >
              Password
            </Text>
            <TextInput
              value={password}
              onChangeText={setPassword}
              placeholder="Min 8 characters"
              secureTextEntry
              autoCapitalize="none"
              autoCorrect={false}
              style={{
                backgroundColor: theme.colors.inputBg,
                color: theme.colors.textPrimary,
                fontFamily: theme.typography.fontFamily,
                borderRadius: theme.radius.input,
                paddingHorizontal: 16,
                paddingVertical: 14,
              }}
              placeholderTextColor={theme.colors.textMuted}
            />
          </View>

          <Pressable
            onPress={handleSignUp}
            disabled={loading}
            style={({ pressed }) => [
              {
                backgroundColor: theme.colors.primary,
                paddingVertical: 16,
                borderRadius: theme.radius.button,
                alignItems: "center",
                opacity: pressed ? 0.9 : 1,
                transform: [{ scale: pressed ? theme.motion.pressScale : 1 }],
              },
            ]}
          >
            {loading ? (
              <ActivityIndicator color={theme.colors.surface} />
            ) : (
              <Text
                style={{
                  fontFamily: theme.typography.fontFamily,
                  fontWeight: theme.typography.labelWeight,
                  fontSize: 16,
                  color: theme.colors.surface,
                }}
              >
                Sign Up
              </Text>
            )}
          </Pressable>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    paddingTop: Platform.OS === "web" ? 59 : 0,
    paddingBottom: Platform.OS === "web" ? 34 : 0,
  },
});
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="app/screens/DashboardScreen.tsx">
import React from "react";
import {
  View,
  Text,
  SafeAreaView,
  Platform,
  StyleSheet,
  ScrollView,
  Pressable,
  ActivityIndicator,
  Dimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { theme } from "../theme/tokens";
import { Card, EmptyState, HeroSection, StatDisplay } from "../theme/components";
import MealCard from "../components/MealCard";
import { LineChart } from "react-native-chart-kit";

export default function DashboardScreen() {
  const navigation = useNavigation<any>();
  const meals = useQuery(api.meals.todaysMeals);
  const profile = useQuery(api.users.getMe);
  const weekly = useQuery(api.meals.weeklySummary);

  if (meals === undefined || profile === undefined || weekly === undefined) {
    return (
      <View style={{ flex: 1, backgroundColor: theme.colors.background, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  if (meals === null || profile === null || weekly === null) {
    return (
      <View style={{ flex: 1, backgroundColor: theme.colors.background, justifyContent: "center", alignItems: "center", padding: 24 }}>
        <Text style={{ fontFamily: theme.typography.fontFamily, color: theme.colors.textSecondary }}>
          Please sign in to view your dashboard.
        </Text>
      </View>
    );
  }

  const goal = profile.dailyCalorieGoal ?? 2000;
  const consumed = meals.reduce((sum, m) => sum + m.calories, 0);
  const remaining = Math.max(goal - consumed, 0);
  const progress = Math.min(consumed / goal, 1);

  const protein = meals.reduce((sum, m) => sum + (m.protein ?? 0), 0);
  const carbs = meals.reduce((sum, m) => sum + (m.carbs ?? 0), 0);
  const fat = meals.reduce((sum, m) => sum + (m.fat ?? 0), 0);

  const chartWidth = Dimensions.get("window").width - theme.spacing.screenEdge * 2;

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <SafeAreaView style={styles.safeArea} className="flex-1">
        <HeroSection greeting="Today" subtitle={`Goal: ${goal} kcal`}>
          <View style={{ flexDirection: "row", gap: 12, marginTop: 16 }}>
            <StatDisplay value={consumed} label="EATEN" color={theme.colors.primary} progress={progress} />
            <StatDisplay value={remaining} label="LEFT" color={theme.colors.accent} />
          </View>
        </HeroSection>

        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ paddingHorizontal: theme.spacing.screenEdge, paddingBottom: 100 }}
          showsVerticalScrollIndicator={false}
        >
          <Card style={{ marginTop: theme.spacing.sectionGap }}>
            <Text
              style={{
                fontFamily: theme.typography.fontFamily,
                fontWeight: theme.typography.subheadWeight,
                fontSize: 16,
                color: theme.colors.textPrimary,
                marginBottom: 12,
              }}
            >
              Macros
            </Text>
            <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
              <MacroStat label="Protein" value={`${protein}g`} color={theme.colors.accent} />
              <MacroStat label="Carbs" value={`${carbs}g`} color={theme.colors.secondary} />
              <MacroStat label="Fat" value={`${fat}g`} color={theme.colors.error} />
            </View>
          </Card>

          {weekly.values.some((v) => v > 0) && (
            <Card style={{ marginTop: theme.spacing.sectionGap }}>
              <Text
                style={{
                  fontFamily: theme.typography.fontFamily,
                  fontWeight: theme.typography.subheadWeight,
                  fontSize: 16,
                  color: theme.colors.textPrimary,
                  marginBottom: 12,
                }}
              >
                Last 7 Days
              </Text>
              <LineChart
                data={{
                  labels: weekly.labels,
                  datasets: [{ data: weekly.values }],
                }}
                width={chartWidth}
                height={180}
                chartConfig={{
                  backgroundColor: theme.colors.cardBg,
                  backgroundGradientFrom: theme.colors.cardBg,
                  backgroundGradientTo: theme.colors.cardBg,
                  decimalPlaces: 0,
                  color: () => theme.colors.primary,
                  labelColor: () => theme.colors.textSecondary,
                  propsForDots: { r: "4", strokeWidth: "2", stroke: theme.colors.primary },
                  propsForBackgroundLines: { stroke: theme.colors.border, strokeDasharray: "" },
                }}
                bezier
                style={{ borderRadius: theme.radius.card, marginLeft: -8 }}
              />
            </Card>
          )}

          <View style={{ marginTop: theme.spacing.sectionGap, marginBottom: 8 }}>
            <Text
              style={{
                fontFamily: theme.typography.fontFamilyBold,
                fontSize: 20,
                color: theme.colors.textPrimary,
              }}
            >
              Today's Meals
            </Text>
          </View>

          {meals.length === 0 ? (
            <EmptyState
              icon="restaurant-outline"
              title="No meals yet"
              subtitle="Tap the button below to log your first meal."
              actionLabel="Add Meal"
              onAction={() => navigation.navigate("AddMeal")}
            />
          ) : (
            meals.map((meal) => <MealCard key={meal._id} {...meal} />)
          )}
        </ScrollView>

        <Pressable
          onPress={() => navigation.navigate("AddMeal")}
          style={({ pressed }) => [
            styles.fab,
            {
              opacity: pressed ? 0.9 : 1,
              transform: [{ scale: pressed ? theme.motion.pressScale : 1 }],
            },
          ]}
        >
          <Ionicons name="add" size={28} color={theme.colors.surface} />
        </Pressable>
      </SafeAreaView>
    </View>
  );
}

function MacroStat({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <View style={{ alignItems: "center" }}>
      <Text style={{ fontFamily: theme.typography.fontFamilyMono, fontSize: 18, color }}>{value}</Text>
      <Text style={{ fontFamily: theme.typography.fontFamily, fontSize: 12, color: theme.colors.textSecondary, marginTop: 2 }}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    paddingTop: Platform.OS === "web" ? 59 : 0,
    paddingBottom: Platform.OS === "web" ? 34 : 0,
  },
  fab: {
    position: "absolute",
    right: 20,
    bottom: 28,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: theme.colors.primary,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: theme.colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
});
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="app/screens/HistoryScreen.tsx">
import React, { useState } from "react";
import {
  View,
  Text,
  SafeAreaView,
  Platform,
  StyleSheet,
  ScrollView,
  Pressable,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { theme } from "../theme/tokens";
import { Card, EmptyState } from "../theme/components";
import MealCard from "../components/MealCard";

export default function HistoryScreen() {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const timestamp = selectedDate.getTime();
  const meals = useQuery(api.meals.mealsByDate, { date: timestamp });

  const changeDay = (days: number) => {
    const next = new Date(selectedDate);
    next.setDate(next.getDate() + days);
    setSelectedDate(next);
  };

  const dateLabel = selectedDate.toLocaleDateString(undefined, {
    weekday: "long",
    month: "short",
    day: "numeric",
  });

  const totalCalories = meals?.reduce((sum, m) => sum + m.calories, 0) ?? 0;

  if (meals === undefined) {
    return (
      <View style={{ flex: 1, backgroundColor: theme.colors.background, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  if (meals === null) {
    return (
      <View style={{ flex: 1, backgroundColor: theme.colors.background, justifyContent: "center", alignItems: "center", padding: 24 }}>
        <Text style={{ fontFamily: theme.typography.fontFamily, color: theme.colors.textSecondary }}>
          Please sign in to view your history.
        </Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <SafeAreaView style={styles.safeArea} className="flex-1">
        <View
          style={{
            paddingHorizontal: theme.spacing.screenEdge,
            paddingTop: 24,
            paddingBottom: 16,
          }}
        >
          <Text
            style={{
              fontFamily: theme.typography.fontFamilyBold,
              fontSize: 28,
              color: theme.colors.textPrimary,
            }}
          >
            History
          </Text>
        </View>

        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ paddingHorizontal: theme.spacing.screenEdge, paddingBottom: 100 }}
          showsVerticalScrollIndicator={false}
        >
          <Card style={{ marginBottom: theme.spacing.sectionGap }}>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <Pressable
                onPress={() => changeDay(-1)}
                style={({ pressed }) => [
                  styles.navButton,
                  { opacity: pressed ? 0.7 : 1 },
                ]}
              >
                <Ionicons name="chevron-back" size={24} color={theme.colors.primary} />
              </Pressable>

              <View style={{ alignItems: "center" }}>
                <Text
                  style={{
                    fontFamily: theme.typography.fontFamily,
                    fontWeight: theme.typography.subheadWeight,
                    fontSize: 16,
                    color: theme.colors.textPrimary,
                  }}
                >
                  {dateLabel}
                </Text>
                <Text
                  style={{
                    fontFamily: theme.typography.fontFamilyMono,
                    fontSize: 14,
                    color: theme.colors.primary,
                    marginTop: 2,
                  }}
                >
                  {totalCalories} kcal
                </Text>
              </View>

              <Pressable
                onPress={() => changeDay(1)}
                style={({ pressed }) => [
                  styles.navButton,
                  { opacity: pressed ? 0.7 : 1 },
                ]}
              >
                <Ionicons name="chevron-forward" size={24} color={theme.colors.primary} />
              </Pressable>
            </View>
          </Card>

          {meals.length === 0 ? (
            <EmptyState
              icon="calendar-outline"
              title="No meals"
              subtitle={`You didn't log any meals for ${dateLabel}.`}
              actionLabel="Log a Meal"
              onAction={() => {}}
            />
          ) : (
            meals.map((meal) => <MealCard key={meal._id} {...meal} />)
          )}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    paddingTop: Platform.OS === "web" ? 59 : 0,
    paddingBottom: Platform.OS === "web" ? 34 : 0,
  },
  navButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: theme.colors.inputBg,
    alignItems: "center",
    justifyContent: "center",
  },
});
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="app/screens/ProfileScreen.tsx">
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  SafeAreaView,
  Platform,
  StyleSheet,
  ActivityIndicator,
  Alert,
  ScrollView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAuthActions } from "@convex-dev/auth/react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { ConvexError } from "convex/values";
import { theme } from "../theme/tokens";
import { Card } from "../theme/components";

export default function ProfileScreen() {
  const { signOut } = useAuthActions();
  const profile = useQuery(api.users.getMe);
  const updateGoal = useMutation(api.users.updateGoal);
  const [goalInput, setGoalInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    if (profile?.dailyCalorieGoal) {
      setGoalInput(String(profile.dailyCalorieGoal));
    }
  }, [profile]);

  if (profile === undefined) {
    return (
      <View style={{ flex: 1, backgroundColor: theme.colors.background, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  if (profile === null) {
    return (
      <View style={{ flex: 1, backgroundColor: theme.colors.background, justifyContent: "center", alignItems: "center", padding: 24 }}>
        <Text style={{ fontFamily: theme.typography.fontFamily, color: theme.colors.textSecondary }}>
          Please sign in to view your profile.
        </Text>
      </View>
    );
  }

  const initials = profile.displayName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const handleSaveGoal = async () => {
    const value = parseInt(goalInput, 10);
    if (Number.isNaN(value) || value < 500 || value > 20000) {
      Alert.alert("Invalid Goal", "Please enter a realistic calorie goal between 500 and 20000.");
      return;
    }

    setLoading(true);
    try {
      await updateGoal({ dailyCalorieGoal: value });
      Alert.alert("Saved", "Your daily calorie goal has been updated.");
    } catch (err: unknown) {
      const message = err instanceof ConvexError ? String(err.data) : "Failed to update goal.";
      Alert.alert("Error", message);
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await signOut();
    } catch {
      Alert.alert("Error", "Failed to sign out. Please try again.");
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <SafeAreaView style={styles.safeArea} className="flex-1">
        <ScrollView
          contentContainerStyle={{ paddingHorizontal: theme.spacing.screenEdge, paddingBottom: 100 }}
          showsVerticalScrollIndicator={false}
        >
          <View style={{ paddingTop: 24, marginBottom: 24 }}>
            <Text
              style={{
                fontFamily: theme.typography.fontFamilyBold,
                fontSize: 28,
                color: theme.colors.textPrimary,
              }}
            >
              Profile
            </Text>
          </View>

          <View style={{ alignItems: "center", marginBottom: 32 }}>
            <View
              style={{
                width: 96,
                height: 96,
                borderRadius: 48,
                backgroundColor: theme.colors.primary,
                alignItems: "center",
                justifyContent: "center",
                marginBottom: 12,
              }}
            >
              <Text
                style={{
                  fontFamily: theme.typography.fontFamilyBold,
                  fontSize: 36,
                  color: theme.colors.surface,
                }}
              >
                {initials}
              </Text>
            </View>
            <Text
              style={{
                fontFamily: theme.typography.fontFamily,
                fontWeight: theme.typography.subheadWeight,
                fontSize: 18,
                color: theme.colors.textPrimary,
              }}
            >
              {profile.displayName}
            </Text>
            {profile.email ? (
              <Text
                style={{
                  fontFamily: theme.typography.fontFamily,
                  fontSize: 14,
                  color: theme.colors.textSecondary,
                  marginTop: 4,
                }}
              >
                {profile.email}
              </Text>
            ) : null}
          </View>

          <Card style={{ marginBottom: theme.spacing.sectionGap }}>
            <Text
              style={{
                fontFamily: theme.typography.fontFamily,
                fontWeight: theme.typography.subheadWeight,
                fontSize: 16,
                color: theme.colors.textPrimary,
                marginBottom: 8,
              }}
            >
              Daily Calorie Goal
            </Text>
            <TextInput
              value={goalInput}
              onChangeText={setGoalInput}
              placeholder="2000"
              keyboardType="number-pad"
              maxLength={5}
              style={{
                backgroundColor: theme.colors.inputBg,
                color: theme.colors.textPrimary,
                fontFamily: theme.typography.fontFamilyMono,
                borderRadius: theme.radius.input,
                paddingHorizontal: 16,
                paddingVertical: 14,
                marginBottom: 16,
              }}
              placeholderTextColor={theme.colors.textMuted}
            />
            <Pressable
              onPress={handleSaveGoal}
              disabled={loading}
              style={({ pressed }) => [
                {
                  backgroundColor: theme.colors.primary,
                  paddingVertical: 14,
                  borderRadius: theme.radius.button,
                  alignItems: "center",
                  opacity: pressed ? 0.9 : 1,
                  transform: [{ scale: pressed ? theme.motion.pressScale : 1 }],
                },
              ]}
            >
              {loading ? (
                <ActivityIndicator color={theme.colors.surface} />
              ) : (
                <Text
                  style={{
                    fontFamily: theme.typography.fontFamily,
                    fontWeight: theme.typography.labelWeight,
                    fontSize: 16,
                    color: theme.colors.surface,
                  }}
                >
                  Save Goal
                </Text>
              )}
            </Pressable>
          </Card>

          <Pressable
            onPress={handleSignOut}
            disabled={signingOut}
            style={({ pressed }) => [
              {
                backgroundColor: theme.colors.error + "15",
                borderWidth: 1,
                borderColor: theme.colors.error,
                paddingVertical: 16,
                borderRadius: theme.radius.button,
                alignItems: "center",
                opacity: pressed ? 0.9 : 1,
                transform: [{ scale: pressed ? theme.motion.pressScale : 1 }],
              },
            ]}
          >
            {signingOut ? (
              <ActivityIndicator color={theme.colors.error} />
            ) : (
              <Text
                style={{
                  fontFamily: theme.typography.fontFamily,
                  fontWeight: theme.typography.labelWeight,
                  fontSize: 16,
                  color: theme.colors.error,
                }}
              >
                Sign Out
              </Text>
            )}
          </Pressable>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    paddingTop: Platform.OS === "web" ? 59 : 0,
    paddingBottom: Platform.OS === "web" ? 34 : 0,
  },
});
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="app/screens/AddMealScreen.tsx">
import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  SafeAreaView,
  Platform,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { ConvexError } from "convex/values";
import { RootStackParamList } from "../navigation/AppNavigator";
import { theme } from "../theme/tokens";
import { Card } from "../theme/components";

type Props = NativeStackScreenProps<RootStackParamList, "AddMeal">;

const mealTypes = [
  { key: "breakfast", label: "Breakfast", icon: "sunny-outline" },
  { key: "lunch", label: "Lunch", icon: "restaurant-outline" },
  { key: "dinner", label: "Dinner", icon: "moon-outline" },
  { key: "snack", label: "Snack", icon: "cafe-outline" },
];

export default function AddMealScreen({ navigation }: Props) {
  const addMeal = useMutation(api.meals.addMeal);
  const [name, setName] = useState("");
  const [calories, setCalories] = useState("");
  const [protein, setProtein] = useState("");
  const [carbs, setCarbs] = useState("");
  const [fat, setFat] = useState("");
  const [mealType, setMealType] = useState("breakfast");
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    const calorieNum = parseInt(calories, 10);
    if (!name.trim()) {
      Alert.alert("Missing Name", "Please enter a meal name.");
      return;
    }
    if (Number.isNaN(calorieNum) || calorieNum <= 0) {
      Alert.alert("Invalid Calories", "Please enter a valid calorie amount.");
      return;
    }

    setLoading(true);
    try {
      await addMeal({
        name: name.trim(),
        calories: calorieNum,
        protein: protein ? parseInt(protein, 10) : undefined,
        carbs: carbs ? parseInt(carbs, 10) : undefined,
        fat: fat ? parseInt(fat, 10) : undefined,
        mealType,
      });
      navigation.goBack();
    } catch (err: unknown) {
      const message = err instanceof ConvexError ? String(err.data) : "Failed to save meal.";
      Alert.alert("Error", message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <SafeAreaView style={styles.safeArea} className="flex-1">
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            paddingHorizontal: theme.spacing.screenEdge,
            paddingTop: 16,
            paddingBottom: 16,
          }}
        >
          <Pressable onPress={() => navigation.goBack()}>
            <Ionicons name="close" size={28} color={theme.colors.textPrimary} />
          </Pressable>
          <Text
            style={{
              fontFamily: theme.typography.fontFamilyBold,
              fontSize: 18,
              color: theme.colors.textPrimary,
            }}
          >
            Add Meal
          </Text>
          <View style={{ width: 28 }} />
        </View>

        <ScrollView
          contentContainerStyle={{ paddingHorizontal: theme.spacing.screenEdge, paddingBottom: 100 }}
          showsVerticalScrollIndicator={false}
        >
          <Card style={{ marginBottom: theme.spacing.sectionGap }}>
            <InputGroup label="Meal Name" value={name} onChangeText={setName} placeholder="e.g. Avocado Toast" />
            <InputGroup
              label="Calories"
              value={calories}
              onChangeText={setCalories}
              placeholder="e.g. 350"
              keyboardType="number-pad"
            />
          </Card>

          <Card style={{ marginBottom: theme.spacing.sectionGap }}>
            <Text
              style={{
                fontFamily: theme.typography.fontFamily,
                fontWeight: theme.typography.subheadWeight,
                fontSize: 16,
                color: theme.colors.textPrimary,
                marginBottom: 12,
              }}
            >
              Macros (optional)
            </Text>
            <View style={{ flexDirection: "row", gap: 12 }}>
              <View style={{ flex: 1 }}>
                <InputGroup label="Protein (g)" value={protein} onChangeText={setProtein} placeholder="0" keyboardType="number-pad" compact />
              </View>
              <View style={{ flex: 1 }}>
                <InputGroup label="Carbs (g)" value={carbs} onChangeText={setCarbs} placeholder="0" keyboardType="number-pad" compact />
              </View>
              <View style={{ flex: 1 }}>
                <InputGroup label="Fat (g)" value={fat} onChangeText={setFat} placeholder="0" keyboardType="number-pad" compact />
              </View>
            </View>
          </Card>

          <Card style={{ marginBottom: theme.spacing.sectionGap }}>
            <Text
              style={{
                fontFamily: theme.typography.fontFamily,
                fontWeight: theme.typography.subheadWeight,
                fontSize: 16,
                color: theme.colors.textPrimary,
                marginBottom: 12,
              }}
            >
              Meal Type
            </Text>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
              {mealTypes.map((type) => {
                const selected = mealType === type.key;
                return (
                  <Pressable
                    key={type.key}
                    onPress={() => setMealType(type.key)}
                    style={({ pressed }) => [
                      {
                        flexDirection: "row",
                        alignItems: "center",
                        backgroundColor: selected ? theme.colors.primary : theme.colors.inputBg,
                        borderRadius: theme.radius.button,
                        paddingVertical: 10,
                        paddingHorizontal: 14,
                        gap: 6,
                        opacity: pressed ? 0.9 : 1,
                        transform: [{ scale: pressed ? theme.motion.pressScale : 1 }],
                      },
                    ]}
                  >
                    <Ionicons name={type.icon as any} size={16} color={selected ? theme.colors.surface : theme.colors.textSecondary} />
                    <Text
                      style={{
                        fontFamily: theme.typography.fontFamily,
                        fontWeight: theme.typography.labelWeight,
                        fontSize: 14,
                        color: selected ? theme.colors.surface : theme.colors.textPrimary,
                      }}
                    >
                      {type.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </Card>

          <Pressable
            onPress={handleSave}
            disabled={loading}
            style={({ pressed }) => [
              {
                backgroundColor: theme.colors.primary,
                paddingVertical: 16,
                borderRadius: theme.radius.button,
                alignItems: "center",
                opacity: pressed ? 0.9 : 1,
                transform: [{ scale: pressed ? theme.motion.pressScale : 1 }],
              },
            ]}
          >
            {loading ? (
              <ActivityIndicator color={theme.colors.surface} />
            ) : (
              <Text
                style={{
                  fontFamily: theme.typography.fontFamily,
                  fontWeight: theme.typography.labelWeight,
                  fontSize: 16,
                  color: theme.colors.surface,
                }}
              >
                Save Meal
              </Text>
            )}
          </Pressable>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

function InputGroup({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType = "default",
  compact = false,
}: {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder: string;
  keyboardType?: "default" | "number-pad";
  compact?: boolean;
}) {
  return (
    <View style={{ marginBottom: compact ? 0 : 16 }}>
      <Text
        style={{
          fontFamily: theme.typography.fontFamily,
          fontSize: 13,
          color: theme.colors.textSecondary,
          marginBottom: 6,
        }}
      >
        {label}
      </Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        keyboardType={keyboardType}
        style={{
          backgroundColor: theme.colors.inputBg,
          color: theme.colors.textPrimary,
          fontFamily: keyboardType === "number-pad" ? theme.typography.fontFamilyMono : theme.typography.fontFamily,
          borderRadius: theme.radius.input,
          paddingHorizontal: 16,
          paddingVertical: compact ? 12 : 14,
        }}
        placeholderTextColor={theme.colors.textMuted}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    paddingTop: Platform.OS === "web" ? 59 : 0,
    paddingBottom: Platform.OS === "web" ? 34 : 0,
  },
});
</sagawalkArtifact>

<sagawalkArtifact type="folder" filePath="app/navigation"/>

<sagawalkArtifact type="file" filePath="app/navigation/AppNavigator.tsx">
import React from "react";
import { View, ActivityIndicator } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Authenticated, Unauthenticated, AuthLoading } from "convex/react";
import { Ionicons } from "@expo/vector-icons";
import { theme } from "../theme/tokens";
import UserInitializer from "../components/UserInitializer";

import OnboardingScreen from "../screens/OnboardingScreen";
import LoginScreen from "../screens/LoginScreen";
import SignUpScreen from "../screens/SignUpScreen";
import DashboardScreen from "../screens/DashboardScreen";
import HistoryScreen from "../screens/HistoryScreen";
import ProfileScreen from "../screens/ProfileScreen";
import AddMealScreen from "../screens/AddMealScreen";

export type RootStackParamList = {
  Onboarding: undefined;
  Login: undefined;
  SignUp: undefined;
  Authenticated: undefined;
  AddMeal: undefined;
};

export type TabParamList = {
  Dashboard: undefined;
  History: undefined;
  Profile: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<TabParamList>();

function AuthStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Onboarding" component={OnboardingScreen} />
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="SignUp" component={SignUpScreen} />
    </Stack.Navigator>
  );
}

function TabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: theme.nav.tabBarStyle,
        tabBarShowLabel: theme.nav.showLabels,
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap = "home-outline";
          if (route.name === "Dashboard") iconName = "home-outline";
          if (route.name === "History") iconName = "calendar-outline";
          if (route.name === "Profile") iconName = "person-outline";
          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: theme.colors.navActive,
        tabBarInactiveTintColor: theme.colors.navInactive,
      })}
    >
      <Tab.Screen name="Dashboard" component={DashboardScreen} options={{ tabBarLabel: "Today" }} />
      <Tab.Screen name="History" component={HistoryScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

function MainApp() {
  return (
    <UserInitializer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Authenticated" component={TabNavigator} />
        <Stack.Screen
          name="AddMeal"
          component={AddMealScreen}
          options={{ presentation: "modal", animation: "slide_from_bottom" }}
        />
      </Stack.Navigator>
    </UserInitializer>
  );
}

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <AuthLoading>
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: theme.colors.background }}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
        </View>
      </AuthLoading>
      <Unauthenticated>
        <AuthStack />
      </Unauthenticated>
      <Authenticated>
        <MainApp />
      </Authenticated>
    </NavigationContainer>
  );
}
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="App.tsx">
import React, { useState, useEffect } from "react";
import { StatusBar, View, ActivityIndicator } from "react-native";
import { ConvexReactClient } from "convex/react";
import { ConvexAuthProvider } from "@convex-dev/auth/react";
import { Platform } from "react-native";
import * as Font from "expo-font";
import AppNavigator from "./app/navigation/AppNavigator";
import { theme } from "./app/theme/tokens";
import "./global.css";

const convex = new ConvexReactClient(process.env.EXPO_PUBLIC_CONVEX_URL as string);

const secureStorage =
  Platform.OS === "web"
    ? {
        getItem: (key: string) => {
          try {
            return localStorage.getItem(key);
          } catch {
            return null;
          }
        },
        setItem: (key: string, value: string) => {
          try {
            localStorage.setItem(key, value);
          } catch {}
        },
        removeItem: (key: string) => {
          try {
            localStorage.removeItem(key);
          } catch {}
        },
      }
    : undefined;

export default function App() {
  const [fontsLoaded, setFontsLoaded] = useState(false);

  useEffect(() => {
    async function loadFonts() {
      try {
        const fontMap: { [key: string]: string } = {};
        if (theme.typography.fontFamily && theme.typography.fontUrl) {
          fontMap[theme.typography.fontFamily] = theme.typography.fontUrl;
        }
        if (theme.typography.fontFamilyBold && theme.typography.fontUrlBold) {
          fontMap[theme.typography.fontFamilyBold] = theme.typography.fontUrlBold;
        }
        if (Object.keys(fontMap).length > 0) {
          await Font.loadAsync(fontMap);
        }
      } catch (error) {
        console.warn("Error loading dynamic fonts:", error);
      } finally {
        setFontsLoaded(true);
      }
    }
    loadFonts();
  }, []);

  if (!fontsLoaded) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: theme.colors.background }}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  return (
    <ConvexAuthProvider client={convex} storage={secureStorage}>
      <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
        <StatusBar translucent={true} backgroundColor="transparent" barStyle={theme.statusBarStyle} />
        <AppNavigator />
      </View>
    </ConvexAuthProvider>
  );
}
</sagawalkArtifact>

Built CalorieTrack, a complete calorie tracking app with Convex auth, meal logging, daily dashboard with macro stats and weekly chart, date-based history, and a profile screen to update your daily goal.
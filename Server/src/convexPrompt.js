/**
 * Convex-Specific System Prompt Module
 * 
 * Generates context for the AI when Convex backend is enabled.
 * Similar to componentPrompt.js — this injects Convex-specific instructions
 * into the system prompt so the AI generates correct Convex backend code.
 */

/**
 * Generate Convex-specific context for the AI system prompt
 * @param {Object} config - Configuration for Convex generation
 * @param {boolean} config.enabled - Whether Convex is enabled
 * @param {string} [config.convexUrl] - The Convex deployment URL (if already created)
 * @returns {string} - Convex context to append to system prompt
 */
const generateConvexContext = (config = {}) => {
  if (!config.enabled) return '';

  return `
## CONVEX BACKEND INTEGRATION (ENABLED)

This app has a Convex backend enabled. You MUST generate both the frontend Expo/React Native code AND the Convex backend code (schema, functions, auth).

### Convex Packages
Convex packages are already pre-installed in the E2B template. You MUST NOT generate a shell artifact that installs or upgrades these packages:
- \`convex\`
- \`@convex-dev/auth\`
- \`@auth/core\`

Only install unrelated packages that the app actually needs. Reinstalling Convex packages can change versions inside the sandbox and break deploy/codegen compatibility.

### File Structure for Convex

You MUST create a \`convex/\` directory at the project root with the following files:

\`\`\`
convex/
├── _generated/       (auto-generated, DO NOT create)
├── tsconfig.json     (Convex TypeScript config — REQUIRED)
├── schema.ts         (database schema — REQUIRED)
├── auth.ts           (auth configuration — REQUIRED for auth)
├── auth.config.ts    (auth providers — REQUIRED for auth)
├── [feature].ts      (queries/mutations per feature)
└── http.ts           (HTTP actions for auth callback)
\`\`\`

### 0. Convex TypeScript Config (convex/tsconfig.json)

You MUST create \`convex/tsconfig.json\`. The Convex Auth setup command modifies this file during deployment, so backend deploys can fail if it is missing.

\`\`\`json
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
\`\`\`

### 1. Schema Definition (convex/schema.ts)

⚠️ SECURITY-CRITICAL SCHEMA RULES — read before writing a single table:
- EVERY table that holds user data MUST have a \`userId: v.id("users")\` field and a \`by_user\` index — no exceptions.
- NEVER store passwords, raw tokens, or secrets in any app table — Convex Auth handles credentials internally.
- Keep fields \`v.optional()\` only when they are truly optional. Required fields should be non-optional so missing data is caught at deploy time, not runtime.
- Use \`v.number()\` for all timestamps (Date.now()) — never \`v.string()\` for dates.
- Add indexes for EVERY field you will query on. Queries without indexes perform full table scans and are a performance and cost vulnerability.

\`\`\`typescript
import { defineSchema, defineTable } from "convex/server";
import { authTables } from "@convex-dev/auth/server";
import { v } from "convex/values";

export default defineSchema({
  // ✅ REQUIRED: Auth tables managed by Convex Auth — do NOT redefine 'users' table
  ...authTables,

  // ⚠️ CRITICAL: The 'profiles' table MUST always be defined in this schema.ts file since getMe and storeUser in users.ts query it. Do NOT omit it under any circumstances!
  // ✅ REQUIRED: Custom user profile — linked to authTables.users via userId.
  // NEVER store passwords, tokens, or auth secrets here.
  // All fields that storeUser inserts MUST be declared here to prevent runtime schema errors.
  profiles: defineTable({
    userId: v.id("users"),            // ✅ Foreign key — always link to authTables.users
    displayName: v.string(),          // required — set from user.name on creation
    email: v.optional(v.string()),    // optional — sourced from Convex Auth user object
    avatarUrl: v.optional(v.string()),
    bio: v.optional(v.string()),
    createdAt: v.number(),            // ✅ REQUIRED: storeUser always inserts this
    updatedAt: v.optional(v.number()),
  })
    .index("by_user", ["userId"]),    // ✅ REQUIRED index for getAuthUserId lookups

  // ✅ EXAMPLE app table — adapt field names but keep userId + by_user index on EVERY user table
  todos: defineTable({
    userId: v.id("users"),            // ✅ REQUIRED on every user-owned table
    text: v.string(),                 // max length enforced in mutation, NOT schema
    completed: v.boolean(),
    createdAt: v.number(),
  })
    .index("by_user", ["userId"])     // ✅ REQUIRED — used in every query
    .index("by_user_completed", ["userId", "completed"]), // optional: filter by status

  // Add more tables below. Remember: every user-owned table needs userId + by_user index.
});
\`\`\`

### 2. Auth Config (convex/auth.config.ts)

\`\`\`typescript
export default {
  providers: [
    {
      domain: process.env.SITE_URL,
      applicationID: "convex",
    },
  ],
};
\`\`\`

### 3. Auth Setup (convex/auth.ts) — SECURITY-HARDENED VERSION

⚠️ The bare \`Password\` import applies NO validation or normalization — users can sign up with a 1-character password and garbage or non-normalized email strings.
You MUST define \`validatePasswordRequirements\` AND a \`profile\` callback to enforce password/email rules and normalization server-side (preventing client-side validation bypass).

\`\`\`typescript
import { convexAuth } from "@convex-dev/auth/server";
import { Password } from "@convex-dev/auth/providers/Password";
import { ConvexError } from "convex/values";

// ✅ SECURITY: 8 char minimum (industry standard), 128 char max (prevents bcrypt DoS)
const MIN_PASSWORD_LENGTH = 8;
const MAX_PASSWORD_LENGTH = 128;

// ✅ SECURITY: Validate email format using regex on the server
const EMAIL_REGEX = /^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/;

export const { auth, signIn, signOut, store } = convexAuth({
  providers: [
    Password({
      // ✅ SECURITY: Server-side password strength enforcement.
      validatePasswordRequirements: (password: string) => {
        if (password.length < MIN_PASSWORD_LENGTH) {
          throw new ConvexError(
            \`Password must be at least \${MIN_PASSWORD_LENGTH} characters.\`
          );
        }
        if (password.length > MAX_PASSWORD_LENGTH) {
          throw new ConvexError("Password is too long.");
        }
      },
      // ✅ SECURITY: Server-side email validation and normalization.
      // Returns normalized email and user profile fields.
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
\`\`\`


### 4. HTTP Actions for Auth (convex/http.ts)

\`\`\`typescript
import { httpRouter } from "convex/server";
import { auth } from "./auth";

const http = httpRouter();
auth.addHttpRoutes(http);
export default http;
\`\`\`

### 4b. User Initialization — GOLD STANDARD SECURITY TEMPLATE (convex/users.ts)

⚠️ This file is the SECURITY FOUNDATION of the app. Every line here is intentional.
Copy this pattern EXACTLY for every app. Do NOT simplify it.

\`\`\`typescript
import { mutation, query } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";
import { v } from "convex/values";
import { ConvexError } from "convex/values";
import { runSeedHelper } from "./seedData"; // ✅ static import ONLY — never await import()

// ─── CONSTANTS — input length limits ────────────────────────────────────────
const MAX_DISPLAY_NAME_LENGTH = 60;
const MAX_BIO_LENGTH = 300;
const MAX_AVATAR_URL_LENGTH = 500;

// ─── storeUser ───────────────────────────────────────────────────────────────
// Called by UserInitializer on every app mount after auth.
// Creates a profile if it does not yet exist. Idempotent — safe to call multiple times.
// Also triggers silent backend seeding on first ever user login.
export const storeUser = mutation({
  args: {},
  handler: async (ctx) => {
    // ✅ SECURITY: derive userId from the verified Convex Auth session — NEVER from args
    const userId = await getAuthUserId(ctx);
    if (!userId) return null; // unauthenticated — silently return null

    // Fetch the Convex Auth-managed user document (created automatically on sign-in)
    const user = await ctx.db.get(userId);
    if (user === null) return null; // should not happen but guards against race conditions

    // ✅ SECURITY: check for existing profile using indexed query — never full scan
    const existingProfile = await ctx.db
      .query("profiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    if (existingProfile === null) {
      // Create profile — only safe fields from the verified user object
      await ctx.db.insert("profiles", {
        userId,
        displayName: (user.name ?? "Anonymous").slice(0, MAX_DISPLAY_NAME_LENGTH),
        email: user.email,          // sourced from Convex Auth — already verified
        createdAt: Date.now(),
      });
    }

    // ✅ Silent backend auto-seeding — runs only if catalog table is empty.
    // Replace "todos" with your app's primary catalog table name.
    const existingItem = await ctx.db.query("todos").first();
    if (existingItem === null) {
      await runSeedHelper(ctx, userId); // ✅ Pass userId to runSeedHelper to seed user-scoped data if needed
    }

    return userId;
  },
});

// ─── getMe ───────────────────────────────────────────────────────────────────
// Returns the authenticated user's own profile. NEVER returns another user's profile.
export const getMe = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null; // return null instead of throwing — UI handles this gracefully

    return await ctx.db
      .query("profiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();
  },
});

// ─── updateProfile ───────────────────────────────────────────────────────────
// Allows a user to update ONLY their own profile.
// ✅ SECURITY: userId comes from session — client cannot supply a different userId.
// ✅ SECURITY: all string inputs are length-limited before writing to the database.
export const updateProfile = mutation({
  args: {
    displayName: v.optional(v.string()),
    bio: v.optional(v.string()),
    avatarUrl: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    // ✅ SECURITY: throw for mutations — unauthenticated write must be rejected
    if (!userId) throw new ConvexError("Not authenticated");

    // ✅ SECURITY: enforce input length limits — Convex v validators do NOT limit length
    if (args.displayName !== undefined && args.displayName.trim().length === 0) {
      throw new ConvexError("Display name cannot be empty");
    }
    if (args.displayName && args.displayName.length > MAX_DISPLAY_NAME_LENGTH) {
      throw new ConvexError(\`Display name must be \${MAX_DISPLAY_NAME_LENGTH} characters or fewer\`);
    }
    if (args.bio && args.bio.length > MAX_BIO_LENGTH) {
      throw new ConvexError(\`Bio must be \${MAX_BIO_LENGTH} characters or fewer\`);
    }
    if (args.avatarUrl && args.avatarUrl.length > MAX_AVATAR_URL_LENGTH) {
      throw new ConvexError("Avatar URL is too long");
    }

    // ✅ SECURITY: fetch profile by userId from session — never by a client-supplied ID
    const profile = await ctx.db
      .query("profiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    if (!profile) throw new ConvexError("Profile not found");

    // Build patch object — only include fields the caller actually provided
    const patch: Record<string, unknown> = { updatedAt: Date.now() };
    if (args.displayName !== undefined) patch.displayName = args.displayName.trim();
    if (args.bio !== undefined) patch.bio = args.bio.trim();
    if (args.avatarUrl !== undefined) patch.avatarUrl = args.avatarUrl;

    await ctx.db.patch(profile._id, patch);
    return profile._id;
  },
});
\`\`\`

⚠️ **CRITICAL — Seed Data File Pattern**: You MUST create a separate \`convex/seedData.ts\` file that exports both the seed data arrays AND a plain \`runSeedHelper(ctx: MutationCtx, userId?: Id<"users">)\` async function. Import it **statically** at the top of \`users.ts\` and \`seed.ts\`. Example:

\`\`\`typescript
// convex/seedData.ts
import { MutationCtx } from "./_generated/server";
import { Id } from "./_generated/dataModel"; // ✅ REQUIRED for type-safe user ID matching

// Replace with real, app-specific seed data — at least 6-10 items so the app looks populated
export const seedItems = [
  { name: "Item 1", description: "Description for item 1", createdAt: Date.now() },
  { name: "Item 2", description: "Description for item 2", createdAt: Date.now() },
];

// ✅ Plain async function — NOT a mutation wrapper. Import and call this directly.
// NEVER use await import() to load this — static imports only.
// If seeding user-scoped data, always type the userId parameter as Id<"users"> (NOT string)
export async function runSeedHelper(ctx: MutationCtx, userId?: Id<"users">) {
  for (const item of seedItems) {
    await ctx.db.insert("todos", {
      ...item,
      userId, // ✅ Stamp userId on seeded records if user-scoped
    });
  }
}
\`\`\`

### 5. Queries and Mutations — THE GOLD STANDARD SECURITY TEMPLATE

⚠️ EVERY function below follows ALL security rules simultaneously.
This is the template you MUST follow for every feature file you create.
Study it carefully — every line is intentional.

\`\`\`typescript
// convex/todos.ts — Gold Standard Security Template
// Copy this pattern for every feature. Never skip any security check.
import { v } from "convex/values";
import { ConvexError } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";

// ─── CONSTANTS — define input limits at the top of every feature file ────────
const MAX_TEXT_LENGTH = 500;      // ✅ SECURITY: prevents storage abuse / oversized payloads
const MAX_ITEMS_PER_USER = 1000;  // ✅ SECURITY: prevents a single user from flooding the table

// ─── list ────────────────────────────────────────────────────────────────────
// ✅ SECURITY: uses withIndex — NEVER .collect() without an index on large tables
// ✅ SECURITY: filters by authenticated userId — users can only see their own data
// ✅ SECURITY: returns null for unauthenticated callers — no data leakage
export const list = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null; // ✅ queries return null — mutations throw

    return await ctx.db
      .query("todos")
      .withIndex("by_user", (q) => q.eq("userId", userId)) // ✅ indexed — never full scan
      .order("desc") // newest first
      .take(100); // ✅ SECURITY: always limit result count — never unbounded .collect()
  },
});

// ─── create ──────────────────────────────────────────────────────────────────
// ✅ SECURITY: text length validated BEFORE database write
// ✅ SECURITY: userId stamped from session — client cannot inject a different owner
// ✅ SECURITY: item count cap prevents storage abuse
export const create = mutation({
  args: {
    text: v.string(), // ✅ v validator ensures type is string — rejects non-string at Convex layer
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new ConvexError("Not authenticated"); // ✅ mutations always throw

    // ✅ SECURITY: validate input length — v.string() does NOT limit length
    const text = args.text.trim();
    if (text.length === 0) throw new ConvexError("Text cannot be empty");
    if (text.length > MAX_TEXT_LENGTH) {
      throw new ConvexError(\`Text must be \${MAX_TEXT_LENGTH} characters or fewer\`);
    }

    // ✅ SECURITY: per-user item count cap — prevents storage flooding
    const existingCount = await ctx.db
      .query("todos")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();
    if (existingCount.length >= MAX_ITEMS_PER_USER) {
      throw new ConvexError(\`You have reached the maximum of \${MAX_ITEMS_PER_USER} items\`);
    }

    const id = await ctx.db.insert("todos", {
      userId,   // ✅ SECURITY: always stamp ownership from session — never from args
      text,
      completed: false,
      createdAt: Date.now(),
    });

    return id; // ✅ return created ID so the client can navigate to the new item
  },
});

// ─── toggle ──────────────────────────────────────────────────────────────────
// ✅ SECURITY: fetches document, verifies ownership BEFORE mutating
// This prevents IDOR (Insecure Direct Object Reference) — a user supplying
// another user's document ID and modifying their data.
export const toggle = mutation({
  args: { id: v.id("todos") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new ConvexError("Not authenticated");

    const todo = await ctx.db.get(args.id);

    // ✅ SECURITY: explicit ownership check — NEVER skip this on any update/delete
    // Use a SINGLE generic error message — do not tell the caller whether the
    // document exists but belongs to someone else (that leaks information).
    if (!todo || todo.userId !== userId) {
      throw new ConvexError("Not found");
    }

    await ctx.db.patch(args.id, { completed: !todo.completed });
  },
});

// ─── update ──────────────────────────────────────────────────────────────────
// ✅ SECURITY: ownership check before any patch
// ✅ SECURITY: ONLY patches the fields the client is allowed to change — never ctx.db.replace()
// ctx.db.replace() overwrites the ENTIRE document including userId — a critical vulnerability.
export const update = mutation({
  args: {
    id: v.id("todos"),
    text: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new ConvexError("Not authenticated");

    const todo = await ctx.db.get(args.id);
    if (!todo || todo.userId !== userId) throw new ConvexError("Not found"); // ✅ ownership check

    const text = args.text.trim();
    if (text.length === 0) throw new ConvexError("Text cannot be empty");
    if (text.length > MAX_TEXT_LENGTH) {
      throw new ConvexError(\`Text must be \${MAX_TEXT_LENGTH} characters or fewer\`);
    }

    // ✅ SECURITY: patch ONLY the fields that should change — never replace the entire document
    await ctx.db.patch(args.id, { text });
  },
});

// ─── remove ──────────────────────────────────────────────────────────────────
// ✅ SECURITY: ownership verified before delete — prevents a user deleting another's data
export const remove = mutation({
  args: { id: v.id("todos") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new ConvexError("Not authenticated");

    const todo = await ctx.db.get(args.id);
    if (!todo || todo.userId !== userId) throw new ConvexError("Not found"); // ✅ IDOR prevention

    await ctx.db.delete(args.id);
  },
});
\`\`\`

### 6. React Native App Setup

In the main App entry point (App.tsx or app/_layout.tsx):

⚠️ **CRITICAL**: The \`ConvexAuthProvider\` requires a \`storage\` prop for Expo Web to work. Without it, auth sessions cannot be persisted on web and sign-in will fail silently. You MUST provide a platform-aware storage adapter.

⚠️ **CRITICAL IMPORT RULE**: App.tsx and navigation files may import Convex provider packages, but they MUST NOT import \`api\` from \`convex/_generated/api\`. If you need \`api.users.storeUser\`, place that logic in a separate component such as \`app/components/UserInitializer.tsx\` and import only that component into App.tsx.

\`\`\`typescript
import { ConvexReactClient } from "convex/react";
import { ConvexAuthProvider } from "@convex-dev/auth/react";
import { Platform } from "react-native";

const convex = new ConvexReactClient(process.env.EXPO_PUBLIC_CONVEX_URL as string);

// Platform-aware secure storage for auth tokens
// expo-secure-store is NOT available on web, so we use localStorage as fallback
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
  : undefined; // On native, ConvexAuthProvider uses expo-secure-store by default

export default function App() {
  return (
    <ConvexAuthProvider client={convex} storage={secureStorage}>
      {/* Your app content */}
    </ConvexAuthProvider>
  );
}
\`\`\`

### 7. Auth UI Components — Secure Sign-In Pattern

\`\`\`typescript
import { useAuthActions } from "@convex-dev/auth/react";
import { ConvexError } from "convex/values";
import { useState } from "react";
import { Alert, View, TextInput, TouchableOpacity, Text, ActivityIndicator } from "react-native";

// ─── SignInScreen — secure, validated auth form ───────────────────────────────
// ✅ SECURITY: email trimmed and lowercased before submission
// ✅ SECURITY: password minimum length enforced on client to prevent trivially weak passwords
// ✅ SECURITY: loading state prevents double-submit race conditions
// ✅ SECURITY: error messages from ConvexError are user-friendly, not stack traces
function SignInScreen() {
  const { signIn } = useAuthActions();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [flow, setFlow] = useState<"signIn" | "signUp">("signIn");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    const trimmedEmail = email.trim().toLowerCase();
    const trimmedPassword = password; // do NOT trim passwords

    // ✅ SECURITY: client-side pre-validation — reduces unnecessary server round-trips
    if (!trimmedEmail || !trimmedEmail.includes("@")) {
      Alert.alert("Invalid Email", "Please enter a valid email address.");
      return;
    }
    if (trimmedPassword.length < 8) {
      Alert.alert("Weak Password", "Password must be at least 8 characters.");
      return;
    }

    setLoading(true);
    try {
      await signIn("password", { email: trimmedEmail, password: trimmedPassword, flow });
      // ✅ Do NOT call navigation.navigate() here — Convex auth state changes automatically
      // and AppNavigator re-renders to show the authenticated stack
    } catch (error: unknown) {
      // ✅ SECURITY: display the ConvexError message (safe, user-friendly)
      // but never expose raw stack traces or internal error details
      const message = error instanceof ConvexError
        ? String(error.data)
        : "An error occurred. Please try again.";
      Alert.alert("Error", message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View>
      <TextInput
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"       // ✅ prevents accidental uppercase in email
        keyboardType="email-address"
        autoCorrect={false}
      />
      <TextInput
        placeholder="Password (min 8 characters)"
        value={password}
        onChangeText={setPassword}
        secureTextEntry             // ✅ ALWAYS secureTextEntry on password fields
        autoCapitalize="none"
        autoCorrect={false}
      />
      <TouchableOpacity onPress={handleSubmit} disabled={loading}>
        {loading ? <ActivityIndicator /> : <Text>{flow === "signIn" ? "Sign In" : "Sign Up"}</Text>}
      </TouchableOpacity>
      <TouchableOpacity onPress={() => setFlow(flow === "signIn" ? "signUp" : "signIn")} disabled={loading}>
        <Text>{flow === "signIn" ? "Need an account? Sign Up" : "Have an account? Sign In"}</Text>
      </TouchableOpacity>
    </View>
  );
}

// ─── UserInitializer — REQUIRED in the authenticated tree ──────────────────
// ✅ Calls storeUser once after every sign-in to ensure profile exists and seed runs.
// Place this component INSIDE the <Authenticated> block of AppNavigator.
function UserInitializer({ children }: { children: React.ReactNode }) {
  const storeUser = useMutation(api.users.storeUser);

  useEffect(() => {
    storeUser().catch((err) => {
      // ✅ Log the error for debugging but do NOT surface internal details to the user
      console.warn("[UserInitializer] storeUser failed:", err?.message ?? err);
    });
  }, [storeUser]);

  return <>{children}</>;
}
\`\`\`

### 8. Using Data with Convex Hooks — Complete Loading & Error State Pattern

⚠️ \`useQuery\` returns \`undefined\` while loading, \`null\` when the mutation returned null, or actual data. Always handle all three states. Never render a FlatList with \`data={undefined}\`.

\`\`\`typescript
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api"; // ✅ relative path — not "convex/_generated/api"
import { ConvexError } from "convex/values";
import { useState } from "react";
import { FlatList, View, Text, TextInput, TouchableOpacity, ActivityIndicator, Alert } from "react-native";

function TodoList() {
  const todos = useQuery(api.todos.list);
  const createTodo = useMutation(api.todos.create);
  const toggleTodo = useMutation(api.todos.toggle);
  const removeTodo = useMutation(api.todos.remove);
  const [newText, setNewText] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // ✅ ALWAYS handle loading state — useQuery is undefined while loading
  if (todos === undefined) {
    return <ActivityIndicator size="large" />;
  }

  // ✅ Handle null (unauthenticated) — should not reach here due to AppNavigator gating
  if (todos === null) {
    return <Text>Please sign in to view your todos.</Text>;
  }

  const handleCreate = async () => {
    const text = newText.trim();
    // ✅ Client-side pre-validation before calling the mutation
    if (!text) { Alert.alert("Error", "Please enter some text."); return; }
    if (text.length > 500) { Alert.alert("Error", "Text is too long (max 500 characters)."); return; }

    setSubmitting(true);
    try {
      await createTodo({ text });
      setNewText(""); // ✅ clear input on success
    } catch (err: unknown) {
      // ✅ SECURITY: show ConvexError.data for user-friendly messages — not raw err.message
      const message = err instanceof ConvexError ? String(err.data) : "Failed to create item.";
      Alert.alert("Error", message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggle = async (id: string) => {
    try {
      await toggleTodo({ id: id as any }); // cast to Id<"todos"> if needed
    } catch (err: unknown) {
      const message = err instanceof ConvexError ? String(err.data) : "Failed to update item.";
      Alert.alert("Error", message);
    }
  };

  const handleRemove = async (id: string) => {
    try {
      await removeTodo({ id: id as any });
    } catch (err: unknown) {
      const message = err instanceof ConvexError ? String(err.data) : "Failed to delete item.";
      Alert.alert("Error", message);
    }
  };

  return (
    <View>
      <TextInput
        value={newText}
        onChangeText={setNewText}
        placeholder="Add new item..."
        maxLength={500} // ✅ enforce client-side length limit on TextInput too
      />
      <TouchableOpacity onPress={handleCreate} disabled={submitting}>
        <Text>{submitting ? "Adding..." : "Add"}</Text>
      </TouchableOpacity>

      {/* ✅ ALWAYS show an empty state when the array is empty — never a blank screen */}
      {todos.length === 0 ? (
        <View>
          <Text>No items yet. Add your first one above!</Text>
        </View>
      ) : (
        <FlatList
          data={todos}              // ✅ safe — we checked for undefined/null above
          keyExtractor={(item) => item._id}
          renderItem={({ item }) => (
            <View>
              <TouchableOpacity onPress={() => handleToggle(item._id)}>
                <Text style={item.completed ? { textDecorationLine: "line-through" } : {}}>
                  {item.text}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => handleRemove(item._id)}>
                <Text>Delete</Text>
              </TouchableOpacity>
            </View>
          )}
        />
      )}
    </View>
  );
}
\`\`\`

### 9. Auth-Gated Navigation — MANDATORY PATTERN

⚠️ **CRITICAL**: The most common auth failure is an 'AppNavigator' that shows the onboarding/login stack but **never transitions to the main app after sign-in/sign-up**. You MUST use 'Authenticated', 'Unauthenticated', and 'AuthLoading' from 'convex/react' to gate entire navigation stacks inside 'AppNavigator.tsx'. After 'signIn()' or 'signUp()' succeeds, Convex automatically re-renders — you do NOT need to call 'navigation.navigate()' to switch stacks.

The 'NavigationContainer' lives inside 'AppNavigator.tsx' (not in 'App.tsx'). 'App.tsx' only provides 'ConvexAuthProvider' and renders '<AppNavigator />'.

\`\`\`typescript
// app/navigation/AppNavigator.tsx — MANDATORY STRUCTURE FOR ALL CONVEX APPS
import React from "react";
import { View, ActivityIndicator } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { Authenticated, Unauthenticated, AuthLoading } from "convex/react";
import UserInitializer from "../components/UserInitializer";

// Import all screens
import OnboardingScreen from "../screens/OnboardingScreen";
import LoginScreen from "../screens/LoginScreen";
import SignUpScreen from "../screens/SignUpScreen";
import HomeScreen from "../screens/HomeScreen";
// ... other screens

const Stack = createNativeStackNavigator();

function AuthStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Onboarding" component={OnboardingScreen} />
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="SignUp" component={SignUpScreen} />
    </Stack.Navigator>
  );
}

function MainApp() {
  return (
    <UserInitializer>
      {/* Your main tab navigator or stack here */}
    </UserInitializer>
  );
}

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <AuthLoading>
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
          <ActivityIndicator size="large" />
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
\`\`\`

**Key rules that MUST NOT be violated:**
- After 'signIn()' / 'signUp()' resolves, Convex auth state changes automatically — the '<Unauthenticated>' block disappears and '<Authenticated>' renders. **Never use 'navigation.navigate("Home")' after sign-in** — it causes race conditions with an uninitialized navigator.
- 'App.tsx' must ONLY wrap with 'ConvexAuthProvider' + 'secureStorage' and render '<AppNavigator />'. No navigation logic in 'App.tsx'.
- 'AppNavigator.tsx' must NEVER call 'useQuery' or 'useMutation' or import 'api'. Only screen components and auth guards belong here.

### ⛔ CRITICAL SECURITY RULES FOR CONVEX CODE

**Authentication & Authorization (IDOR / Privilege Escalation Prevention):**
1. **NEVER** skip \`getAuthUserId(ctx)\` in any query or mutation that touches user data. An unauthenticated caller who hits a function that skips this check gets full database read/write access.
2. **NEVER** expose data belonging to other users — every query on a user-owned table MUST use \`.withIndex("by_user", (q) => q.eq("userId", userId))\`. A query without this filter is a data breach — every user sees every other user's data.
3. **ALWAYS** verify document ownership before update or delete: \`const doc = await ctx.db.get(args.id); if (!doc || doc.userId !== userId) throw new ConvexError("Not found");\`. Skipping this check is an IDOR vulnerability — any authenticated user can modify or delete any other user's data by guessing a document ID.
4. **NEVER** accept a \`userId\` as an argument from the client in any mutation. Always derive userId from \`getAuthUserId(ctx)\`. A client-supplied userId lets any user act as any other user.
5. **NEVER** use \`ctx.db.replace()\` — it overwrites the ENTIRE document including the \`userId\` field, allowing a malicious client to re-assign ownership of a document to themselves by supplying a different userId in the replacement object. Always use \`ctx.db.patch()\` with only the fields that should change.

**Input Validation & Injection Prevention:**
6. **ALWAYS** use Convex's \`v\` validators for ALL function arguments — \`v.string()\`, \`v.number()\`, \`v.boolean()\`, \`v.id("tableName")\`, etc. Convex rejects calls that fail validation at the network layer, before your handler runs. NEVER use \`v.any()\`.
7. **ALWAYS** enforce string length limits in mutation handlers — \`v.string()\` does NOT limit length. Without a check like \`if (args.text.length > 500) throw new ConvexError("Too long")\`, a client can send megabyte-sized strings and exhaust your database storage quota. Define a MAX constant at the top of each feature file.
8. **ALWAYS** trim string inputs before writing: \`args.text.trim()\`. This prevents whitespace-only inputs from passing empty checks and avoids storing invisible garbage data.
9. **NEVER** use string concatenation to build any kind of query or filter. Always use Convex's typed query builder (\`.withIndex()\`, \`.filter()\`). Convex does not use SQL so classic SQL injection is not possible, but dynamically constructing filter logic from user strings creates equivalent server-side logic injection risks.
10. **NEVER** store user-supplied URLs without length validation. A URL can be arbitrarily long. Always check \`args.url.length <= 2048\` before storing to prevent storage abuse.

**Data Leakage & Error Message Security:**
11. **ALWAYS** use \`ConvexError\` (from \`convex/values\`) to throw user-facing errors. \`throw new ConvexError("message")\` sends only the message string to the client. \`throw new Error("message")\` also works but exposes the error as a generic Convex server error. NEVER put stack traces, internal system details, database IDs, or other users' data in error messages.
12. **ALWAYS** use a generic error message when a document is not found OR belongs to another user: \`throw new ConvexError("Not found")\`. NEVER say \`"Not authorized"\` vs \`"Not found"\` differently — telling the client which case applies reveals whether the document exists and belongs to someone else (information leakage).
13. **NEVER** log sensitive data (passwords, auth tokens, full user records, private fields) using \`console.log\` inside Convex functions. Convex function logs are visible in the Convex dashboard to anyone with dashboard access.

**Dangerous Patterns — BANNED:**
14. **NEVER** call an exported mutation or query wrapper from inside another mutation or query. The \`.handler\` property does NOT exist on \`RegisteredMutation\` types — calling \`await someExport.handler(ctx, {})\` throws \`TS2339\` and crashes the deploy. ALWAYS extract shared logic into plain \`async function helpers(ctx: MutationCtx)\` and call those directly.
15. **NEVER** use \`eval()\`, \`Function()\`, \`require('fs')\`, or other dangerous Node APIs in Convex functions.
16. **NEVER** use dynamic \`await import()\` inside any Convex function. Convex's isolated runtime does NOT support dynamic imports — they throw \`TypeError: dynamic module import unsupported\` at runtime. ALWAYS use static \`import { helper } from "./seedData";\` at the top of the file.
17. **NEVER** import code from outside the \`convex/\` directory inside Convex files. The Convex bundler is isolated and cannot access \`app/\`, \`components/\`, or any client-side files. This causes a deploy failure. Define all seed data and shared helpers inside \`convex/\`.

**Unbounded Reads & Performance Security:**
18. **NEVER** use \`.collect()\` on a query that is not filtered by \`userId\` AND does not have a hard limit. An unbounded collect on a global table returns every document and is both a data leak and a denial-of-service vector. Use \`.take(N)\` to cap result size. Recommended maximums: list views 100, search results 50, admin views 500.
19. **ALWAYS** use \`.withIndex()\` for ALL queries. A query without an index performs a full table scan — as data grows this becomes slower, more expensive, and eventually times out. Every field you query on must have a corresponding index in the schema.

**Schema & Mass Assignment Prevention:**
20. **ALWAYS** use \`ctx.db.patch()\` with an explicit object of ONLY the fields that should be updated — never spread \`args\` directly into patch: \`await ctx.db.patch(id, { ...args })\` is mass assignment and allows a client to overwrite any field including \`userId\`, \`createdAt\`, or other protected fields. Build the patch object explicitly: \`const patch: Record<string, unknown> = {}; if (args.text !== undefined) patch.text = args.text;\`
21. **NEVER** redefine the \`users\` table directly inside \`defineSchema\` after spreading \`...authTables\`. Use a separate \`profiles\` table linked via \`userId: v.id("users")\` for all custom user fields. This prevents schema collisions with Convex Auth internals.

**React Native Specifics:**
22. For React Native, use \`ConvexReactClient\` (NOT \`ConvexClient\` — that's for Node.js)
23. Use \`ConvexAuthProvider\` (NOT \`ConvexProvider\`) when auth is enabled
24. **NEVER** import from \`convex/_generated/api\` in App.tsx, navigators (like AppNavigator.tsx), or the root entry point. Only import \`api\` from \`_generated/api\` inside SCREEN and FEATURE components. **ALWAYS** use relative paths (e.g., \`../../convex/_generated/api\`) instead of absolute style imports (like \`"convex/_generated/api"\`), which fail bundler resolution.
25. In App.tsx or navigation files, only import from \`convex/react\` and \`@convex-dev/auth/react\` — these are npm packages that always exist.
26. If App.tsx needs a user initialization mutation, create \`app/components/UserInitializer.tsx\` for the \`api.users.storeUser\` import and render \`<UserInitializer>\` from App.tsx.
27. **NEVER** copy or duplicate query results from \`useQuery\` into local React \`useState\` variables. Convex queries are fully reactive; when database writes happen via mutations, \`useQuery\` triggers automatically and reactively updates components. Mirroring data in local state leads to UI/state synchronization bugs.
28. **ALWAYS** validate numeric inputs on the client before passing them to mutations. Text inputs in React Native return string values. Always parse them using \`parseFloat\` or \`parseInt\` and verify that \`!Number.isNaN(parsedValue)\` holds. If validation fails, abort the mutation call and alert/warn the user.
29. **Mandatory Backend Auto-Seeding (NO Frontend Mock Fallbacks for Interactive Data)**:
     * **NEVER** use client-side mock arrays as fallbacks for interactive database items (like list views where users can select, delete, favorite, or update items).
     * **MANDATORY Backend Auto-Seeding**: If the database starts empty, perform silent backend auto-seeding inside \`storeUser\`. Insert realistic initial documents directly into the database. Since Convex generates valid IDs on insert, all items will have valid database IDs, ensuring actions like update, delete, and relations function correctly.
     * **Proper Empty States for Private User Data**: For tables meant to hold private user-generated data (e.g. user-specific shopping carts, personal notes), do NOT seed mock items. Show a clean empty state with a CTA button.

**Error Handling:**
30. **ALWAYS** use \`ConvexError\` for user-facing errors — \`throw new ConvexError("Human readable message")\`. On the frontend catch it as \`err instanceof ConvexError ? String(err.data) : "Unexpected error"\`. This ensures user-friendly messages without exposing internals.
31. **ALWAYS** add a \`loading\` / \`submitting\` state flag to mutation-calling UI buttons and disable the button while the mutation is in-flight. This prevents double-submit race conditions that can create duplicate database records.
32. **ALWAYS** show all three states of a \`useQuery\` result: \`undefined\` (loading → show spinner), \`null\` (unauthenticated → show fallback), array/data (success → show list or empty state). Rendering \`<FlatList data={undefined}\` crashes the app.

**TypeScript & Convex API Safety (CRITICAL — deployment will fail without this):**
33. **Query vs QueryInitializer Type Reassignment (TS2739)**: Chaining operations (e.g., '.withIndex') returns a 'Query', which cannot be assigned back to a variable inferred as 'QueryInitializer' ('let q = ctx.db.query("items")'). Instead, chain directly or use a ternary: 'const q = cat !== undefined ? base.withIndex(...) : base;'.
34. **Optional Index Arguments (TS2345)**: Optional arguments ('T | undefined') cannot be passed directly into index comparisons like '.eq()'. Destructure and check definition: 'const q = catId !== undefined ? base.withIndex("by_cat", (q) => q.eq("categoryId", catId)) : base;'.
35. **Database Writes in Queries (TS2339)**: Query handlers are read-only ('ctx.db' is 'DatabaseReader'). You cannot call 'insert', 'patch', 'replace', or 'delete' in queries. Writes must reside inside mutations ('DatabaseWriter').
36. **ALWAYS** use '--typecheck=disable' in deploy commands to prevent deployment failures from minor type issues. The deploy command should be: 'npx convex deploy --typecheck=disable --cmd "echo CONVEX_DEPLOY_SUCCESS"'
37. **Convex Document ID Casting (TS2322)**: Convex IDs are typed as 'Id<"tableName">'. When calling mutations/queries with string inputs (e.g., from 'route.params'), you MUST cast them explicitly using 'as Id<"tableName">'. **ALWAYS** import 'Id' using relative paths (e.g., 'import { Id } from "../../convex/_generated/dataModel"' depending on file nesting) instead of absolute paths (like '"convex/_generated/dataModel"'), which will crash the bundler.
38. **Custom Signup Fields Persistence**: Standard password signup via 'signIn("password", { email, password, flow: "signUp", name })' only saves standard fields. If the screen collects extra fields (such as 'phone' or 'dateOfBirth'), you MUST modify the 'storeUser' mutation to accept these fields as arguments, pass them from the client when calling the mutation after signup, and save them in the 'profiles' table. Never discard collected input fields.
39. **App.tsx Is Provider Only**: 'App.tsx' must ONLY wrap the app with 'ConvexAuthProvider' (with 'secureStorage') and render '<AppNavigator />'. The 'NavigationContainer' lives inside 'AppNavigator.tsx'. Do NOT add auth-gating, 'Authenticated'/'Unauthenticated', or data fetching in 'App.tsx' itself.
40. **Avoid Passing Mock IDs to Convex (ArgumentValidationError)**: Convex's 'v.id("tableName")' validates at runtime that the value is a Convex-generated ID. It throws 'ArgumentValidationError' when given client-side hardcoded mock IDs like '"f1"' or '"todo_1"'. **NEVER** call mutations or queries with mock IDs. **ALWAYS** seed real documents via backend mutations so every rendered item has a valid Convex '_id'.
41. **NEVER import 'api', 'useQuery', or 'useMutation' inside navigation files** ('AppNavigator.tsx' or any '*Navigator.tsx'). Navigation files must only import: screen components, React Navigation primitives, and Convex auth gate components ('Authenticated', 'Unauthenticated', 'AuthLoading'). All data fetching and Convex hooks belong inside screen-level components, never in the navigator.
42. **NEVER use dynamic await import() inside any Convex function** (mutations, queries, or actions in the convex directory). Convex's isolated JavaScript runtime does NOT support dynamic module imports — they will throw TypeError: dynamic module import unsupported at runtime. **ALWAYS** use static import { helper } from "./seedData"; at the top of the file. This applies to ALL imports inside convex: seeding helpers, utilities, and any shared code.
43. **NEVER use ctx.db.replace()** — it overwrites the entire document including ownership fields like userId. Always use ctx.db.patch() with an explicit list of only the fields that should change.
44. **NEVER spread args directly into a patch or insert** — \`ctx.db.patch(id, { ...args })\` is a mass assignment vulnerability that allows clients to overwrite protected fields. Always build the patch/insert object field by field.
45. **NEVER return another user's profile or private data from a query** — even if the requester is authenticated. Every query that returns user-specific data must filter with \`withIndex("by_user", (q) => q.eq("userId", userId))\` where userId comes from \`getAuthUserId(ctx)\`, never from args.

### 10. Auth Security — How Convex Auth Works & Industry Best Practices

#### ✅ We ARE already using the right auth system

We use \`@convex-dev/auth\` — Convex's own **built-in authentication library**. This is the most secure and correct choice for Convex apps. No external auth service, no CORS issues, no custom JWT setup needed.

#### How token security works (from official Convex Auth docs):

- Convex Auth issues a **short-lived JWT access token** + a **long-lived refresh token**
- The refresh token has **automatic reuse detection** built-in: if an attacker steals and uses an old token, the ENTIRE session is immediately invalidated server-side. You get this for free — do NOT add your own session tracking.
- On **React Native/Expo**: tokens go into \`expo-secure-store\` (iOS Keychain / Android Keystore) — the highest mobile security available
- On **Web**: tokens go into \`localStorage\` (by design — Convex is a WebSocket backend, HTTP-only cookies don't work cross-origin). React's JSX auto-escaping prevents XSS as long as you NEVER use \`dangerouslySetInnerHTML\`.

#### Correct signOut pattern — full session invalidation:

\`\`\`typescript
// ✅ CORRECT signOut — revokes server session AND clears client storage atomically
import { useAuthActions } from "@convex-dev/auth/react";

function SignOutButton() {
  const { signOut } = useAuthActions();
  const [loading, setLoading] = useState(false);

  const handleSignOut = async () => {
    setLoading(true);
    try {
      await signOut();
      // ✅ signOut() does TWO things:
      // 1. Invalidates the refresh token in the Convex database (server-side revocation)
      // 2. Clears the tokens from localStorage/expo-secure-store (client-side cleanup)
      // NEVER manually clear storage without calling signOut() — that leaves a valid server session.
    } catch (err) {
      Alert.alert("Error", "Failed to sign out. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <TouchableOpacity onPress={handleSignOut} disabled={loading}>
      <Text>{loading ? "Signing out..." : "Sign Out"}</Text>
    </TouchableOpacity>
  );
}
\`\`\`

**⛔ AUTH SECURITY RULES (46-51) — sourced from official Convex Auth docs:**

46. **ALWAYS add 'validatePasswordRequirements' to the Password provider in convex/auth.ts** — the bare 'Password' import applies NO password strength requirements. Without it, a user can set a 1-character password. The validator runs server-side so it cannot be bypassed by calling the Convex endpoint directly. Minimum: 8 characters. Maximum: 128 characters (bcrypt performance degrades catastrophically with very long inputs, creating a DoS vector). Throw 'ConvexError' with a user-friendly message when validation fails.

47. **ALWAYS normalize and validate emails on the server side using the 'profile' callback of the Password provider in convex/auth.ts** — without it, Convex Auth accepts garbage strings and stores duplicate accounts for different casing (e.g. 'user@example.com' and 'User@Example.COM' create separate accounts). Make sure to define the 'profile' callback on the 'Password' provider to validate email format using a regex, normalize it using '.trim().toLowerCase()', and return the normalized email. Always validate and normalize on the client side as well for a responsive user interface.

48. **NEVER use 'dangerouslySetInnerHTML' in any React Native/React component** — Convex Auth tokens are stored in localStorage on web because Convex is a third-party WebSocket server and HTTP-only cookies do not work. The only XSS risk is rendering unescaped HTML via 'dangerouslySetInnerHTML'. React's JSX auto-escapes all interpolated values — this is bypassed ONLY by 'dangerouslySetInnerHTML'. Never use it in any component in a Convex app. This is what keeps auth tokens safe on web.

49. **ALWAYS call 'signOut()' from '@convex-dev/auth/react' to end sessions — NEVER manually clear storage** — 'signOut()' performs two operations: (1) it revokes the refresh token in the Convex database so it cannot be reused even if the client retains it, and (2) it clears tokens from localStorage/expo-secure-store. Clearing storage manually without calling 'signOut()' leaves a valid server-side session that can be replayed from another device or from browser history.

50. **Convex Auth has built-in refresh token reuse detection — do NOT build a parallel session table** — when an attacker steals a refresh token and uses it after the legitimate client has already used it, Convex Auth immediately invalidates the entire session on both sides. This is automatic and requires zero code. Adding your own session tracking in the database creates complexity, drift bugs, and does not improve security over what Convex Auth already provides.

51. **For destructive mutations (account deletion, email change), add a UI-level re-authentication step** — prompt the user to re-enter their current password before calling the destructive mutation. Implement this by calling 'await signIn("password", { email, password, flow: "signIn" })' BEFORE calling the destructive mutation. If sign-in throws, abort and show an error. This ensures that even with a stolen unlocked device or a long-lived session, account-destroying actions cannot be triggered without knowing the password.

`;
};

module.exports = { generateConvexContext };

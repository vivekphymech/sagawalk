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
##  CONVEX BACKEND INTEGRATION (ENABLED)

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

ALWAYS define a typed schema. You MUST include a \`users\` table to store user profiles and associate them with their data.

\`\`\`typescript
import { defineSchema, defineTable } from "convex/server";
import { authTables } from "@convex-dev/auth/server";
import { v } from "convex/values";

export default defineSchema({
  // Auth tables (required for Convex Auth)
  ...authTables,

  // ✅ REQUIRED: Users table to store the app users
  users: defineTable({
    name: v.optional(v.string()),
    email: v.optional(v.string()),
    image: v.optional(v.string()),
    // Add other user profile fields as needed
  }).index("by_email", ["email"]),

  // Your app tables (MUST reference users table id if it belongs to a user)
  todos: defineTable({
    userId: v.id("users"), // Foreign key to users table
    text: v.string(),
    completed: v.boolean(),
    createdAt: v.number(),
  }).index("by_user", ["userId"]),

  // Add more tables as needed for the specific app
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

### 3. Auth Setup (convex/auth.ts)

\`\`\`typescript
import { convexAuth } from "@convex-dev/auth/server";
import { Password } from "@convex-dev/auth/providers/Password";

export const { auth, signIn, signOut, store } = convexAuth({
  providers: [Password],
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

### 4b. User Initialization (convex/users.ts)

You MUST create a \`convex/users.ts\` file to handle storing the user in the database after they sign in. Convex Auth handles the session, but you need to explicitly create the user record in your own \`users\` table.

\`\`\`typescript
import { mutation, query } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";
import { v } from "convex/values";

export const storeUser = mutation({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;

    // Check if user is already stored
    const user = await ctx.db.get(userId);
    if (user !== null) {
      return user._id;
    }
    
    // Auth handles the user creation internally, so the ID exists.
    // If you need to store extra profile data upon initial login, do it here.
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
\`\`\`

### 5. Queries and Mutations — CRITICAL SECURITY RULES

⚠️ EVERY query/mutation that accesses user data MUST:
1. Call \`getAuthUserId(ctx)\` FIRST
2. Throw if user is not authenticated
3. Filter data by the authenticated userId

Example (convex/todos.ts):

\`\`\`typescript
import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";

// ✅ CORRECT — always check auth
export const list = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");
    
    return await ctx.db
      .query("todos")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();
  },
});

export const create = mutation({
  args: { text: v.string() },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");
    
    await ctx.db.insert("todos", {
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
    if (!todo || todo.userId !== userId) {
      throw new Error("Not found or unauthorized");
    }
    
    await ctx.db.patch(args.id, { completed: !todo.completed });
  },
});

export const remove = mutation({
  args: { id: v.id("todos") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");
    
    const todo = await ctx.db.get(args.id);
    if (!todo || todo.userId !== userId) {
      throw new Error("Not found or unauthorized");
    }
    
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

### 7. Auth UI Components

Use Convex Auth in screens:

\`\`\`typescript
import { useAuthActions } from "@convex-dev/auth/react";
import { Authenticated, Unauthenticated, AuthLoading } from "convex/react";

// Sign In Screen
function SignInScreen() {
  const { signIn } = useAuthActions();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [flow, setFlow] = useState<"signIn" | "signUp">("signIn");

  const handleSubmit = async () => {
    try {
      await signIn("password", { email, password, flow });
    } catch (error) {
      Alert.alert("Error", error.message);
    }
  };

  return (
    <View>
      <TextInput placeholder="Email" value={email} onChangeText={setEmail} />
      <TextInput placeholder="Password" value={password} onChangeText={setPassword} secureTextEntry />
      <TouchableOpacity onPress={handleSubmit}>
        <Text>{flow === "signIn" ? "Sign In" : "Sign Up"}</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => setFlow(flow === "signIn" ? "signUp" : "signIn")}>
        <Text>{flow === "signIn" ? "Need an account? Sign Up" : "Have an account? Sign In"}</Text>
      </TouchableOpacity>
    </View>
  );
}

// Sign Out Button  
function SignOutButton() {
  const { signOut } = useAuthActions();
  return (
    <TouchableOpacity onPress={() => signOut()}>
      <Text>Sign Out</Text>
    </TouchableOpacity>
  );
}

// ⚠️ REQUIRED: User Initialization Component
// You MUST include a component that calls \`storeUser\` after authentication
function UserInitializer({ children }) {
  const storeUser = useMutation(api.users.storeUser);
  
  useEffect(() => {
    storeUser().catch(console.error);
  }, [storeUser]);
  
  return <>{children}</>;
}
\`\`\`

### 8. Using Data with Convex Hooks

\`\`\`typescript
import { useQuery, useMutation } from "convex/react";
import { api } from "../convex/_generated/api";

function TodoList() {
  const todos = useQuery(api.todos.list);
  const createTodo = useMutation(api.todos.create);
  const toggleTodo = useMutation(api.todos.toggle);
  const removeTodo = useMutation(api.todos.remove);

  // Data is automatically reactive — no need to refetch!
  return (
    <FlatList
      data={todos}
      keyExtractor={(item) => item._id}
      renderItem={({ item }) => (
        <TouchableOpacity onPress={() => toggleTodo({ id: item._id })}>
          <Text style={item.completed ? { textDecorationLine: "line-through" } : {}}>
            {item.text}
          </Text>
        </TouchableOpacity>
      )}
    />
  );
}
\`\`\`

### 9. Conditional Rendering with Auth State

\`\`\`typescript
function RootLayout() {
  return (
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
  );
}
\`\`\`

### ⛔ CRITICAL SECURITY RULES FOR CONVEX CODE

**Authentication & Authorization:**
1. **NEVER** skip \`getAuthUserId(ctx)\` in any query or mutation that touches user data
2. **NEVER** expose data belonging to other users — always filter by userId
3. **ALWAYS** verify ownership before update/delete: fetch the document, check \`doc.userId === userId\`
4. **NEVER** trust client-supplied userId — always derive it from \`getAuthUserId(ctx)\`

**Input Validation:**
5. **ALWAYS** use Convex's \`v\` validators for ALL function arguments — \`v.string()\`, \`v.number()\`, \`v.boolean()\`, etc.
6. **ALWAYS** validate string lengths in mutations: \`if (args.text.length > 1000) throw new Error("Input too long")\`
7. **NEVER** accept raw objects without validation — define each field explicitly with \`v\` validators
8. **NEVER** use \`v.any()\` — always use specific types

**Dangerous Patterns — BANNED:**
9. **NEVER** use \`eval()\`, \`Function()\`, \`require('fs')\`, or other dangerous Node APIs in Convex functions
10. **NEVER** use \`globalThis\`, \`Deno.*\`, or access runtime internals
11. **NEVER** hardcode the Convex URL — always use the environment variable
12. **NEVER** log or expose sensitive data (passwords, tokens, internal IDs) in error messages
13. **NEVER** use string concatenation to build queries — always use Convex's query builder with \`.withIndex()\`

**Schema & Performance:**
14. **ALWAYS** use typed schemas with \`defineSchema\` and \`defineTable\`
15. **ALWAYS** create indexes for fields used in queries (e.g., \`by_user\` for userId lookups)
16. **ALWAYS** use \`.withIndex()\` for queries — NEVER scan entire tables without an index

**React Native Specifics:**
18. For React Native, use \`ConvexReactClient\` (NOT \`ConvexClient\` — that's for Node.js)
19. Use \`ConvexAuthProvider\` (NOT \`ConvexProvider\`) when auth is enabled
20. **NEVER** import from \`convex/_generated/api\` in App.tsx, navigators (like AppNavigator.tsx), or the root entry point — the \`_generated/\` folder is created asynchronously during deployment and will not exist when the bundler first runs. Only import \`api\` from \`convex/_generated/api\` inside SCREEN and FEATURE components (e.g., HomeScreen.tsx, TodoList.tsx) that are rendered later.
21. In App.tsx or navigation files, only import from \`convex/react\` and \`@convex-dev/auth/react\` — these are npm packages that always exist.
22. If App.tsx needs a user initialization mutation, create \`app/components/UserInitializer.tsx\` for the \`api.users.storeUser\` import and render \`<UserInitializer>\` from App.tsx.

**Error Handling:**
23. **ALWAYS** return user-friendly error messages — never expose stack traces or internal details
24. **ALWAYS** wrap mutation handlers in try-catch and return clean errors
25. For mutations that create records, **ALWAYS** return the created document ID

**TypeScript Safety (CRITICAL — deployment will fail without this):**
26. When a query/mutation argument is optional (e.g., \`v.optional(v.string())\`), you MUST narrow the type before using it in \`.withIndex()\` or \`.eq()\`. Example:
    \`\`\`ts
    // ❌ WRONG — causes TS2345: 'string | undefined' not assignable to 'string'
    .withIndex("by_category", (q) => q.eq("category", args.category))
    
    // ✅ CORRECT — narrow with an if-check first
    let query = ctx.db.query("items");
    if (args.category !== undefined) {
      query = query.withIndex("by_category", (q) => q.eq("category", args.category));
    }
    \`\`\`
27. **NEVER** pass optional args directly into \`.eq()\`, \`.gte()\`, \`.lte()\` — always check for \`undefined\` first
28. **ALWAYS** use \`--typecheck=disable\` in deploy commands to prevent deployment failures from minor type issues. The deploy command should be: \`npx convex deploy --typecheck=disable --cmd "echo CONVEX_DEPLOY_SUCCESS"\`
`;
};

module.exports = { generateConvexContext };

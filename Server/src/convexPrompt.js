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

    const convexUrl = config.convexUrl || 'process.env.EXPO_PUBLIC_CONVEX_URL';

    return `
## 🔥 CONVEX BACKEND INTEGRATION (ENABLED)

This app has a Convex backend enabled. You MUST generate both the frontend Expo/React Native code AND the Convex backend code (schema, functions, auth).

### Pre-Installed Convex Packages
The following packages are already available — DO NOT add them to package.json:
- \`convex\` — Convex client + server library
- \`@convex-dev/auth\` — Convex Auth library
- \`@auth/core@0.37.0\` — Auth.js core (dependency of Convex Auth)

### File Structure for Convex

You MUST create a \`convex/\` directory at the project root with the following files:

\`\`\`
convex/
├── _generated/       (auto-generated, DO NOT create)
├── schema.ts         (database schema — REQUIRED)
├── auth.ts           (auth configuration — REQUIRED for auth)
├── auth.config.ts    (auth providers — REQUIRED for auth)
├── [feature].ts      (queries/mutations per feature)
└── http.ts           (HTTP actions for auth callback)
\`\`\`

### 1. Schema Definition (convex/schema.ts)

ALWAYS define a typed schema. Example:

\`\`\`typescript
import { defineSchema, defineTable } from "convex/server";
import { authTables } from "@convex-dev/auth/server";
import { v } from "convex/values";

export default defineSchema({
  // Auth tables (required for Convex Auth)
  ...authTables,

  // Your app tables
  todos: defineTable({
    userId: v.id("users"),
    text: v.string(),
    completed: v.boolean(),
    createdAt: v.number(),
  }).index("by_user", ["userId"]),

  // Add more tables as needed
});
\`\`\`

### 2. Auth Config (convex/auth.config.ts)

\`\`\`typescript
export default {
  providers: [
    {
      domain: process.env.CONVEX_SITE_URL,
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

\`\`\`typescript
import { ConvexReactClient } from "convex/react";
import { ConvexAuthProvider } from "@convex-dev/auth/react";

const convex = new ConvexReactClient(${convexUrl ? `"${convexUrl}"` : 'process.env.EXPO_PUBLIC_CONVEX_URL'});

export default function App() {
  return (
    <ConvexAuthProvider client={convex}>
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
    <ConvexAuthProvider client={convex}>
      <AuthLoading>
        <LoadingScreen />
      </AuthLoading>
      <Unauthenticated>
        <SignInScreen />
      </Unauthenticated>
      <Authenticated>
        <MainApp />
      </Authenticated>
    </ConvexAuthProvider>
  );
}
\`\`\`

### ⛔ CRITICAL RULES FOR CONVEX CODE

1. **NEVER** skip \`getAuthUserId(ctx)\` in any query or mutation that touches user data
2. **NEVER** expose data belonging to other users — always filter by userId
3. **NEVER** use \`eval()\`, \`Function()\`, \`require('fs')\`, or other dangerous Node APIs in Convex functions
4. **ALWAYS** use Convex's \`v\` validators for all function arguments
5. **ALWAYS** use typed schemas with \`defineSchema\` and \`defineTable\`
6. **ALWAYS** create indexes for fields used in queries (e.g., \`by_user\` for userId lookups)
7. **ALWAYS** import from \`convex/values\`, \`convex/server\`, and your \`_generated\` modules
8. **NEVER** hardcode the Convex URL — always use the environment variable
9. For React Native, use \`ConvexReactClient\` (NOT \`ConvexClient\` — that's for Node.js)
10. Use \`ConvexAuthProvider\` (NOT \`ConvexProvider\`) when auth is enabled
`;
};

module.exports = { generateConvexContext };

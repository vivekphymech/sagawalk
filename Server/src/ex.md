I’ll build DocTasks, a secure clinical productivity app for doctors with authenticated task, patient, appointment, checklist, dashboard, and profile workflows.

<sagawalkArtifact type="shell" filePath="install-dependencies">
npx expo install expo-font expo-linear-gradient expo-haptics expo-blur expo-secure-store
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="app.json">
{
  "expo": {
    "name": "DocTasks",
    "slug": "doc-tasks",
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

<sagawalkArtifact type="folder" filePath="assets"/>

<sagawalkArtifact type="folder" filePath="convex"/>

<sagawalkArtifact type="folder" filePath="app/components"/>

<sagawalkArtifact type="folder" filePath="app/navigation"/>

<sagawalkArtifact type="folder" filePath="app/screens"/>

<sagawalkArtifact type="folder" filePath="app/types"/>

<sagawalkArtifact type="folder" filePath="app/utils"/>

<sagawalkArtifact type="shell" filePath="create-logo">
mkdir -p assets
python3 - <<'PY'
import struct, zlib
w = h = 512
def chunk(t, d):
    return struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d) & 0xffffffff)
raw = b''
for y in range(h):
    for x in range(w):
        in_cross = (210 <= x < 302 and 120 <= y < 392) or (120 <= x < 392 and 210 <= y < 302)
        in_round = 120 <= x < 392 and 120 <= y < 392
        if in_cross:
            r, g, b = 20, 184, 166
        elif in_round:
            r, g, b = 255, 255, 255
        else:
            r, g, b = 14, 165, 233
        raw += b'\x00' + bytes([r, g, b])
png = b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', w, h, 8, 6, 0, 0, 0)) + chunk(b'IDAT', zlib.compress(raw, 9)) + chunk(b'IEND', b'')
open('assets/logo.png', 'wb').write(png)
PY
</sagawalkArtifact>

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
    authId: v.string(),
    fullName: v.string(),
    email: v.string(),
    specialty: v.string(),
    clinicName: v.optional(v.string()),
    avatarUrl: v.optional(v.string()),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_authId", ["authId"])
    .index("by_email", ["email"]),

  patients: defineTable({
    userId: v.id("users"),
    doctorId: v.id("profiles"),
    firstName: v.string(),
    lastName: v.string(),
    dateOfBirth: v.optional(v.string()),
    medicalRecordNumber: v.optional(v.string()),
    diagnosisSummary: v.optional(v.string()),
    notes: v.optional(v.string()),
    status: v.string(),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_doctorId", ["doctorId"])
    .index("by_doctorId_status", ["doctorId", "status"]),

  tasks: defineTable({
    userId: v.id("users"),
    doctorId: v.id("profiles"),
    patientId: v.optional(v.id("patients")),
    title: v.string(),
    description: v.optional(v.string()),
    priority: v.string(),
    status: v.string(),
    dueDate: v.number(),
    dueTime: v.optional(v.string()),
    completed: v.boolean(),
    completedAt: v.optional(v.number()),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_doctorId", ["doctorId"])
    .index("by_doctorId_status", ["doctorId", "status"])
    .index("by_doctorId_dueDate", ["doctorId", "dueDate"])
    .index("by_patientId", ["patientId"]),

  appointments: defineTable({
    userId: v.id("users"),
    doctorId: v.id("profiles"),
    patientId: v.optional(v.id("patients")),
    title: v.string(),
    appointmentType: v.optional(v.string()),
    location: v.optional(v.string()),
    startTime: v.number(),
    endTime: v.number(),
    notes: v.optional(v.string()),
    status: v.string(),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_doctorId", ["doctorId"])
    .index("by_doctorId_startTime", ["doctorId", "startTime"])
    .index("by_patientId", ["patientId"]),

  taskChecklist: defineTable({
    userId: v.id("users"),
    doctorId: v.id("profiles"),
    taskId: v.id("tasks"),
    label: v.string(),
    completed: v.boolean(),
    order: v.number(),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_taskId", ["taskId"])
    .index("by_taskId_order", ["taskId", "order"]),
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
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const { auth, signIn, signOut, store } = convexAuth({
  providers: [
    Password({
      validatePasswordRequirements: (password: string) => {
        if (password.length < MIN_PASSWORD_LENGTH) {
          throw new ConvexError(`Password must be at least ${MIN_PASSWORD_LENGTH} characters.`);
        }
        if (password.length > MAX_PASSWORD_LENGTH) {
          throw new ConvexError("Password is too long.");
        }
      },
      profile(params) {
        const email = String(params.email ?? "");
        const normalizedEmail = email.trim().toLowerCase();

        if (!EMAIL_REGEX.test(normalizedEmail)) {
          throw new ConvexError("Please enter a valid email address.");
        }

        return {
          email: normalizedEmail,
          name: params.name ? String(params.name).trim() : undefined,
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
import { Id } from "./_generated/dataModel";

const MS_PER_DAY = 24 * 60 * 60 * 1000;

export async function runSeedHelper(
  ctx: MutationCtx,
  userId: Id<"users">,
  doctorId: Id<"profiles">,
) {
  const now = Date.now();

  const patientId = await ctx.db.insert("patients", {
    userId,
    doctorId,
    firstName: "Sample",
    lastName: "Patient",
    dateOfBirth: "1978-04-12",
    medicalRecordNumber: "MRN-1001",
    diagnosisSummary: "Stable hypertension and seasonal allergy follow-up.",
    notes: "Seed record for first-time clinical workspace setup.",
    status: "active",
    createdAt: now,
    updatedAt: now,
  });

  const taskId = await ctx.db.insert("tasks", {
    userId,
    doctorId,
    patientId,
    title: "Review morning lab panel",
    description: "Check critical values, flag abnormalities, and document follow-up instructions.",
    priority: "high",
    status: "pending",
    dueDate: now + MS_PER_DAY,
    dueTime: "09:30",
    completed: false,
    createdAt: now,
    updatedAt: now,
  });

  await ctx.db.insert("taskChecklist", {
    userId,
    doctorId,
    taskId,
    label: "Check critical values",
    completed: false,
    order: 1,
    createdAt: now,
    updatedAt: now,
  });

  await ctx.db.insert("taskChecklist", {
    userId,
    doctorId,
    taskId,
    label: "Document patient-facing plan",
    completed: false,
    order: 2,
    createdAt: now,
    updatedAt: now,
  });

  await ctx.db.insert("appointments", {
    userId,
    doctorId,
    patientId,
    title: "Follow-up visit",
    appointmentType: "Follow-up",
    location: "Clinic Room 3",
    startTime: now + MS_PER_DAY * 2 + 9 * 60 * 60 * 1000,
    endTime: now + MS_PER_DAY * 2 + 10 * 60 * 60 * 1000,
    notes: "Review symptoms, medication tolerance, and next steps.",
    status: "scheduled",
    createdAt: now,
    updatedAt: now,
  });
}
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="convex/users.ts">
import { mutation, query } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";
import { v } from "convex/values";
import { ConvexError } from "convex/values";
import { runSeedHelper } from "./seedData";

const MAX_DISPLAY_NAME_LENGTH = 60;
const MAX_BIO_LENGTH = 300;
const MAX_AVATAR_URL_LENGTH = 500;
const MAX_CLINIC_NAME_LENGTH = 80;
const MAX_SPECIALTY_LENGTH = 80;

export const storeUser = mutation({
  args: {
    specialty: v.optional(v.string()),
    clinicName: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;

    const user = await ctx.db.get(userId);
    if (!user) return null;

    const existingProfile = await ctx.db
      .query("profiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    if (!existingProfile) {
      await ctx.db.insert("profiles", {
        userId,
        authId: String(userId),
        fullName: (user.name ?? "Doctor").slice(0, MAX_DISPLAY_NAME_LENGTH),
        email: user.email ?? "",
        specialty: (args.specialty?.trim() || "General Practice").slice(0, MAX_SPECIALTY_LENGTH),
        clinicName: args.clinicName?.trim().slice(0, MAX_CLINIC_NAME_LENGTH),
        createdAt: Date.now(),
        updatedAt: Date.now(),
      });
    } else {
      const patch: Record<string, unknown> = { updatedAt: Date.now() };
      if (!existingProfile.authId) patch.authId = String(userId);
      if (args.specialty !== undefined) {
        patch.specialty = args.specialty.trim().slice(0, MAX_SPECIALTY_LENGTH) || existingProfile.specialty;
      }
      if (args.clinicName !== undefined) {
        patch.clinicName = args.clinicName.trim().slice(0, MAX_CLINIC_NAME_LENGTH) || undefined;
      }
      await ctx.db.patch(existingProfile._id, patch);
    }

    const profileDoc = await ctx.db
      .query("profiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    if (!profileDoc) return userId;

    const existingTask = await ctx.db
      .query("tasks")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .first();

    if (existingTask === null) {
      await runSeedHelper(ctx, userId, profileDoc._id);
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

export const updateProfile = mutation({
  args: {
    displayName: v.string(),
    specialty: v.string(),
    clinicName: v.optional(v.string()),
    avatarUrl: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new ConvexError("Not authenticated");

    const displayName = args.displayName.trim();
    const specialty = args.specialty.trim();

    if (!displayName) throw new ConvexError("Display name cannot be empty.");
    if (!specialty) throw new ConvexError("Specialty cannot be empty.");
    if (displayName.length > MAX_DISPLAY_NAME_LENGTH) {
      throw new ConvexError(`Display name must be ${MAX_DISPLAY_NAME_LENGTH} characters or fewer.`);
    }
    if (specialty.length > MAX_SPECIALTY_LENGTH) {
      throw new ConvexError(`Specialty must be ${MAX_SPECIALTY_LENGTH} characters or fewer.`);
    }
    if (args.clinicName !== undefined && args.clinicName.length > MAX_CLINIC_NAME_LENGTH) {
      throw new ConvexError(`Clinic name must be ${MAX_CLINIC_NAME_LENGTH} characters or fewer.`);
    }
    if (args.avatarUrl !== undefined && args.avatarUrl.length > MAX_AVATAR_URL_LENGTH) {
      throw new ConvexError("Avatar URL is too long.");
    }
    if (args.bio !== undefined && args.bio.length > MAX_BIO_LENGTH) {
      throw new ConvexError(`Bio must be ${MAX_BIO_LENGTH} characters or fewer.`);
    }

    const profile = await ctx.db
      .query("profiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    if (!profile) throw new ConvexError("Profile not found.");

    const patch: Record<string, unknown> = {
      fullName: displayName,
      specialty,
      updatedAt: Date.now(),
    };

    if (args.clinicName !== undefined) {
      patch.clinicName = args.clinicName.trim() || undefined;
    }
    if (args.avatarUrl !== undefined) {
      patch.avatarUrl = args.avatarUrl;
    }

    await ctx.db.patch(profile._id, patch);
    return profile._id;
  },
});
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="convex/profiles.ts">
import { mutation, query } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";
import { v } from "convex/values";
import { ConvexError } from "convex/values";

const MAX_DISPLAY_NAME_LENGTH = 60;
const MAX_SPECIALTY_LENGTH = 80;
const MAX_CLINIC_NAME_LENGTH = 80;
const MAX_AVATAR_URL_LENGTH = 500;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function getProfileByUserId(ctx: any, userId: any) {
  return await ctx.db
    .query("profiles")
    .withIndex("by_user", (q: any) => q.eq("userId", userId))
    .unique();
}

export const byAuthId = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;

    return await getProfileByUserId(ctx, userId);
  },
});

export const createProfile = mutation({
  args: {
    fullName: v.string(),
    email: v.string(),
    specialty: v.string(),
    clinicName: v.optional(v.string()),
    avatarUrl: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new ConvexError("Not authenticated");

    const fullName = args.fullName.trim();
    const email = args.email.trim().toLowerCase();
    const specialty = args.specialty.trim();

    if (!fullName) throw new ConvexError("Full name cannot be empty.");
    if (!email || !EMAIL_REGEX.test(email)) throw new ConvexError("Please enter a valid email address.");
    if (!specialty) throw new ConvexError("Specialty cannot be empty.");
    if (fullName.length > MAX_DISPLAY_NAME_LENGTH) {
      throw new ConvexError(`Full name must be ${MAX_DISPLAY_NAME_LENGTH} characters or fewer.`);
    }
    if (specialty.length > MAX_SPECIALTY_LENGTH) {
      throw new ConvexError(`Specialty must be ${MAX_SPECIALTY_LENGTH} characters or fewer.`);
    }
    if (args.clinicName !== undefined && args.clinicName.length > MAX_CLINIC_NAME_LENGTH) {
      throw new ConvexError(`Clinic name must be ${MAX_CLINIC_NAME_LENGTH} characters or fewer.`);
    }
    if (args.avatarUrl !== undefined && args.avatarUrl.length > MAX_AVATAR_URL_LENGTH) {
      throw new ConvexError("Avatar URL is too long.");
    }

    const existingProfile = await getProfileByUserId(ctx, userId);
    if (existingProfile) {
      const patch: Record<string, unknown> = {
        fullName,
        email,
        specialty,
        updatedAt: Date.now(),
      };
      if (args.clinicName !== undefined) patch.clinicName = args.clinicName.trim() || undefined;
      if (args.avatarUrl !== undefined) patch.avatarUrl = args.avatarUrl;
      await ctx.db.patch(existingProfile._id, patch);
      return existingProfile._id;
    }

    return await ctx.db.insert("profiles", {
      userId,
      authId: String(userId),
      fullName,
      email,
      specialty,
      clinicName: args.clinicName?.trim() || undefined,
      avatarUrl: args.avatarUrl,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });
  },
});

export const updateProfile = mutation({
  args: {
    displayName: v.string(),
    specialty: v.string(),
    clinicName: v.optional(v.string()),
    avatarUrl: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new ConvexError("Not authenticated");

    const displayName = args.displayName.trim();
    const specialty = args.specialty.trim();

    if (!displayName) throw new ConvexError("Full name cannot be empty.");
    if (!specialty) throw new ConvexError("Specialty cannot be empty.");
    if (displayName.length > MAX_DISPLAY_NAME_LENGTH) {
      throw new ConvexError(`Full name must be ${MAX_DISPLAY_NAME_LENGTH} characters or fewer.`);
    }
    if (specialty.length > MAX_SPECIALTY_LENGTH) {
      throw new ConvexError(`Specialty must be ${MAX_SPECIALTY_LENGTH} characters or fewer.`);
    }
    if (args.clinicName !== undefined && args.clinicName.length > MAX_CLINIC_NAME_LENGTH) {
      throw new ConvexError(`Clinic name must be ${MAX_CLINIC_NAME_LENGTH} characters or fewer.`);
    }
    if (args.avatarUrl !== undefined && args.avatarUrl.length > MAX_AVATAR_URL_LENGTH) {
      throw new ConvexError("Avatar URL is too long.");
    }

    const profile = await getProfileByUserId(ctx, userId);
    if (!profile) throw new ConvexError("Profile not found.");

    const patch: Record<string, unknown> = {
      fullName: displayName,
      specialty,
      updatedAt: Date.now(),
    };

    if (args.clinicName !== undefined) {
      patch.clinicName = args.clinicName.trim() || undefined;
    }
    if (args.avatarUrl !== undefined) {
      patch.avatarUrl = args.avatarUrl;
    }

    await ctx.db.patch(profile._id, patch);
    return profile._id;
  },
});
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="convex/patients.ts">
import { mutation, query } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";
import { v } from "convex/values";
import { ConvexError } from "convex/values";

const MAX_FIRST_NAME_LENGTH = 60;
const MAX_LAST_NAME_LENGTH = 60;
const MAX_MRN_LENGTH = 60;
const MAX_SUMMARY_LENGTH = 1000;
const MAX_NOTES_LENGTH = 1500;
const MAX_PATIENTS_PER_DOCTOR = 500;
const VALID_STATUSES = new Set(["active", "follow-up", "discharged", "archived"]);

async function getDoctorProfile(ctx: any, userId: any) {
  const profile = await ctx.db
    .query("profiles")
    .withIndex("by_user", (q: any) => q.eq("userId", userId))
    .unique();

  if (!profile) throw new ConvexError("Profile not found.");
  return profile;
}

function validateStatus(status: string) {
  if (!VALID_STATUSES.has(status)) {
    throw new ConvexError("Please choose a valid patient status.");
  }
}

export const listByDoctor = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;

    const doctor = await getDoctorProfile(ctx, userId);
    const patients = await ctx.db
      .query("patients")
      .withIndex("by_user", (q: any) => q.eq("userId", userId))
      .order("desc")
      .take(200);

    return patients.filter((patient) => patient.doctorId === doctor._id);
  },
});

export const listByDoctorStatus = query({
  args: {
    status: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;

    const doctor = await getDoctorProfile(ctx, userId);
    const status = args.status?.trim();
    if (status && !VALID_STATUSES.has(status)) throw new ConvexError("Please choose a valid patient status.");

    const patients = await ctx.db
      .query("patients")
      .withIndex("by_user", (q: any) => q.eq("userId", userId))
      .order("desc")
      .take(200);

    return patients.filter(
      (patient) => patient.doctorId === doctor._id && (!status || patient.status === status),
    );
  },
});

export const insert = mutation({
  args: {
    firstName: v.string(),
    lastName: v.string(),
    dateOfBirth: v.optional(v.string()),
    medicalRecordNumber: v.optional(v.string()),
    diagnosisSummary: v.optional(v.string()),
    notes: v.optional(v.string()),
    status: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new ConvexError("Not authenticated");

    const firstName = args.firstName.trim();
    const lastName = args.lastName.trim();
    const status = args.status.trim();

    if (!firstName) throw new ConvexError("First name cannot be empty.");
    if (!lastName) throw new ConvexError("Last name cannot be empty.");
    if (firstName.length > MAX_FIRST_NAME_LENGTH) {
      throw new ConvexError(`First name must be ${MAX_FIRST_NAME_LENGTH} characters or fewer.`);
    }
    if (lastName.length > MAX_LAST_NAME_LENGTH) {
      throw new ConvexError(`Last name must be ${MAX_LAST_NAME_LENGTH} characters or fewer.`);
    }
    if (args.dateOfBirth !== undefined && args.dateOfBirth.length > 20) {
      throw new ConvexError("Date of birth is too long.");
    }
    if (args.medicalRecordNumber !== undefined && args.medicalRecordNumber.length > MAX_MRN_LENGTH) {
      throw new ConvexError(`Medical record number must be ${MAX_MRN_LENGTH} characters or fewer.`);
    }
    if (args.diagnosisSummary !== undefined && args.diagnosisSummary.length > MAX_SUMMARY_LENGTH) {
      throw new ConvexError(`Diagnosis summary must be ${MAX_SUMMARY_LENGTH} characters or fewer.`);
    }
    if (args.notes !== undefined && args.notes.length > MAX_NOTES_LENGTH) {
      throw new ConvexError(`Notes must be ${MAX_NOTES_LENGTH} characters or fewer.`);
    }

    validateStatus(status);

    const doctor = await getDoctorProfile(ctx, userId);
    const existingCount = await ctx.db
      .query("patients")
      .withIndex("by_user", (q: any) => q.eq("userId", userId))
      .collect();

    if (existingCount.length >= MAX_PATIENTS_PER_DOCTOR) {
      throw new ConvexError(`You have reached the maximum of ${MAX_PATIENTS_PER_DOCTOR} patients.`);
    }

    const now = Date.now();
    return await ctx.db.insert("patients", {
      userId,
      doctorId: doctor._id,
      firstName,
      lastName,
      dateOfBirth: args.dateOfBirth?.trim() || undefined,
      medicalRecordNumber: args.medicalRecordNumber?.trim() || undefined,
      diagnosisSummary: args.diagnosisSummary?.trim() || undefined,
      notes: args.notes?.trim() || undefined,
      status,
      createdAt: now,
      updatedAt: now,
    });
  },
});

export const update = mutation({
  args: {
    id: v.id("patients"),
    firstName: v.optional(v.string()),
    lastName: v.optional(v.string()),
    dateOfBirth: v.optional(v.string()),
    medicalRecordNumber: v.optional(v.string()),
    diagnosisSummary: v.optional(v.string()),
    notes: v.optional(v.string()),
    status: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new ConvexError("Not authenticated");

    const patient = await ctx.db.get(args.id);
    if (!patient || patient.userId !== userId) throw new ConvexError("Not found");

    const patch: Record<string, unknown> = { updatedAt: Date.now() };

    if (args.firstName !== undefined) {
      const firstName = args.firstName.trim();
      if (!firstName) throw new ConvexError("First name cannot be empty.");
      if (firstName.length > MAX_FIRST_NAME_LENGTH) {
        throw new ConvexError(`First name must be ${MAX_FIRST_NAME_LENGTH} characters or fewer.`);
      }
      patch.firstName = firstName;
    }

    if (args.lastName !== undefined) {
      const lastName = args.lastName.trim();
      if (!lastName) throw new ConvexError("Last name cannot be empty.");
      if (lastName.length > MAX_LAST_NAME_LENGTH) {
        throw new ConvexError(`Last name must be ${MAX_LAST_NAME_LENGTH} characters or fewer.`);
      }
      patch.lastName = lastName;
    }

    if (args.dateOfBirth !== undefined) {
      if (args.dateOfBirth.length > 20) throw new ConvexError("Date of birth is too long.");
      patch.dateOfBirth = args.dateOfBirth.trim() || undefined;
    }

    if (args.medicalRecordNumber !== undefined) {
      if (args.medicalRecordNumber.length > MAX_MRN_LENGTH) {
        throw new ConvexError(`Medical record number must be ${MAX_MRN_LENGTH} characters or fewer.`);
      }
      patch.medicalRecordNumber = args.medicalRecordNumber.trim() || undefined;
    }

    if (args.diagnosisSummary !== undefined) {
      if (args.diagnosisSummary.length > MAX_SUMMARY_LENGTH) {
        throw new ConvexError(`Diagnosis summary must be ${MAX_SUMMARY_LENGTH} characters or fewer.`);
      }
      patch.diagnosisSummary = args.diagnosisSummary.trim() || undefined;
    }

    if (args.notes !== undefined) {
      if (args.notes.length > MAX_NOTES_LENGTH) {
        throw new ConvexError(`Notes must be ${MAX_NOTES_LENGTH} characters or fewer.`);
      }
      patch.notes = args.notes.trim() || undefined;
    }

    if (args.status !== undefined) {
      const status = args.status.trim();
      validateStatus(status);
      patch.status = status;
    }

    await ctx.db.patch(args.id, patch);
    return args.id;
  },
});

export const deletePatient = mutation({
  args: {
    id: v.id("patients"),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new ConvexError("Not authenticated");

    const patient = await ctx.db.get(args.id);
    if (!patient || patient.userId !== userId) throw new ConvexError("Not found");

    await ctx.db.delete(args.id);
    return args.id;
  },
});
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="convex/tasks.ts">
import { mutation, query } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";
import { v } from "convex/values";
import { ConvexError } from "convex/values";

const MAX_TITLE_LENGTH = 140;
const MAX_DESCRIPTION_LENGTH = 1200;
const MAX_DUE_TIME_LENGTH = 10;
const MAX_TASKS_PER_DOCTOR = 1000;
const VALID_PRIORITIES = new Set(["high", "medium", "low"]);
const VALID_STATUSES = new Set(["pending", "in-progress", "completed"]);

async function getDoctorProfile(ctx: any, userId: any) {
  const profile = await ctx.db
    .query("profiles")
    .withIndex("by_user", (q: any) => q.eq("userId", userId))
    .unique();

  if (!profile) throw new ConvexError("Profile not found.");
  return profile;
}

async function assertPatientLink(
  ctx: any,
  userId: any,
  doctorId: any,
  patientId: any,
) {
  if (!patientId) return;

  const patient = await ctx.db.get(patientId);
  if (!patient || patient.userId !== userId || patient.doctorId !== doctorId) {
    throw new ConvexError("Patient not found.");
  }
}

function validatePriority(priority: string) {
  if (!VALID_PRIORITIES.has(priority)) {
    throw new ConvexError("Please choose a valid priority.");
  }
}

function validateStatus(status: string) {
  if (!VALID_STATUSES.has(status)) {
    throw new ConvexError("Please choose a valid task status.");
  }
}

function validateDueTime(dueTime?: string) {
  if (dueTime !== undefined && dueTime.length > MAX_DUE_TIME_LENGTH) {
    throw new ConvexError("Due time is too long.");
  }
  if (dueTime && !/^\d{1,2}:\d{2}$/.test(dueTime)) {
    throw new ConvexError("Due time must use HH:MM format.");
  }
}

export const listByDoctor = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;

    const doctor = await getDoctorProfile(ctx, userId);
    const tasks = await ctx.db
      .query("tasks")
      .withIndex("by_user", (q: any) => q.eq("userId", userId))
      .order("desc")
      .take(200);

    return tasks.filter((task) => task.doctorId === doctor._id);
  },
});

export const listByDoctorStatus = query({
  args: {
    status: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;

    const doctor = await getDoctorProfile(ctx, userId);
    const status = args.status?.trim();
    if (status) validateStatus(status);

    const tasks = await ctx.db
      .query("tasks")
      .withIndex("by_user", (q: any) => q.eq("userId", userId))
      .order("desc")
      .take(200);

    return tasks.filter((task) => task.doctorId === doctor._id && (!status || task.status === status));
  },
});

export const listByDoctorDueDate = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;

    const doctor = await getDoctorProfile(ctx, userId);
    const tasks = await ctx.db
      .query("tasks")
      .withIndex("by_user", (q: any) => q.eq("userId", userId))
      .take(200);

    return tasks
      .filter((task) => task.doctorId === doctor._id)
      .sort((a, b) => a.dueDate - b.dueDate)
      .slice(0, 100);
  },
});

export const listByPatient = query({
  args: {
    patientId: v.id("patients"),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;

    const patient = await ctx.db.get(args.patientId);
    if (!patient || patient.userId !== userId) return null;

    const tasks = await ctx.db
      .query("tasks")
      .withIndex("by_user", (q: any) => q.eq("userId", userId))
      .order("desc")
      .take(200);

    return tasks.filter((task) => task.patientId === args.patientId);
  },
});

export const insert = mutation({
  args: {
    title: v.string(),
    patientId: v.optional(v.id("patients")),
    priority: v.string(),
    dueDate: v.number(),
    dueTime: v.optional(v.string()),
    description: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new ConvexError("Not authenticated");

    const title = args.title.trim();
    const priority = args.priority.trim();

    if (!title) throw new ConvexError("Task title cannot be empty.");
    if (title.length > MAX_TITLE_LENGTH) {
      throw new ConvexError(`Task title must be ${MAX_TITLE_LENGTH} characters or fewer.`);
    }
    if (args.description !== undefined && args.description.length > MAX_DESCRIPTION_LENGTH) {
      throw new ConvexError(`Description must be ${MAX_DESCRIPTION_LENGTH} characters or fewer.`);
    }
    if (args.dueDate <= 0) throw new ConvexError("Please choose a valid due date.");

    validatePriority(priority);
    validateDueTime(args.dueTime);

    const doctor = await getDoctorProfile(ctx, userId);
    await assertPatientLink(ctx, userId, doctor._id, args.patientId);

    const existingCount = await ctx.db
      .query("tasks")
      .withIndex("by_user", (q: any) => q.eq("userId", userId))
      .collect();

    if (existingCount.length >= MAX_TASKS_PER_DOCTOR) {
      throw new ConvexError(`You have reached the maximum of ${MAX_TASKS_PER_DOCTOR} tasks.`);
    }

    const now = Date.now();
    return await ctx.db.insert("tasks", {
      userId,
      doctorId: doctor._id,
      patientId: args.patientId,
      title,
      description: args.description?.trim() || undefined,
      priority,
      status: "pending",
      dueDate: args.dueDate,
      dueTime: args.dueTime?.trim() || undefined,
      completed: false,
      createdAt: now,
      updatedAt: now,
    });
  },
});

export const update = mutation({
  args: {
    id: v.id("tasks"),
    title: v.optional(v.string()),
    patientId: v.optional(v.id("patients")),
    priority: v.optional(v.string()),
    dueDate: v.optional(v.number()),
    dueTime: v.optional(v.string()),
    description: v.optional(v.string()),
    status: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new ConvexError("Not authenticated");

    const task = await ctx.db.get(args.id);
    if (!task || task.userId !== userId) throw new ConvexError("Not found");

    const doctor = await getDoctorProfile(ctx, userId);
    await assertPatientLink(ctx, userId, doctor._id, args.patientId);

    const patch: Record<string, unknown> = { updatedAt: Date.now() };

    if (args.title !== undefined) {
      const title = args.title.trim();
      if (!title) throw new ConvexError("Task title cannot be empty.");
      if (title.length > MAX_TITLE_LENGTH) {
        throw new ConvexError(`Task title must be ${MAX_TITLE_LENGTH} characters or fewer.`);
      }
      patch.title = title;
    }

    if (args.patientId !== undefined) {
      patch.patientId = args.patientId;
    }

    if (args.priority !== undefined) {
      const priority = args.priority.trim();
      validatePriority(priority);
      patch.priority = priority;
    }

    if (args.dueDate !== undefined) {
      if (args.dueDate <= 0) throw new ConvexError("Please choose a valid due date.");
      patch.dueDate = args.dueDate;
    }

    if (args.dueTime !== undefined) {
      validateDueTime(args.dueTime);
      patch.dueTime = args.dueTime.trim() || undefined;
    }

    if (args.description !== undefined) {
      if (args.description.length > MAX_DESCRIPTION_LENGTH) {
        throw new ConvexError(`Description must be ${MAX_DESCRIPTION_LENGTH} characters or fewer.`);
      }
      patch.description = args.description.trim() || undefined;
    }

    if (args.status !== undefined) {
      const status = args.status.trim();
      validateStatus(status);
      patch.status = status;
      if (status === "completed") {
        patch.completed = true;
        patch.completedAt = Date.now();
      } else {
        patch.completed = false;
      }
    }

    await ctx.db.patch(args.id, patch);
    return args.id;
  },
});

export const completeTask = mutation({
  args: {
    id: v.id("tasks"),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new ConvexError("Not authenticated");

    const task = await ctx.db.get(args.id);
    if (!task || task.userId !== userId) throw new ConvexError("Not found");

    await ctx.db.patch(args.id, {
      completed: true,
      completedAt: Date.now(),
      status: "completed",
      updatedAt: Date.now(),
    });

    return args.id;
  },
});

export const deleteTask = mutation({
  args: {
    id: v.id("tasks"),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new ConvexError("Not authenticated");

    const task = await ctx.db.get(args.id);
    if (!task || task.userId !== userId) throw new ConvexError("Not found");

    await ctx.db.delete(args.id);
    return args.id;
  },
});
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="convex/appointments.ts">
import { mutation, query } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";
import { v } from "convex/values";
import { ConvexError } from "convex/values";

const MAX_TITLE_LENGTH = 140;
const MAX_TYPE_LENGTH = 80;
const MAX_LOCATION_LENGTH = 120;
const MAX_NOTES_LENGTH = 1200;
const MAX_APPOINTMENTS_PER_DOCTOR = 1000;
const VALID_STATUSES = new Set(["scheduled", "checked-in", "completed", "canceled"]);

async function getDoctorProfile(ctx: any, userId: any) {
  const profile = await ctx.db
    .query("profiles")
    .withIndex("by_user", (q: any) => q.eq("userId", userId))
    .unique();

  if (!profile) throw new ConvexError("Profile not found.");
  return profile;
}

async function assertPatientLink(
  ctx: any,
  userId: any,
  doctorId: any,
  patientId: any,
) {
  if (!patientId) return;

  const patient = await ctx.db.get(patientId);
  if (!patient || patient.userId !== userId || patient.doctorId !== doctorId) {
    throw new ConvexError("Patient not found.");
  }
}

function validateStatus(status: string) {
  if (!VALID_STATUSES.has(status)) {
    throw new ConvexError("Please choose a valid appointment status.");
  }
}

function validateTimeRange(startTime: number, endTime: number) {
  if (startTime <= 0 || endTime <= 0 || endTime <= startTime) {
    throw new ConvexError("Appointment end time must be after start time.");
  }
}

export const listByDoctor = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;

    const doctor = await getDoctorProfile(ctx, userId);
    const appointments = await ctx.db
      .query("appointments")
      .withIndex("by_user", (q: any) => q.eq("userId", userId))
      .order("desc")
      .take(200);

    return appointments.filter((appointment) => appointment.doctorId === doctor._id);
  },
});

export const listByDoctorStartTime = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;

    const doctor = await getDoctorProfile(ctx, userId);
    const appointments = await ctx.db
      .query("appointments")
      .withIndex("by_user", (q: any) => q.eq("userId", userId))
      .take(200);

    return appointments
      .filter((appointment) => appointment.doctorId === doctor._id)
      .sort((a, b) => a.startTime - b.startTime)
      .slice(0, 100);
  },
});

export const listByPatient = query({
  args: {
    patientId: v.id("patients"),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;

    const patient = await ctx.db.get(args.patientId);
    if (!patient || patient.userId !== userId) return null;

    const appointments = await ctx.db
      .query("appointments")
      .withIndex("by_user", (q: any) => q.eq("userId", userId))
      .take(200);

    return appointments.filter((appointment) => appointment.patientId === args.patientId);
  },
});

export const insert = mutation({
  args: {
    patientId: v.optional(v.id("patients")),
    title: v.string(),
    appointmentType: v.optional(v.string()),
    location: v.optional(v.string()),
    startTime: v.number(),
    endTime: v.number(),
    notes: v.optional(v.string()),
    status: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new ConvexError("Not authenticated");

    const title = args.title.trim();
    const status = args.status.trim();

    if (!title) throw new ConvexError("Appointment title cannot be empty.");
    if (title.length > MAX_TITLE_LENGTH) {
      throw new ConvexError(`Appointment title must be ${MAX_TITLE_LENGTH} characters or fewer.`);
    }
    if (args.appointmentType !== undefined && args.appointmentType.length > MAX_TYPE_LENGTH) {
      throw new ConvexError(`Appointment type must be ${MAX_TYPE_LENGTH} characters or fewer.`);
    }
    if (args.location !== undefined && args.location.length > MAX_LOCATION_LENGTH) {
      throw new ConvexError(`Location must be ${MAX_LOCATION_LENGTH} characters or fewer.`);
    }
    if (args.notes !== undefined && args.notes.length > MAX_NOTES_LENGTH) {
      throw new ConvexError(`Notes must be ${MAX_NOTES_LENGTH} characters or fewer.`);
    }

    validateStatus(status);
    validateTimeRange(args.startTime, args.endTime);

    const doctor = await getDoctorProfile(ctx, userId);
    await assertPatientLink(ctx, userId, doctor._id, args.patientId);

    const existingCount = await ctx.db
      .query("appointments")
      .withIndex("by_user", (q: any) => q.eq("userId", userId))
      .collect();

    if (existingCount.length >= MAX_APPOINTMENTS_PER_DOCTOR) {
      throw new ConvexError(`You have reached the maximum of ${MAX_APPOINTMENTS_PER_DOCTOR} appointments.`);
    }

    const now = Date.now();
    return await ctx.db.insert("appointments", {
      userId,
      doctorId: doctor._id,
      patientId: args.patientId,
      title,
      appointmentType: args.appointmentType?.trim() || undefined,
      location: args.location?.trim() || undefined,
      startTime: args.startTime,
      endTime: args.endTime,
      notes: args.notes?.trim() || undefined,
      status,
      createdAt: now,
      updatedAt: now,
    });
  },
});

export const update = mutation({
  args: {
    id: v.id("appointments"),
    patientId: v.optional(v.id("patients")),
    title: v.optional(v.string()),
    appointmentType: v.optional(v.string()),
    location: v.optional(v.string()),
    startTime: v.optional(v.number()),
    endTime: v.optional(v.number()),
    notes: v.optional(v.string()),
    status: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new ConvexError("Not authenticated");

    const appointment = await ctx.db.get(args.id);
    if (!appointment || appointment.userId !== userId) throw new ConvexError("Not found");

    const doctor = await getDoctorProfile(ctx, userId);
    await assertPatientLink(ctx, userId, doctor._id, args.patientId);

    const patch: Record<string, unknown> = { updatedAt: Date.now() };

    if (args.patientId !== undefined) {
      patch.patientId = args.patientId;
    }

    if (args.title !== undefined) {
      const title = args.title.trim();
      if (!title) throw new ConvexError("Appointment title cannot be empty.");
      if (title.length > MAX_TITLE_LENGTH) {
        throw new ConvexError(`Appointment title must be ${MAX_TITLE_LENGTH} characters or fewer.`);
      }
      patch.title = title;
    }

    if (args.appointmentType !== undefined) {
      if (args.appointmentType.length > MAX_TYPE_LENGTH) {
        throw new ConvexError(`Appointment type must be ${MAX_TYPE_LENGTH} characters or fewer.`);
      }
      patch.appointmentType = args.appointmentType.trim() || undefined;
    }

    if (args.location !== undefined) {
      if (args.location.length > MAX_LOCATION_LENGTH) {
        throw new ConvexError(`Location must be ${MAX_LOCATION_LENGTH} characters or fewer.`);
      }
      patch.location = args.location.trim() || undefined;
    }

    if (args.startTime !== undefined || args.endTime !== undefined) {
      const startTime = args.startTime ?? appointment.startTime;
      const endTime = args.endTime ?? appointment.endTime;
      validateTimeRange(startTime, endTime);
      patch.startTime = startTime;
      patch.endTime = endTime;
    }

    if (args.notes !== undefined) {
      if (args.notes.length > MAX_NOTES_LENGTH) {
        throw new ConvexError(`Notes must be ${MAX_NOTES_LENGTH} characters or fewer.`);
      }
      patch.notes = args.notes.trim() || undefined;
    }

    if (args.status !== undefined) {
      const status = args.status.trim();
      validateStatus(status);
      patch.status = status;
    }

    await ctx.db.patch(args.id, patch);
    return args.id;
  },
});

export const deleteAppointment = mutation({
  args: {
    id: v.id("appointments"),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new ConvexError("Not authenticated");

    const appointment = await ctx.db.get(args.id);
    if (!appointment || appointment.userId !== userId) throw new ConvexError("Not found");

    await ctx.db.delete(args.id);
    return args.id;
  },
});
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="convex/taskChecklist.ts">
import { mutation, query } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";
import { v } from "convex/values";
import { ConvexError } from "convex/values";

const MAX_LABEL_LENGTH = 180;
const MAX_ITEMS_PER_TASK = 40;

async function getTaskForUser(ctx: any, userId: any, taskId: any) {
  const task = await ctx.db.get(taskId);
  if (!task || task.userId !== userId) throw new ConvexError("Not found");
  return task;
}

export const listByTask = query({
  args: {
    taskId: v.id("tasks"),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;

    await getTaskForUser(ctx, userId, args.taskId);

    const items = await ctx.db
      .query("taskChecklist")
      .withIndex("by_user", (q: any) => q.eq("userId", userId))
      .take(100);

    return items
      .filter((item) => item.taskId === args.taskId)
      .sort((a, b) => a.order - b.order);
  },
});

export const insert = mutation({
  args: {
    taskId: v.id("tasks"),
    label: v.string(),
    order: v.number(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new ConvexError("Not authenticated");

    const task = await getTaskForUser(ctx, userId, args.taskId);
    const label = args.label.trim();

    if (!label) throw new ConvexError("Checklist item cannot be empty.");
    if (label.length > MAX_LABEL_LENGTH) {
      throw new ConvexError(`Checklist item must be ${MAX_LABEL_LENGTH} characters or fewer.`);
    }
    if (args.order < 0) throw new ConvexError("Checklist order must be zero or greater.");

    const existingCount = await ctx.db
      .query("taskChecklist")
      .withIndex("by_user", (q: any) => q.eq("userId", userId))
      .collect();

    const taskItemCount = existingCount.filter((item) => item.taskId === args.taskId).length;
    if (taskItemCount >= MAX_ITEMS_PER_TASK) {
      throw new ConvexError(`You have reached the maximum of ${MAX_ITEMS_PER_TASK} checklist items.`);
    }

    const now = Date.now();
    return await ctx.db.insert("taskChecklist", {
      userId,
      doctorId: task.doctorId,
      taskId: args.taskId,
      label,
      completed: false,
      order: args.order,
      createdAt: now,
      updatedAt: now,
    });
  },
});

export const update = mutation({
  args: {
    id: v.id("taskChecklist"),
    label: v.optional(v.string()),
    completed: v.optional(v.boolean()),
    order: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new ConvexError("Not authenticated");

    const item = await ctx.db.get(args.id);
    if (!item || item.userId !== userId) throw new ConvexError("Not found");

    const patch: Record<string, unknown> = { updatedAt: Date.now() };

    if (args.label !== undefined) {
      const label = args.label.trim();
      if (!label) throw new ConvexError("Checklist item cannot be empty.");
      if (label.length > MAX_LABEL_LENGTH) {
        throw new ConvexError(`Checklist item must be ${MAX_LABEL_LENGTH} characters or fewer.`);
      }
      patch.label = label;
    }

    if (args.completed !== undefined) {
      patch.completed = args.completed;
    }

    if (args.order !== undefined) {
      if (args.order < 0) throw new ConvexError("Checklist order must be zero or greater.");
      patch.order = args.order;
    }

    await ctx.db.patch(args.id, patch);
    return args.id;
  },
});

export const toggleItem = mutation({
  args: {
    id: v.id("taskChecklist"),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new ConvexError("Not authenticated");

    const item = await ctx.db.get(args.id);
    if (!item || item.userId !== userId) throw new ConvexError("Not found");

    await ctx.db.patch(args.id, {
      completed: !item.completed,
      updatedAt: Date.now(),
    });

    return args.id;
  },
});

export const deleteItem = mutation({
  args: {
    id: v.id("taskChecklist"),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new ConvexError("Not authenticated");

    const item = await ctx.db.get(args.id);
    if (!item || item.userId !== userId) throw new ConvexError("Not found");

    await ctx.db.delete(args.id);
    return args.id;
  },
});
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="app/types/Navigation.ts">
import { Id } from "../../convex/_generated/dataModel";

export type RootStackParamList = {
  HomeDashboardScreen: undefined;
  TasksScreen: undefined;
  PatientsScreen: undefined;
  ScheduleScreen: undefined;
  ProfileScreen: undefined;
  TaskDetailScreen: {
    taskId: Id<"tasks">;
  };
  PatientDetailScreen: {
    patientId: Id<"patients">;
  };
  AppointmentDetailScreen: {
    appointmentId: Id<"appointments">;
  };
  AddTaskModal: {
    taskId?: Id<"tasks">;
  };
  AddPatientModal: {
    patientId?: Id<"patients">;
  };
  AddAppointmentModal: {
    appointmentId?: Id<"appointments">;
  };
};

export type MainTabParamList = {
  HomeDashboardScreen: undefined;
  TasksScreen: undefined;
  PatientsScreen: undefined;
  ScheduleScreen: undefined;
  ProfileScreen: undefined;
};
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="app/utils/domain.ts">
export type Priority = "high" | "medium" | "low";
export type TaskStatus = "pending" | "in-progress" | "completed";
export type PatientStatus = "active" | "follow-up" | "discharged" | "archived";
export type AppointmentStatus = "scheduled" | "checked-in" | "completed" | "canceled";
export type PriorityTone = "high" | "medium" | "low" | "completed" | "scheduled" | "active" | "inactive" | "urgent";

export const specialtyOptions = [
  { label: "General Practice", value: "General Practice" },
  { label: "Family Medicine", value: "Family Medicine" },
  { label: "Internal Medicine", value: "Internal Medicine" },
  { label: "Pediatrics", value: "Pediatrics" },
  { label: "Emergency Medicine", value: "Emergency Medicine" },
  { label: "Surgery", value: "Surgery" },
  { label: "Cardiology", value: "Cardiology" },
  { label: "Psychiatry", value: "Psychiatry" },
  { label: "Other", value: "Other" },
];

export const priorityOptions = [
  { label: "High urgency", value: "high" },
  { label: "Medium priority", value: "medium" },
  { label: "Low priority", value: "low" },
];

export const taskStatusOptions = [
  { label: "Pending", value: "pending" },
  { label: "In progress", value: "in-progress" },
  { label: "Completed", value: "completed" },
];

export const patientStatusOptions = [
  { label: "Active", value: "active" },
  { label: "Follow-up", value: "follow-up" },
  { label: "Discharged", value: "discharged" },
  { label: "Archived", value: "archived" },
];

export const appointmentTypeOptions = [
  { label: "General", value: "General" },
  { label: "Follow-up", value: "Follow-up" },
  { label: "Procedure", value: "Procedure" },
  { label: "Telehealth", value: "Telehealth" },
  { label: "Administrative", value: "Administrative" },
];

export const appointmentStatusOptions = [
  { label: "Scheduled", value: "scheduled" },
  { label: "Checked in", value: "checked-in" },
  { label: "Completed", value: "completed" },
  { label: "Canceled", value: "canceled" },
];

export function getPriorityLabel(value?: string) {
  if (value === "high") return "High urgency";
  if (value === "medium") return "Medium priority";
  if (value === "low") return "Low priority";
  return "Priority";
}

export function getTaskStatusLabel(value?: string) {
  if (value === "completed") return "Completed";
  if (value === "in-progress") return "In progress";
  return "Pending";
}

export function getPatientStatusLabel(value?: string) {
  if (value === "follow-up") return "Follow-up";
  if (value === "discharged") return "Discharged";
  if (value === "archived") return "Archived";
  return "Active";
}

export function getAppointmentStatusLabel(value?: string) {
  if (value === "checked-in") return "Checked in";
  if (value === "completed") return "Completed";
  if (value === "canceled") return "Canceled";
  return "Scheduled";
}

export function priorityTone(value?: string): PriorityTone {
  if (value === "high") return "high";
  if (value === "medium") return "medium";
  return "low";
}

export function taskStatusTone(value?: string): PriorityTone {
  if (value === "completed") return "completed";
  if (value === "in-progress") return "medium";
  return "active";
}

export function patientStatusTone(value?: string): PriorityTone {
  if (value === "active") return "active";
  if (value === "follow-up") return "scheduled";
  if (value === "discharged") return "inactive";
  return "low";
}

export function appointmentStatusTone(value?: string): PriorityTone {
  if (value === "canceled") return "inactive";
  if (value === "completed") return "completed";
  if (value === "checked-in") return "urgent";
  return "scheduled";
}
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="app/utils/date.ts">
export const MS_PER_DAY = 24 * 60 * 60 * 1000;

export function startOfTodayMs() {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  return date.getTime();
}

export function startOfTomorrowMs() {
  return startOfTodayMs() + MS_PER_DAY;
}

export function dateToMs(value: string): number | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }

  return date.getTime();
}

export function msToInputDate(ms: number) {
  const date = new Date(ms - new Date(ms).getTimezoneOffset() * 60000);
  return date.toISOString().slice(0, 10);
}

export function formatDate(ms: number) {
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(ms));
}

export function formatShortDate(ms: number) {
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
  }).format(new Date(ms));
}

export function formatTime(ms: number) {
  return new Intl.DateTimeFormat(undefined, {
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(ms));
}

export function formatTimeRange(startTime: number, endTime: number) {
  const start = formatTime(startTime);
  const end = formatTime(endTime);

  if (msToInputDate(startTime) === msToInputDate(endTime)) {
    return `${start} – ${end}`;
  }

  return `${formatShortDate(startTime)} ${start} – ${formatShortDate(endTime)} ${end}`;
}

export function formatDateTime(dateMs: number, timeString?: string) {
  if (timeString) return `${formatDate(dateMs)} at ${timeString}`;
  return formatDate(dateMs);
}

export function isToday(ms: number) {
  const start = startOfTodayMs();
  return ms >= start && ms < start + MS_PER_DAY;
}

export function isThisWeek(ms: number) {
  const now = new Date();
  const day = now.getDay();
  const diff = now.getDate() - day;
  const start = new Date(now);
  start.setDate(diff);
  start.setHours(0, 0, 0, 0);

  return ms >= start.getTime() && ms < start.getTime() + 7 * MS_PER_DAY;
}

export function parseTimeToMinutes(value: string): number | null {
  const match = /^(\d{1,2}):(\d{2})$/.exec(value);
  if (!match) return null;

  const hours = Number(match[1]);
  const minutes = Number(match[2]);

  if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) return null;

  return hours * 60 + minutes;
}
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="app/utils/formatting.ts">
export function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

export function truncate(text: string, maxLength: number) {
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength - 1)}…`;
}
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="app/components/ThemeButton.tsx">
import React from "react";
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View, ViewStyle } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { theme } from "../theme/tokens";

type ThemeButtonVariant = "primary" | "secondary" | "ghost" | "destructive";

type ThemeButtonProps = {
  label: string;
  onPress?: () => void | Promise<void>;
  variant?: ThemeButtonVariant;
  loading?: boolean;
  disabled?: boolean;
  icon?: string;
  fullWidth?: boolean;
};

export default function ThemeButton({
  label,
  onPress,
  variant = "primary",
  loading = false,
  disabled = false,
  icon,
  fullWidth = false,
}: ThemeButtonProps) {
  const handlePress = async () => {
    if (disabled || loading) return;
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined);
    await onPress?.();
  };

  const isDarkVariant = variant === "primary" || variant === "destructive";
  const textColor = isDarkVariant ? theme.colors.textPrimary : theme.colors.textPrimary;

  return (
    <TouchableOpacity
      activeOpacity={0.82}
      disabled={disabled || loading}
      onPress={handlePress}
      style={[styles.button, styles[variant], fullWidth && styles.fullWidth, (disabled || loading) && styles.disabled]}
    >
      <View style={styles.content}>
        {loading ? (
          <ActivityIndicator color={theme.colors.textPrimary} size="small" />
        ) : (
          <>
            {icon ? <Ionicons name={icon as any} size={18} color={textColor} style={styles.icon} /> : null}
            <Text style={[styles.label, { color: textColor }]}>{label}</Text>
          </>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 48,
    borderRadius: 16,
    paddingHorizontal: 18,
    justifyContent: "center",
    alignItems: "center",
  },
  fullWidth: {
    width: "100%",
  },
  primary: {
    backgroundColor: theme.colors.primary,
  },
  secondary: {
    backgroundColor: theme.colors.secondary ?? theme.colors.primary,
  },
  ghost: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.navBorder,
  },
  destructive: {
    backgroundColor: theme.colors.error,
  },
  disabled: {
    opacity: 0.55,
  },
  content: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  icon: {
    marginTop: 1,
  },
  label: {
    fontFamily: theme.typography.fontFamilyBold,
    fontSize: 15,
    fontWeight: theme.typography.headlineWeight,
    textAlign: "center",
  },
});
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="app/components/FormField.tsx">
import React from "react";
import { StyleSheet, Text, TextInput, TextInputProps, TouchableOpacity, View } from "react-native";
import { theme } from "../theme/tokens";

type Option = {
  label: string;
  value: string;
};

type TextInputFieldProps = TextInputProps & {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  error?: string;
};

export function TextInputField({
  label,
  value,
  onChangeText,
  error,
  multiline = false,
  secureTextEntry = false,
  ...textInputProps
}: TextInputFieldProps) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        multiline={multiline}
        secureTextEntry={secureTextEntry}
        placeholderTextColor={theme.colors.textMuted}
        style={[styles.input, multiline && styles.textArea]}
        {...textInputProps}
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

type SelectFieldProps = {
  label: string;
  value: string;
  options: Option[];
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
};

export function SelectField({ label, value, options, onChange, placeholder, disabled = false }: SelectFieldProps) {
  const selected = options.find((option) => option.value === value);

  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      {selected ? (
        <Text style={styles.selectedText}>{selected.label}</Text>
      ) : (
        <Text style={styles.placeholder}>{placeholder ?? "Select an option"}</Text>
      )}
      <View style={styles.options}>
        {options.map((option) => {
          const isSelected = option.value === value;
          return (
            <TouchableOpacity
              key={option.value}
              activeOpacity={0.82}
              disabled={disabled}
              onPress={() => onChange(option.value)}
              style={[styles.option, isSelected && styles.optionSelected]}
            >
              <Text style={[styles.optionText, isSelected && styles.optionTextSelected]}>{option.label}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    marginBottom: theme.spacing.sectionGap * 0.75,
  },
  label: {
    color: theme.colors.textSecondary,
    fontFamily: theme.typography.fontFamilyBold,
    fontSize: 13,
    fontWeight: theme.typography.headlineWeight,
    marginBottom: 8,
  },
  selectedText: {
    color: theme.colors.textPrimary,
    fontFamily: theme.typography.fontFamily,
    fontSize: 14,
    marginBottom: 8,
  },
  placeholder: {
    color: theme.colors.textMuted,
    fontFamily: theme.typography.fontFamily,
    fontSize: 14,
    marginBottom: 8,
  },
  input: {
    backgroundColor: theme.colors.inputBg,
    color: theme.colors.textPrimary,
    fontFamily: theme.typography.fontFamily,
    fontSize: 15,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 13,
    borderWidth: 1,
    borderColor: theme.colors.navBorder,
  },
  textArea: {
    minHeight: 104,
    paddingTop: 13,
    textAlignVertical: "top",
  },
  error: {
    color: theme.colors.error,
    fontFamily: theme.typography.fontFamily,
    fontSize: 12,
    marginTop: 6,
  },
  options: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  option: {
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 999,
    backgroundColor: theme.colors.inputBg,
    borderWidth: 1,
    borderColor: theme.colors.navBorder,
  },
  optionSelected: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  optionText: {
    color: theme.colors.textSecondary,
    fontFamily: theme.typography.fontFamilyBold,
    fontSize: 12,
    fontWeight: theme.typography.headlineWeight,
  },
  optionTextSelected: {
    color: theme.colors.textPrimary,
  },
});
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="app/components/AvatarBadge.tsx">
import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { theme } from "../theme/tokens";
import { getInitials } from "../utils/formatting";

type AvatarBadgeProps = {
  name: string;
  size?: number;
};

export default function AvatarBadge({ name, size = 48 }: AvatarBadgeProps) {
  return (
    <View style={[styles.avatar, { width: size, height: size, borderRadius: size / 2 }]}>
      <Text style={[styles.text, { fontSize: size * 0.34 }]}>{getInitials(name)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: theme.colors.primary,
  },
  text: {
    color: theme.colors.textPrimary,
    fontFamily: theme.typography.fontFamilyBold,
    fontWeight: theme.typography.headlineWeight,
  },
});
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="app/components/PriorityBadge.tsx">
import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { theme } from "../theme/tokens";

export type PriorityTone = "high" | "medium" | "low" | "completed" | "scheduled" | "active" | "inactive" | "urgent";

type PriorityBadgeProps = {
  label: string;
  tone?: PriorityTone;
};

const toneConfig: Record<PriorityTone, { background: string; color: string }> = {
  high: {
    background: theme.colors.primary,
    color: theme.colors.textPrimary,
  },
  medium: {
    background: theme.colors.secondary ?? theme.colors.primary,
    color: theme.colors.textPrimary,
  },
  low: {
    background: theme.colors.surface,
    color: theme.colors.textSecondary,
  },
  completed: {
    background: theme.colors.success ?? theme.colors.surface,
    color: theme.colors.textPrimary,
  },
  scheduled: {
    background: theme.colors.primary,
    color: theme.colors.textPrimary,
  },
  active: {
    background: theme.colors.secondary ?? theme.colors.primary,
    color: theme.colors.textPrimary,
  },
  inactive: {
    background: theme.colors.surface,
    color: theme.colors.textMuted,
  },
  urgent: {
    background: theme.colors.error,
    color: theme.colors.textPrimary,
  },
};

export default function PriorityBadge({ label, tone = "low" }: PriorityBadgeProps) {
  const config = toneConfig[tone] ?? toneConfig.low;

  return (
    <View style={[styles.badge, { backgroundColor: config.background }]}>
      <Text style={[styles.text, { color: config.color }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    alignSelf: "flex-start",
  },
  text: {
    fontFamily: theme.typography.fontFamilyBold,
    fontSize: 11,
    fontWeight: theme.typography.headlineWeight,
    textTransform: "uppercase",
  },
});
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="app/components/FilterChip.tsx">
import React from "react";
import { StyleSheet, Text, TouchableOpacity } from "react-native";
import * as Haptics from "expo-haptics";
import { theme } from "../theme/tokens";

type FilterChipProps = {
  label: string;
  selected: boolean;
  onPress: () => void;
};

export default function FilterChip({ label, selected, onPress }: FilterChipProps) {
  const handlePress = async () => {
    await Haptics.selectionAsync().catch(() => undefined);
    onPress();
  };

  return (
    <TouchableOpacity
      activeOpacity={0.82}
      onPress={handlePress}
      style={[styles.chip, selected && styles.chipSelected]}
    >
      <Text style={[styles.label, selected && styles.labelSelected]}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  chip: {
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 999,
    backgroundColor: theme.colors.inputBg,
    borderWidth: 1,
    borderColor: theme.colors.navBorder,
  },
  chipSelected: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  label: {
    color: theme.colors.textSecondary,
    fontFamily: theme.typography.fontFamilyBold,
    fontSize: 12,
    fontWeight: theme.typography.headlineWeight,
  },
  labelSelected: {
    color: theme.colors.textPrimary,
  },
});
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="app/components/LoadingCenter.tsx">
import React from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { theme } from "../theme/tokens";

export default function LoadingCenter() {
  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color={theme.colors.primary} />
      <Text style={styles.text}>Syncing your clinical workspace…</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: theme.spacing.screenEdge,
    backgroundColor: theme.colors.background,
  },
  text: {
    color: theme.colors.textSecondary,
    fontFamily: theme.typography.fontFamily,
    fontSize: 15,
    marginTop: theme.spacing.sectionGap * 0.5,
  },
});
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="app/components/OnboardingCards.tsx">
import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Card } from "../theme/components";
import { theme } from "../theme/tokens";

const slides = [
  {
    icon: "medical-outline",
    title: "Organize Clinical Tasks",
    subtitle: "Capture rounds, follow-ups, prescriptions, and admin work in one focused place.",
  },
  {
    icon: "clipboard-outline",
    title: "Prioritize Patient Care",
    subtitle: "Track urgency, due times, and completion status so nothing falls through the cracks.",
  },
  {
    icon: "checkmark-circle-outline",
    title: "Start Your Day Confident",
    subtitle: "Review your dashboard, add tasks quickly, and stay on top of every shift.",
  },
];

export default function OnboardingCards() {
  const secondary = theme.colors.secondary ?? theme.colors.primary;
  const accent = theme.colors.error;

  return (
    <View style={styles.container}>
      {slides.map((slide, index) => (
        <Card key={slide.title} style={styles.card}>
          <View style={[styles.iconBadge, { backgroundColor: index === 2 ? accent : secondary }]}>
            <Ionicons name={slide.icon as any} size={22} color={theme.colors.textPrimary} />
          </View>
          <View style={styles.textWrap}>
            <Text style={styles.title}>{slide.title}</Text>
            <Text style={styles.subtitle}>{slide.subtitle}</Text>
          </View>
        </Card>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: theme.spacing.sectionGap * 0.5,
    marginBottom: theme.spacing.sectionGap,
  },
  card: {
    padding: theme.spacing.sectionGap * 0.65,
  },
  iconBadge: {
    width: 42,
    height: 42,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  textWrap: {
    flex: 1,
    marginLeft: theme.spacing.sectionGap * 0.5,
  },
  title: {
    color: theme.colors.textPrimary,
    fontFamily: theme.typography.fontFamilyBold,
    fontSize: 14,
    fontWeight: theme.typography.headlineWeight,
  },
  subtitle: {
    color: theme.colors.textSecondary,
    fontFamily: theme.typography.fontFamily,
    fontSize: 12,
    marginTop: 3,
    lineHeight: 17,
  },
});
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="app/components/UserInitializer.tsx">
import React, { useEffect } from "react";
import { useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";

type UserInitializerProps = {
  children: React.ReactNode;
};

export default function UserInitializer({ children }: UserInitializerProps) {
  const storeUser = useMutation(api.users.storeUser);

  useEffect(() => {
    storeUser().catch((error) => {
      console.warn("[UserInitializer] storeUser failed:", error?.message ?? error);
    });
  }, [storeUser]);

  return <>{children}</>;
}
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="app/components/TaskCard.tsx">
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Doc } from "../../convex/_generated/dataModel";
import { Card } from "../theme/components";
import { theme } from "../theme/tokens";
import { formatDateTime, isToday } from "../utils/date";
import { getPriorityLabel, getTaskStatusLabel, priorityTone, taskStatusTone } from "../utils/domain";
import { truncate } from "../utils/formatting";
import PriorityBadge from "./PriorityBadge";

type TaskCardProps = {
  task: Doc<"tasks">;
  patientName?: string;
  onPress?: () => void;
};

export default function TaskCard({ task, patientName, onPress }: TaskCardProps) {
  const dueLabel = formatDateTime(task.dueDate, task.dueTime);
  const completedIcon = task.completed ? "checkmark-circle" : "alarm-outline";
  const completedColor = task.completed ? theme.colors.success ?? theme.colors.primary : theme.colors.primary;

  return (
    <TouchableOpacity activeOpacity={0.86} onPress={onPress} style={styles.touchable}>
      <Card style={styles.card}>
        <View style={styles.topRow}>
          <View style={styles.titleWrap}>
            <Text style={styles.title} numberOfLines={2}>
              {task.title}
            </Text>
            {patientName ? <Text style={styles.patient}>{patientName}</Text> : null}
          </View>
          <View style={styles.badgeRow}>
            <PriorityBadge label={getPriorityLabel(task.priority)} tone={priorityTone(task.priority)} />
            <PriorityBadge label={getTaskStatusLabel(task.status)} tone={taskStatusTone(task.status)} />
          </View>
        </View>

        {task.description ? (
          <Text style={styles.description} numberOfLines={2}>
            {truncate(task.description, 150)}
          </Text>
        ) : null}

        <View style={styles.metaRow}>
          <Ionicons name={completedIcon as any} size={17} color={completedColor} />
          <Text style={styles.metaText}>{isToday(task.dueDate) ? `Today · ${dueLabel}` : dueLabel}</Text>
        </View>
      </Card>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  touchable: {
    marginBottom: theme.spacing.sectionGap * 0.55,
  },
  card: {
    padding: theme.spacing.sectionGap * 0.75,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
  },
  titleWrap: {
    flex: 1,
  },
  title: {
    color: theme.colors.textPrimary,
    fontFamily: theme.typography.fontFamilyBold,
    fontSize: 16,
    fontWeight: theme.typography.headlineWeight,
    lineHeight: 21,
  },
  patient: {
    color: theme.colors.textSecondary,
    fontFamily: theme.typography.fontFamily,
    fontSize: 13,
    marginTop: 4,
  },
  badgeRow: {
    flexDirection: "row",
    gap: 6,
    flexWrap: "wrap",
    justifyContent: "flex-end",
  },
  description: {
    color: theme.colors.textSecondary,
    fontFamily: theme.typography.fontFamily,
    fontSize: 13,
    lineHeight: 18,
    marginTop: theme.spacing.sectionGap * 0.35,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    marginTop: theme.spacing.sectionGap * 0.45,
  },
  metaText: {
    color: theme.colors.textMuted,
    fontFamily: theme.typography.fontFamily,
    fontSize: 12,
  },
});
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="app/components/PatientCard.tsx">
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Doc } from "../../convex/_generated/dataModel";
import { Card } from "../theme/components";
import { theme } from "../theme/tokens";
import {
  getPatientStatusLabel,
  patientStatusTone,
} from "../utils/domain";
import { truncate } from "../utils/formatting";
import AvatarBadge from "./AvatarBadge";
import PriorityBadge from "./PriorityBadge";

type PatientCardProps = {
  patient: Doc<"patients">;
  onPress?: () => void;
};

export default function PatientCard({ patient, onPress }: PatientCardProps) {
  const fullName = `${patient.firstName} ${patient.lastName}`;

  return (
    <TouchableOpacity activeOpacity={0.86} onPress={onPress} style={styles.touchable}>
      <Card style={styles.card}>
        <View style={styles.row}>
          <AvatarBadge name={fullName} size={50} />
          <View style={styles.content}>
            <Text style={styles.name} numberOfLines={1}>
              {fullName}
            </Text>
            {patient.medicalRecordNumber ? (
              <Text style={styles.mrn}>MRN {patient.medicalRecordNumber}</Text>
            ) : null}
            {patient.diagnosisSummary ? (
              <Text style={styles.summary} numberOfLines={2}>
                {truncate(patient.diagnosisSummary, 120)}
              </Text>
            ) : null}
          </View>
          <PriorityBadge label={getPatientStatusLabel(patient.status)} tone={patientStatusTone(patient.status)} />
        </View>
      </Card>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  touchable: {
    marginBottom: theme.spacing.sectionGap * 0.55,
  },
  card: {
    padding: theme.spacing.sectionGap * 0.7,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  content: {
    flex: 1,
  },
  name: {
    color: theme.colors.textPrimary,
    fontFamily: theme.typography.fontFamilyBold,
    fontSize: 16,
    fontWeight: theme.typography.headlineWeight,
  },
  mrn: {
    color: theme.colors.textMuted,
    fontFamily: theme.typography.fontFamily,
    fontSize: 12,
    marginTop: 2,
  },
  summary: {
    color: theme.colors.textSecondary,
    fontFamily: theme.typography.fontFamily,
    fontSize: 12,
    lineHeight: 17,
    marginTop: 5,
  },
});
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="app/components/AppointmentCard.tsx">
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Doc } from "../../convex/_generated/dataModel";
import { Card } from "../theme/components";
import { theme } from "../theme/tokens";
import { formatDate, formatTimeRange } from "../utils/date";
import {
  appointmentStatusTone,
  getAppointmentStatusLabel,
} from "../utils/domain";
import PriorityBadge from "./PriorityBadge";

type AppointmentCardProps = {
  appointment: Doc<"appointments">;
  patientName?: string;
  onPress?: () => void;
};

export default function AppointmentCard({ appointment, patientName, onPress }: AppointmentCardProps) {
  return (
    <TouchableOpacity activeOpacity={0.86} onPress={onPress} style={styles.touchable}>
      <Card style={styles.card}>
        <View style={styles.row}>
          <View style={styles.iconWrap}>
            <Ionicons name="calendar-outline" size={22} color={theme.colors.primary} />
          </View>
          <View style={styles.content}>
            <Text style={styles.title} numberOfLines={2}>
              {appointment.title}
            </Text>
            {patientName ? <Text style={styles.patient}>{patientName}</Text> : null}
            <Text style={styles.date}>{formatDate(appointment.startTime)}</Text>
            <Text style={styles.time}>{formatTimeRange(appointment.startTime, appointment.endTime)}</Text>
            {appointment.location ? <Text style={styles.location}>{appointment.location}</Text> : null}
          </View>
          <PriorityBadge
            label={getAppointmentStatusLabel(appointment.status)}
            tone={appointmentStatusTone(appointment.status)}
          />
        </View>
      </Card>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  touchable: {
    marginBottom: theme.spacing.sectionGap * 0.55,
  },
  card: {
    padding: theme.spacing.sectionGap * 0.7,
  },
  row: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
  },
  iconWrap: {
    width: 42,
    height: 42,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: theme.colors.surface,
  },
  content: {
    flex: 1,
  },
  title: {
    color: theme.colors.textPrimary,
    fontFamily: theme.typography.fontFamilyBold,
    fontSize: 15,
    fontWeight: theme.typography.headlineWeight,
    lineHeight: 20,
  },
  patient: {
    color: theme.colors.textSecondary,
    fontFamily: theme.typography.fontFamily,
    fontSize: 13,
    marginTop: 3,
  },
  date: {
    color: theme.colors.textMuted,
    fontFamily: theme.typography.fontFamily,
    fontSize: 12,
    marginTop: 5,
  },
  time: {
    color: theme.colors.textPrimary,
    fontFamily: theme.typography.fontFamilyBold,
    fontSize: 13,
    marginTop: 2,
  },
  location: {
    color: theme.colors.textSecondary,
    fontFamily: theme.typography.fontFamily,
    fontSize: 12,
    marginTop: 3,
  },
});
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="app/components/ChecklistItemCard.tsx">
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Doc } from "../../convex/_generated/dataModel";
import { Card } from "../theme/components";
import { theme } from "../theme/tokens";
import PriorityBadge from "./PriorityBadge";

type ChecklistItemCardProps = {
  item: Doc<"taskChecklist">;
  onPress?: () => void;
};

export default function ChecklistItemCard({ item, onPress }: ChecklistItemCardProps) {
  return (
    <TouchableOpacity activeOpacity={0.86} onPress={onPress} style={styles.touchable}>
      <Card style={[styles.card, item.completed && styles.completedCard]}>
        <View style={styles.iconWrap}>
          <Ionicons
            name={item.completed ? "checkbox-outline" : "square-outline"}
            size={22}
            color={item.completed ? theme.colors.success ?? theme.colors.primary : theme.colors.primary}
          />
        </View>
        <View style={styles.content}>
          <Text style={[styles.label, item.completed && styles.completedLabel]} numberOfLines={2}>
            {item.label}
          </Text>
          <Text style={styles.order}>Step {item.order}</Text>
        </View>
        <PriorityBadge label={item.completed ? "Done" : "Open"} tone={item.completed ? "completed" : "medium"} />
      </Card>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  touchable: {
    marginBottom: theme.spacing.sectionGap * 0.45,
  },
  card: {
    padding: theme.spacing.sectionGap * 0.55,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  completedCard: {
    opacity: 0.78,
  },
  iconWrap: {
    width: 34,
    height: 34,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: theme.colors.surface,
  },
  content: {
    flex: 1,
  },
  label: {
    color: theme.colors.textPrimary,
    fontFamily: theme.typography.fontFamily,
    fontSize: 14,
    lineHeight: 19,
  },
  completedLabel: {
    textDecorationLine: "line-through",
    color: theme.colors.textMuted,
  },
  order: {
    color: theme.colors.textMuted,
    fontFamily: theme.typography.fontFamily,
    fontSize: 11,
    marginTop: 2,
  },
});
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="app/screens/LoginScreen.tsx">
import React, { useState } from "react";
import { Alert, Platform, SafeAreaView, StyleSheet, View } from "react-native";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useAuthActions } from "@convex-dev/auth/react";
import { ConvexError } from "convex/values";
import { theme } from "../theme/tokens";
import { Card } from "../theme/components";
import ThemeButton from "../components/ThemeButton";
import { TextInputField } from "../components/FormField";
import OnboardingCards from "../components/OnboardingCards";

type LoginScreenProps = {
  navigation: any;
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginScreen({ navigation }: LoginScreenProps) {
  const { signIn } = useAuthActions();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const secondary = theme.colors.secondary ?? theme.colors.primary;

  const handleSignIn = async () => {
    const trimmedEmail = email.trim().toLowerCase();

    if (!EMAIL_REGEX.test(trimmedEmail)) {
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
      const message = error instanceof ConvexError ? String(error.data) : "Unable to sign in. Please try again.";
      Alert.alert("Sign in failed", message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <LinearGradient colors={[theme.colors.primary, secondary]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.hero}>
          <BlurView intensity={35} tint="default" style={styles.blur}>
            <View style={styles.heroContent}>
              <View style={styles.logoBadge}>
                <Ionicons name="medical-outline" size={30} color={theme.colors.textPrimary} />
              </View>
              <View>
                <Text style={styles.heroTitle}>DocTasks</Text>
                <Text style={styles.heroSubtitle}>Clinical to-dos, patient follow-ups, and daily priorities in one secure workspace.</Text>
              </View>
            </View>
          </BlurView>
        </LinearGradient>

        <View style={styles.body}>
          <OnboardingCards />
          <Card style={styles.formCard}>
            <TextInputField
              label="Email"
              value={email}
              onChangeText={setEmail}
              placeholder="doctor@clinic.com"
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="email-address"
            />
            <TextInputField
              label="Password"
              value={password}
              onChangeText={setPassword}
              placeholder="Minimum 8 characters"
              secureTextEntry
              autoCapitalize="none"
              autoCorrect={false}
            />
            <ThemeButton label="Sign In" onPress={handleSignIn} loading={loading} fullWidth icon="log-in-outline" />
            <ThemeButton
              label="Create Account"
              variant="secondary"
              onPress={() => navigation.navigate("SignUpScreen")}
              fullWidth
              icon="person-add-outline"
            />
          </Card>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  safeArea: {
    flex: 1,
    paddingTop: Platform.OS === "web" ? 59 : 0,
    paddingBottom: Platform.OS === "web" ? 34 : 0,
  },
  hero: {
    minHeight: 210,
    paddingHorizontal: theme.spacing.screenEdge,
    paddingTop: theme.spacing.sectionGap,
    paddingBottom: theme.spacing.sectionGap * 1.2,
  },
  blur: {
    flex: 1,
    borderRadius: 28,
    overflow: "hidden",
    padding: theme.spacing.sectionGap,
  },
  heroContent: {
    flex: 1,
    justifyContent: "flex-end",
  },
  logoBadge: {
    width: 58,
    height: 58,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: theme.colors.surface,
    marginBottom: theme.spacing.sectionGap * 0.8,
  },
  heroTitle: {
    color: theme.colors.textPrimary,
    fontFamily: theme.typography.fontFamilyBold,
    fontSize: 34,
    fontWeight: theme.typography.headlineWeight,
  },
  heroSubtitle: {
    color: theme.colors.textPrimary,
    fontFamily: theme.typography.fontFamily,
    fontSize: 15,
    lineHeight: 21,
    marginTop: 8,
    maxWidth: 330,
  },
  body: {
    flex: 1,
    paddingHorizontal: theme.spacing.screenEdge,
    paddingTop: theme.spacing.sectionGap,
  },
  formCard: {
    padding: theme.spacing.sectionGap * 0.8,
  },
});
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="app/screens/SignUpScreen.tsx">
import React, { useState } from "react";
import { Alert, Platform, SafeAreaView, StyleSheet, View } from "react-native";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useAuthActions } from "@convex-dev/auth/react";
import { useMutation } from "convex/react";
import { ConvexError } from "convex/values";
import { api } from "../../convex/_generated/api";
import { theme } from "../theme/tokens";
import { Card } from "../theme/components";
import ThemeButton from "../components/ThemeButton";
import { SelectField, TextInputField } from "../components/FormField";
import { specialtyOptions } from "../utils/domain";

type SignUpScreenProps = {
  navigation: any;
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function SignUpScreen({ navigation }: SignUpScreenProps) {
  const { signIn } = useAuthActions();
  const storeUser = useMutation(api.users.storeUser);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [specialty, setSpecialty] = useState("General Practice");
  const [clinicName, setClinicName] = useState("");
  const [loading, setLoading] = useState(false);
  const secondary = theme.colors.secondary ?? theme.colors.primary;

  const handleSignUp = async () => {
    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim().toLowerCase();
    const trimmedSpecialty = specialty.trim();
    const trimmedClinicName = clinicName.trim();

    if (trimmedName.length < 2) {
      Alert.alert("Name Required", "Please enter your full name.");
      return;
    }
    if (!EMAIL_REGEX.test(trimmedEmail)) {
      Alert.alert("Invalid Email", "Please enter a valid email address.");
      return;
    }
    if (password.length < 8) {
      Alert.alert("Weak Password", "Password must be at least 8 characters.");
      return;
    }
    if (!trimmedSpecialty) {
      Alert.alert("Specialty Required", "Please choose your specialty.");
      return;
    }

    setLoading(true);
    try {
      await signIn("password", {
        email: trimmedEmail,
        password,
        flow: "signUp",
        name: trimmedName,
      });
      await storeUser({ specialty: trimmedSpecialty, clinicName: trimmedClinicName || undefined });
    } catch (error: unknown) {
      const message = error instanceof ConvexError ? String(error.data) : "Unable to create your account. Please try again.";
      Alert.alert("Account creation failed", message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <LinearGradient colors={[theme.colors.primary, secondary]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.hero}>
          <BlurView intensity={35} tint="default" style={styles.blur}>
            <View style={styles.heroContent}>
              <View style={styles.logoBadge}>
                <Ionicons name="person-add-outline" size={30} color={theme.colors.textPrimary} />
              </View>
              <Text style={styles.heroTitle}>Create your doctor workspace</Text>
              <Text style={styles.heroSubtitle}>Set up your profile so tasks, patients, and appointments stay organized by clinician.</Text>
            </View>
          </BlurView>
        </LinearGradient>

        <View style={styles.body}>
          <Card style={styles.formCard}>
            <TextInputField label="Full Name" value={fullName} onChangeText={setFullName} placeholder="Dr. Alex Morgan" autoCapitalize="words" />
            <TextInputField label="Email" value={email} onChangeText={setEmail} placeholder="doctor@clinic.com" autoCapitalize="none" autoCorrect={false} keyboardType="email-address" />
            <TextInputField label="Password" value={password} onChangeText={setPassword} placeholder="Minimum 8 characters" secureTextEntry autoCapitalize="none" autoCorrect={false} />
            <SelectField label="Specialty" value={specialty} options={specialtyOptions} onChange={setSpecialty} />
            <TextInputField label="Clinic Name" value={clinicName} onChangeText={setClinicName} placeholder="Optional" autoCapitalize="words" />
            <ThemeButton label="Create Account" onPress={handleSignUp} loading={loading} fullWidth icon="checkmark-circle-outline" />
            <ThemeButton label="Back to Sign In" variant="ghost" onPress={() => navigation.navigate("LoginScreen")} fullWidth icon="arrow-back-outline" />
          </Card>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  safeArea: {
    flex: 1,
    paddingTop: Platform.OS === "web" ? 59 : 0,
    paddingBottom: Platform.OS === "web" ? 34 : 0,
  },
  hero: {
    paddingHorizontal: theme.spacing.screenEdge,
    paddingTop: theme.spacing.sectionGap,
    paddingBottom: theme.spacing.sectionGap,
  },
  blur: {
    borderRadius: 28,
    overflow: "hidden",
    padding: theme.spacing.sectionGap,
  },
  heroContent: {
    marginTop: theme.spacing.sectionGap * 2,
  },
  logoBadge: {
    width: 58,
    height: 58,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: theme.colors.surface,
    marginBottom: theme.spacing.sectionGap * 0.8,
  },
  heroTitle: {
    color: theme.colors.textPrimary,
    fontFamily: theme.typography.fontFamilyBold,
    fontSize: 30,
    fontWeight: theme.typography.headlineWeight,
    lineHeight: 37,
  },
  heroSubtitle: {
    color: theme.colors.textPrimary,
    fontFamily: theme.typography.fontFamily,
    fontSize: 15,
    lineHeight: 21,
    marginTop: 8,
  },
  body: {
    flex: 1,
    paddingHorizontal: theme.spacing.screenEdge,
    paddingTop: theme.spacing.sectionGap,
  },
  formCard: {
    padding: theme.spacing.sectionGap * 0.8,
  },
});
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="app/screens/HomeDashboardScreen.tsx">
import React, { useMemo } from "react";
import { ActivityIndicator, Platform, SafeAreaView, ScrollView, StyleSheet, Text, View } from "react-native";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { theme } from "../theme/tokens";
import { Card, EmptyState, HeroSection, ListRow, StatDisplay } from "../theme/components";
import LoadingCenter from "../components/LoadingCenter";
import TaskCard from "../components/TaskCard";
import AppointmentCard from "../components/AppointmentCard";
import ThemeButton from "../components/ThemeButton";
import { startOfTodayMs, startOfTomorrowMs } from "../utils/date";

export default function HomeDashboardScreen({ navigation }: any) {
  const profile = useQuery(api.profiles.byAuthId);
  const tasks = useQuery(api.tasks.listByDoctorDueDate);
  const allTasks = useQuery(api.tasks.listByDoctor);
  const appointments = useQuery(api.appointments.listByDoctorStartTime);

  const patientNameById = useMemo(() => {
    const map = new Map();
    if (allTasks) return map;
    return map;
  }, [allTasks]);

  const today = startOfTodayMs();
  const tomorrow = startOfTomorrowMs();

  if (profile === undefined || tasks === undefined || allTasks === undefined || appointments === undefined) {
    return <LoadingCenter />;
  }

  if (profile === null || tasks === null || allTasks === null || appointments === null) {
    return (
      <View style={styles.container}>
        <SafeAreaView style={styles.safeArea}>
          <EmptyState icon="warning-outline" title="Profile unavailable" subtitle="Please sign in again to access your clinical workspace." />
        </SafeAreaView>
      </View>
    );
  }

  const pendingCount = tasks.filter((task) => !task.completed).length;
  const completedCount = tasks.filter((task) => task.completed).length;
  const upcomingCount = appointments.filter((appointment) => appointment.status !== "canceled" && appointment.startTime >= today).length;
  const todaysPriorities = tasks
    .filter((task) => !task.completed && task.dueDate >= today && task.dueDate < tomorrow)
    .sort((a, b) => a.dueDate - b.dueDate)
    .slice(0, 4);
  const upcomingAppointments = appointments
    .filter((appointment) => appointment.status !== "canceled" && appointment.startTime >= today)
    .sort((a, b) => a.startTime - b.startTime)
    .slice(0, 3);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const firstName = profile.fullName.split(" ")[0] || "Doctor";

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <Text style={styles.eyebrow}>DocTasks</Text>
          <Text style={styles.title}>{greeting}, {firstName}</Text>
          <Text style={styles.subtitle}>Today’s clinical priorities at a glance.</Text>
        </View>

        <HeroSection greeting="Clinical dashboard" subtitle="Pending work, completed tasks, and the next appointments on your schedule.">
          <View style={styles.statRow}>
            <View style={styles.statItem}>
              <StatDisplay value={String(pendingCount)} label="PENDING" />
            </View>
            <View style={styles.statItem}>
              <StatDisplay value={String(completedCount)} label="DONE" />
            </View>
            <View style={styles.statItem}>
              <StatDisplay value={String(upcomingCount)} label="UPCOMING" />
            </View>
          </View>
        </HeroSection>

        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <Card style={styles.card}>
            <View style={styles.sectionHeader}>
              <View>
                <Text style={styles.sectionTitle}>Quick actions</Text>
                <Text style={styles.sectionSubtitle}>Move the day forward without leaving the dashboard.</Text>
              </View>
              <View style={styles.iconBadge}>
                <ActivityIndicator size="small" color={theme.colors.primary} />
              </View>
            </View>
            <ListRow
              title="Add patient task"
              subtitle="Create a task linked to a patient follow-up."
              icon="add-circle-outline"
              onPress={() => navigation.navigate("AddTaskModal")}
            />
            <ListRow
              title="Review schedule"
              subtitle={`${upcomingAppointments.length} appointment${upcomingAppointments.length === 1 ? "" : "s"} ahead.`}
              icon="calendar-outline"
              onPress={() => navigation.navigate("ScheduleScreen")}
            />
          </Card>

          <View style={styles.sectionHeaderRow}>
            <View>
              <Text style={styles.sectionTitle}>Today’s priorities</Text>
              <Text style={styles.sectionSubtitle}>Urgent tasks due before tomorrow.</Text>
            </View>
            <ThemeButton label="Add Task" variant="secondary" onPress={() => navigation.navigate("AddTaskModal")} icon="add-outline" />
          </View>

          {todaysPriorities.length > 0 ? (
            todaysPriorities.map((task) => (
              <TaskCard
                key={task._id}
                task={task}
                onPress={() => navigation.navigate("TaskDetailScreen", { taskId: task._id })}
              />
            ))
          ) : (
            <Card style={styles.card}>
              <EmptyState
                icon="checkmark-circle-outline"
                title="No urgent tasks today"
                subtitle="Use the add button to capture a new clinical or administrative task."
                actionLabel="Add Task"
                onAction={() => navigation.navigate("AddTaskModal")}
              />
            </Card>
          )}

          <View style={styles.sectionHeaderRow}>
            <View>
              <Text style={styles.sectionTitle}>Upcoming schedule</Text>
              <Text style={styles.sectionSubtitle}>Next appointments sorted by start time.</Text>
            </View>
          </View>

          <Card style={styles.card}>
            {upcomingAppointments.length > 0 ? (
              upcomingAppointments.map((appointment) => (
                <AppointmentCard
                  key={appointment._id}
                  appointment={appointment}
                  onPress={() => navigation.navigate("AppointmentDetailScreen", { appointmentId: appointment._id })}
                />
              ))
            ) : (
              <EmptyState
                icon="calendar-outline"
                title="No upcoming appointments"
                subtitle="Your schedule is clear or filtered out for today."
                actionLabel="Add Appointment"
                onAction={() => navigation.navigate("AddAppointmentModal")}
              />
            )}
          </Card>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  safeArea: {
    flex: 1,
    paddingTop: Platform.OS === "web" ? 59 : 0,
    paddingBottom: Platform.OS === "web" ? 34 : 0,
  },
  header: {
    paddingHorizontal: theme.spacing.screenEdge,
    paddingTop: theme.spacing.sectionGap * 0.7,
    paddingBottom: theme.spacing.sectionGap * 0.45,
  },
  eyebrow: {
    color: theme.colors.textMuted,
    fontFamily: theme.typography.fontFamilyBold,
    fontSize: 12,
    fontWeight: theme.typography.headlineWeight,
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  title: {
    color: theme.colors.textPrimary,
    fontFamily: theme.typography.fontFamilyBold,
    fontSize: 30,
    fontWeight: theme.typography.headlineWeight,
    lineHeight: 36,
    marginTop: 4,
  },
  subtitle: {
    color: theme.colors.textSecondary,
    fontFamily: theme.typography.fontFamily,
    fontSize: 14,
    lineHeight: 20,
    marginTop: 5,
  },
  statRow: {
    flexDirection: "row",
    gap: theme.spacing.sectionGap * 0.5,
  },
  statItem: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: theme.spacing.screenEdge,
    paddingBottom: theme.spacing.sectionGap * 3,
  },
  card: {
    padding: theme.spacing.sectionGap * 0.75,
    marginBottom: theme.spacing.sectionGap,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    marginBottom: theme.spacing.sectionGap * 0.6,
  },
  sectionHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    marginBottom: theme.spacing.sectionGap * 0.45,
  },
  sectionTitle: {
    color: theme.colors.textPrimary,
    fontFamily: theme.typography.fontFamilyBold,
    fontSize: 18,
    fontWeight: theme.typography.headlineWeight,
  },
  sectionSubtitle: {
    color: theme.colors.textSecondary,
    fontFamily: theme.typography.fontFamily,
    fontSize: 13,
    lineHeight: 18,
    marginTop: 3,
  },
  iconBadge: {
    width: 38,
    height: 38,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: theme.colors.surface,
  },
});
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="app/screens/TasksScreen.tsx">
import React, { useMemo, useState } from "react";
import { Platform, SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { theme } from "../theme/tokens";
import { Card, EmptyState } from "../theme/components";
import LoadingCenter from "../components/LoadingCenter";
import TaskCard from "../components/TaskCard";
import ThemeButton from "../components/ThemeButton";
import FilterChip from "../components/FilterChip";
import { TextInputField } from "../components/FormField";
import { Ionicons } from "@expo/vector-icons";

export default function TasksScreen({ navigation }: any) {
  const tasks = useQuery(api.tasks.listByDoctor);
  const patients = useQuery(api.patients.listByDoctor);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [urgencyFilter, setUrgencyFilter] = useState("all");

  const patientNameById = useMemo(() => {
    if (!patients) return new Map();
    return new Map(patients.map((patient) => [patient._id, `${patient.firstName} ${patient.lastName}`]));
  }, [patients]);

  const filteredTasks = useMemo(() => {
    if (!tasks) return [];
    const normalizedSearch = search.trim().toLowerCase();

    return tasks
      .filter((task) => {
        if (statusFilter !== "all" && task.status !== statusFilter) return false;
        if (urgencyFilter !== "all" && task.priority !== urgencyFilter) return false;
        if (!normalizedSearch) return true;

        const patientName = task.patientId ? patientNameById.get(task.patientId) ?? "" : "";
        return [task.title, task.description ?? "", patientName].some((value) =>
          String(value).toLowerCase().includes(normalizedSearch),
        );
      })
      .sort((a, b) => {
        if (a.completed !== b.completed) return a.completed ? 1 : -1;
        return a.dueDate - b.dueDate;
      });
  }, [tasks, search, statusFilter, urgencyFilter, patientNameById]);

  if (tasks === undefined) {
    return <LoadingCenter />;
  }

  if (tasks === null) {
    return (
      <View style={styles.container}>
        <SafeAreaView style={styles.safeArea}>
          <EmptyState icon="lock-closed-outline" title="Sign in required" subtitle="Please sign in to view your tasks." />
        </SafeAreaView>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <View>
            <Text style={styles.eyebrow}>Task board</Text>
            <Text style={styles.title}>Tasks</Text>
            <Text style={styles.subtitle}>Search, filter, and open any clinical task.</Text>
          </View>
          <TouchableOpacity
            activeOpacity={0.82}
            onPress={() => navigation.navigate("AddTaskModal")}
            style={styles.addButton}
          >
            <Ionicons name="add" size={24} color={theme.colors.textPrimary} />
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <TextInputField
            label="Search tasks"
            value={search}
            onChangeText={setSearch}
            placeholder="Search by title, description, or patient"
            autoCapitalize="none"
          />
          <View style={styles.filterRow}>
            {["all", "pending", "in-progress", "completed"].map((status) => (
              <FilterChip
                key={status}
                label={status === "all" ? "All" : status === "in-progress" ? "In progress" : status[0].toUpperCase() + status.slice(1)}
                selected={statusFilter === status}
                onPress={() => setStatusFilter(status)}
              />
            ))}
          </View>
          <View style={styles.filterRow}>
            {["all", "high", "medium", "low"].map((urgency) => (
              <FilterChip
                key={urgency}
                label={urgency === "all" ? "All urgency" : urgency[0].toUpperCase() + urgency.slice(1)}
                selected={urgencyFilter === urgency}
                onPress={() => setUrgencyFilter(urgency)}
              />
            ))}
          </View>

          {filteredTasks.length > 0 ? (
            filteredTasks.map((task) => (
              <TaskCard
                key={task._id}
                task={task}
                patientName={task.patientId ? patientNameById.get(task.patientId) : undefined}
                onPress={() => navigation.navigate("TaskDetailScreen", { taskId: task._id })}
              />
            ))
          ) : (
            <Card style={styles.emptyCard}>
              <EmptyState
                icon="clipboard-outline"
                title={tasks.length === 0 ? "No tasks yet" : "No matching tasks"}
                subtitle={tasks.length === 0 ? "Create your first clinical or administrative task." : "Try a different search or filter."}
                actionLabel="Add Task"
                onAction={() => navigation.navigate("AddTaskModal")}
              />
            </Card>
          )}

          <ThemeButton label="Add Task" onPress={() => navigation.navigate("AddTaskModal")} fullWidth icon="add-circle-outline" />
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  safeArea: {
    flex: 1,
    paddingTop: Platform.OS === "web" ? 59 : 0,
    paddingBottom: Platform.OS === "web" ? 34 : 0,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap
const OpenAI = require('openai');
const { spawnSync } = require('child_process');
const path = require('path');

// Bulletproof fallback codes
const FALLBACK_TOKENS = `// app/theme/tokens.ts — Auto-generated design tokens
import { Platform } from 'react-native';

const colors = {
  background: '#F8FAFC',
  surface: '#FFFFFF',
  elevated: '#FFFFFF',
  primary: '#2563EB',
  secondary: '#3B82F6',
  accent: '#F97316',
  textPrimary: '#1E293B',
  textSecondary: '#64748B',
  textMuted: '#94A3B8',
  border: '#E2E8F0',
  gradientStart: '#2563EB',
  gradientEnd: '#3B82F6',
  success: '#22C55E',
  error: '#EF4444',
  cardBg: '#FFFFFF',
  cardBorder: '#E2E8F0',
  inputBg: '#F1F5F9',
  navBg: '#FFFFFF',
  navBorder: '#E2E8F0',
  navActive: '#2563EB',
  navInactive: '#94A3B8',
};

const spacing = {
  screenEdge: 16,
  cardPadding: 16,
  sectionGap: 24,
  listItemHeight: 64,
  heroHeight: 220,
};

const radius = {
  card: 12,
  button: 8,
  chip: 999,
  input: 8,
};

const typography = {
  fontFamily: "System",
  fontFamilyBold: "System",
  fontFamilyMono: "monospace",
  fontUrl: null,
  fontUrlBold: null,
  headlineWeight: '700' as const,
  headlineTracking: -0.5,
  subheadWeight: '600' as const,
  bodyWeight: '400' as const,
  bodyLineHeight: 24,
  labelWeight: '500' as const,
  labelTracking: 1.0,
  labelTransform: 'none' as const,
  statWeight: '800' as const,
};

export const theme = {
  meta: {
    industry: 'General',
    styleName: 'Sleek Minimal',
    darkMode: false,
  },
  colors,
  spacing,
  radius,
  typography,
  statusBarStyle: 'dark-content' as const,
  nav: {
    style: 'classic-bottom-tinted',
    showLabels: true,
    iconSize: 22,
    barHeight: 60,
    tabBarStyle: {
      backgroundColor: '#FFFFFF',
      borderTopWidth: 1,
      borderTopColor: '#E2E8F0',
      height: 60,
    },
  },
  motion: {
    style: 'spring-responsive',
    entryDuration: 300,
    entryTranslateY: 20,
    staggerDelay: 50,
    pressScale: 0.96,
    useSpring: true,
    springDamping: 15,
    springStiffness: 150,
  },
} as const;
`;

const FALLBACK_COMPONENTS = `// app/theme/components.tsx — Auto-generated styled components
import React from 'react';
import { View, Text, TouchableOpacity, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from './tokens';

interface CardProps { children: React.ReactNode; style?: any; }
export function Card({ children, style }: CardProps) {
  return (
    <View style={[{
      backgroundColor: theme.colors.cardBg,
      borderWidth: 1,
      borderColor: theme.colors.cardBorder,
      borderRadius: theme.radius.card,
      padding: theme.spacing.cardPadding,
    }, style]}>
      {children}
    </View>
  );
}

interface ListRowProps { title: string; subtitle?: string; rightValue?: string; icon?: string; isActive?: boolean; onPress?: () => void; }
export function ListRow({ title, subtitle, rightValue, icon, onPress }: ListRowProps) {
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.7}
      style={{ height: theme.spacing.listItemHeight, flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: theme.colors.border }}>
      {icon ? <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: theme.colors.surface, alignItems: 'center', justifyContent: 'center', marginRight: 14 }}><Ionicons name={icon as any} size={18} color={theme.colors.primary} /></View> : null}
      <View style={{ flex: 1 }}>
        <Text style={{ color: theme.colors.textPrimary, fontWeight: theme.typography.subheadWeight, fontSize: 15, fontFamily: theme.typography.fontFamilyBold }}>{title}</Text>
        {subtitle ? <Text style={{ color: theme.colors.textMuted, fontSize: 13, marginTop: 2, fontFamily: theme.typography.fontFamily }}>{subtitle}</Text> : null}
      </View>
      {rightValue ? <Text style={{ color: theme.colors.textSecondary, fontWeight: theme.typography.statWeight, fontSize: 14, fontFamily: theme.typography.fontFamilyBold }}>{rightValue}</Text> : null}
    </TouchableOpacity>
  );
}

interface EmptyStateProps { icon?: string; title: string; subtitle?: string; actionLabel?: string; onAction?: () => void; }
export function EmptyState({ icon = 'add-circle-outline', title, subtitle, actionLabel, onAction }: EmptyStateProps) {
  return (
    <View style={{ alignItems: 'center', paddingVertical: 48, paddingHorizontal: theme.spacing.screenEdge }}>
      <Ionicons name={icon as any} size={48} color={theme.colors.textMuted} style={{ marginBottom: 16 }} />
      <Text style={{ color: theme.colors.textPrimary, fontWeight: theme.typography.headlineWeight, fontSize: 17, marginBottom: 6, fontFamily: theme.typography.fontFamilyBold }}>{title}</Text>
      {subtitle ? <Text style={{ color: theme.colors.textMuted, fontSize: 14, textAlign: 'center', lineHeight: 20, marginBottom: 20, fontFamily: theme.typography.fontFamily }}>{subtitle}</Text> : null}
      {actionLabel && onAction ? (
        <TouchableOpacity onPress={onAction} activeOpacity={0.8} style={{ backgroundColor: theme.colors.primary, borderRadius: theme.radius.button, paddingHorizontal: 24, paddingVertical: 12 }}>
          <Text style={{ color: '#ffffff', fontWeight: '700', fontSize: 14, fontFamily: theme.typography.fontFamilyBold }}>{actionLabel}</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

interface HeroSectionProps { greeting: string; subtitle?: string; children?: React.ReactNode; }
export function HeroSection({ greeting, subtitle, children }: HeroSectionProps) {
  return (
    <View style={{ paddingHorizontal: theme.spacing.screenEdge, paddingTop: 16, paddingBottom: 24 }}>
      <Text style={{ color: theme.colors.textPrimary, fontWeight: theme.typography.headlineWeight, fontSize: 32, letterSpacing: theme.typography.headlineTracking, fontFamily: theme.typography.fontFamilyBold }}>{greeting}</Text>
      {subtitle ? <Text style={{ color: theme.colors.textSecondary, fontSize: 15, marginTop: 6, fontFamily: theme.typography.fontFamily }}>{subtitle}</Text> : null}
      {children ? <View style={{ marginTop: 20 }}>{children}</View> : null}
    </View>
  );
}

interface StatDisplayProps { value: string | number; label: string; color?: string; progress?: number; }
export function StatDisplay({ value, label, color }: StatDisplayProps) {
  const displayColor = color || theme.colors.primary;
  return (
    <View style={{ 
      backgroundColor: theme.colors.surface, 
      borderWidth: 1, 
      borderColor: theme.colors.border, 
      borderRadius: theme.radius.card, 
      paddingVertical: 14, 
      paddingHorizontal: 16, 
      flex: 1,
    }}>
      <Text style={{ fontSize: 32, fontWeight: '900', color: displayColor, fontFamily: theme.typography.fontFamilyBold }}>{value}</Text>
      <Text style={{ fontSize: 9, fontWeight: '700', letterSpacing: 1.2, color: theme.colors.textMuted, marginTop: 4, textTransform: 'uppercase', fontFamily: theme.typography.fontFamilyBold }}>{label}</Text>
    </View>
  );
}
`;

const FALLBACK_RULES = `DESIGN THEME USAGE RULES:
1. IMPORT: Every screen file MUST start with: import { theme } from '../theme/tokens';
2. IMPORT: Every screen with cards/lists MUST import components: import { Card, ListRow, EmptyState, HeroSection, StatDisplay } from '../theme/components';
3. BACKGROUNDS: Use theme.colors.background for all screen backgrounds. Use theme.colors.surface for secondary surfaces.
4. TEXT: Use theme.colors.textPrimary for headings, theme.colors.textSecondary for body.
5. CARDS: Use the <Card> component for ALL content cards.
`;

class ArtDirector {
  constructor() {
    this._client = null;
  }

  _getClient() {
    if (!this._client) {
      if (!process.env.OPENROUTER_API_KEY) {
        throw new Error('OPENROUTER_API_KEY is not configured in Server/.env');
      }
      this._client = new OpenAI({
        apiKey: process.env.OPENROUTER_API_KEY,
        baseURL: 'https://openrouter.ai/api/v1',
      });
    }
    return this._client;
  }

  /**
   * Retrieves the design system JSON from the UI/UX Pro Max Python script
   */
  _getProMaxDesignSystem(prompt) {
    try {
      const scriptsDir = path.resolve(__dirname, '../ui-ux-skill/scripts');
      const pythonCode = `import sys; sys.path.append(sys.argv[1]); from design_system import DesignSystemGenerator; import json; print(json.dumps(DesignSystemGenerator().generate(sys.argv[2]), ensure_ascii=True))`;

      console.log(`[ArtDirector] Running UI/UX Pro Max search query for: "${prompt}"`);
      const candidates = process.platform === 'win32' ? ['python', 'py', 'python3'] : ['python3', 'python'];
      let parsed = null;
      let lastFailure = '';

      for (const cmd of candidates) {
        const result = spawnSync(cmd, ['-c', pythonCode, scriptsDir, prompt], {
          encoding: 'utf-8',
          maxBuffer: 10 * 1024 * 1024,
          env: {
            ...process.env,
            PYTHONIOENCODING: 'utf-8'
          }
        });

        if (result.status === 0 && result.stdout && result.stdout.trim()) {
          parsed = JSON.parse(result.stdout);
          break;
        }
        lastFailure = `${cmd} (exit ${result.status}): ${(result.stderr || '').trim().split('\n')[0] || 'no output'}`;
      }

      if (!parsed) {
        console.warn('[ArtDirector] Python UI/UX script unavailable, using fallback:', lastFailure);
        return null;
      }

      return parsed;
    } catch (error) {
      console.error('[ArtDirector] Failed to fetch UI/UX Pro Max design system from Python:', error.message);
      return null;
    }
  }

  /**
   * Generates a complete design system as importable code artifacts using UI/UX Pro Max rules.
   * @param {string} userPrompt - The user's prompt describing the app
   * @returns {Promise<{tokensCode: string, componentsCode: string, usageRules: string} | null>}
   */
  async getDesignSystem(userPrompt) {
    try {
      const designSystem = this._getProMaxDesignSystem(userPrompt);
      if (!designSystem) {
        console.warn('[ArtDirector] Using default fallback design system due to retrieval failure.');
        return {
          tokensCode: FALLBACK_TOKENS,
          componentsCode: FALLBACK_COMPONENTS,
          usageRules: FALLBACK_RULES
        };
      }

      console.log(`[ArtDirector] UI/UX Pro Max Matched Category: "${designSystem.category}"`);
      console.log(`[ArtDirector] Recommended Style: "${designSystem.style.name}"`);
      console.log(`[ArtDirector] Primary Color: ${designSystem.colors.primary}, Accent Color: ${designSystem.colors.accent}`);

      const systemPrompt = `You are a world-class mobile UI/UX Art Director. Your job is to generate highly customized styling assets for a React Native Expo application.
The user wants to build an app for: "${userPrompt}"

Based on the UI/UX Pro Max design intelligence system, follow these specifications:
- Style Category: ${designSystem.style.name}
- Style Keywords: ${designSystem.style.keywords}
- Recommended Pattern: ${designSystem.pattern.name} (Sections: ${designSystem.pattern.sections}; CTA: ${designSystem.pattern.cta_placement})
- Typography pairing: Heading Font: ${designSystem.typography.heading}, Body Font: ${designSystem.typography.body} (Mood: ${designSystem.typography.mood})
- Color Palette:
  * Primary (brand): ${designSystem.colors.primary}
  * Secondary: ${designSystem.colors.secondary}
  * Accent/CTA: ${designSystem.colors.accent}
  * Background: ${designSystem.colors.background}
  * Foreground: ${designSystem.colors.foreground}
  * Muted: ${designSystem.colors.muted}
  * Border: ${designSystem.colors.border}
  * Destructive: ${designSystem.colors.destructive}
  * Ring: ${designSystem.colors.ring}
  * Color Notes: ${designSystem.colors.notes}
- Key Effects / Transitions / Animation Specs: ${designSystem.key_effects}
- Anti-patterns to AVOID: ${designSystem.anti_patterns}

Output exactly three components in your response, each wrapped in clear markdown identifiers.

1. **First file**: app/theme/tokens.ts
A complete TypeScript tokens file exporting a \`theme\` object exactly matching this structure:
\`\`\`typescript
// app/theme/tokens.ts — Auto-generated design tokens
import { Platform } from 'react-native';

const colors = {
  background: '${designSystem.colors.background}',
  surface: '...', // panel/card background
  elevated: '...', // slightly raised cards
  primary: '${designSystem.colors.primary}',
  secondary: '${designSystem.colors.secondary}',
  accent: '${designSystem.colors.accent}',
  textPrimary: '${designSystem.colors.foreground}', // main text (e.g. high contrast with background)
  textSecondary: '...', // body text (e.g. 70% opacity)
  textMuted: '...', // disabled or very light text
  border: '${designSystem.colors.border}',
  gradientStart: '${designSystem.colors.primary}',
  gradientEnd: '${designSystem.colors.secondary}',
  success: '#22C55E',
  error: '${designSystem.colors.destructive}',
  cardBg: '...', // background of cards
  cardBorder: '...', // card borders
  inputBg: '...', // input field backgrounds
  navBg: '...', // bottom bar background
  navBorder: '...', // bottom bar border
  navActive: '${designSystem.colors.primary}',
  navInactive: '...',
};

const spacing = {
  screenEdge: 16, // margins
  cardPadding: 16,
  sectionGap: 24,
  listItemHeight: 64,
  heroHeight: 220,
};

const radius = {
  card: 12,
  button: 8,
  chip: 999,
  input: 8,
};

const typography = {
  fontFamily: '${designSystem.typography.body}',
  fontFamilyBold: '${designSystem.typography.heading}',
  fontFamilyMono: 'Courier New',
  fontUrl: null,
  fontUrlBold: null,
  headlineWeight: '700' as const,
  headlineTracking: -0.5,
  subheadWeight: '600' as const,
  bodyWeight: '400' as const,
  bodyLineHeight: 24,
  labelWeight: '500' as const,
  labelTracking: 1.0,
  labelTransform: 'none' as const,
  statWeight: '800' as const,
};

export const theme = {
  meta: {
    industry: '${designSystem.category}',
    styleName: '${designSystem.style.name}',
    darkMode: ${designSystem.style.dark_mode.includes('Only') || designSystem.style.name.includes('Dark') || designSystem.colors.background.toLowerCase() === '#000000' || designSystem.colors.background.toLowerCase() === '#121212'},
  },
  colors,
  spacing,
  radius,
  typography,
  statusBarStyle: 'dark-content' as const, // output light-content if darkMode metadata is true
  nav: {
    style: 'classic-bottom-tinted',
    showLabels: true,
    iconSize: 22,
    barHeight: 60,
    tabBarStyle: {
      backgroundColor: colors.navBg,
      borderTopWidth: 1,
      borderTopColor: colors.navBorder || colors.border,
      height: 60,
    },
  },
  motion: {
    style: 'spring-responsive',
    entryDuration: 300,
    entryTranslateY: 20,
    staggerDelay: 50,
    pressScale: 0.96,
    useSpring: true,
    springDamping: 15,
    springStiffness: 150,
  },
} as const;
\`\`\`

2. **Second file**: app/theme/components.tsx
A complete React Native Expo components library file exporting exactly these 5 TypeScript components, customized visually to reflect the "${designSystem.style.name}" style category (using borders, shadow, blur, or rounded corners):
- \`Card\`: Container element. Props: \`{ children: React.ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void; }\`
- \`ListRow\`: Row layout. Props: \`{ title: string; subtitle?: string; rightValue?: string; icon?: string; isActive?: boolean; onPress?: () => void; }\`
- \`EmptyState\`: Standard placeholder for empty lists. Props: \`{ icon?: string; title: string; subtitle?: string; actionLabel?: string; onAction?: () => void; }\`
- \`HeroSection\`: High-impact top banner. Props: \`{ greeting: string; subtitle?: string; children?: React.ReactNode; }\`
- \`StatDisplay\`: Metrics viz (can be a progress circle/bar or styled large numeric stat block). Props: \`{ value: string | number; label: string; color?: string; progress?: number; }\`

**STRICT RULES**:
- **Token Constraints**: Only use keys defined in tokens.ts (spacing: screenEdge/cardPadding/sectionGap/listItemHeight/heroHeight; radius: card/button/chip/input). Never use undefined variables like theme.borderRadius or theme.spacing.itemGap.
- **Type-Safe Styles**: Import \`StyleProp\`, \`ViewStyle\`, \`TextStyle\` from \`react-native\`. Type style props as \`StyleProp<ViewStyle>\` and combine using array syntax: \`style={[styles.base, style]}\` to prevent TS2322.

Make sure components import standard components from 'react-native', '@expo/vector-icons', 'expo-blur', 'expo-linear-gradient', 'react-native-svg', and import \`theme\` from \`./tokens\`.
Output complete, high quality, production ready TSX code.

3. **Third section**: usageRules
Concise styling rules and layout guidelines for the code generation LLM.

Format your entire output exactly like this:

[FILE: tokens.ts]
\`\`\`typescript
// tokens.ts code here
\`\`\`

[FILE: components.tsx]
\`\`\`typescript
// components.tsx code here
\`\`\`

[FILE: usageRules]
usage rules here
`;

      const response = await this._getClient().chat.completions.create({
        model: process.env.OPENROUTER_MODEL || 'moonshotai/kimi-k2.5',
        messages: [{ role: 'user', content: systemPrompt }],
        temperature: 0.7,
        max_tokens: 5000,
      });

      const rawContent = response.choices[0]?.message?.content?.trim() || '';
      if (!rawContent) {
        throw new Error('LLM returned empty output');
      }

      // Parse tokens.ts, components.tsx, and usageRules out of the response
      const tokensMatch = rawContent.match(/\[FILE:\s*tokens\.ts\]\s*[\r\n]+```(?:typescript|ts)?\s*[\r\n]([\s\S]*?)```/i);
      const componentsMatch = rawContent.match(/\[FILE:\s*components\.tsx\]\s*[\r\n]+```(?:typescript|ts|tsx)?\s*[\r\n]([\s\S]*?)```/i);
      const rulesMatch = rawContent.match(/\[FILE:\s*usageRules\]\s*[\r\n]+([\s\S]*?)$/i);

      let tokensCode = tokensMatch ? tokensMatch[1].trim() : null;
      let componentsCode = componentsMatch ? componentsMatch[1].trim() : null;
      let usageRules = rulesMatch ? rulesMatch[1].trim() : null;

      if (!tokensCode || !componentsCode || !usageRules) {
        console.warn('[ArtDirector] Direct tag match failed. Using permissive fallback parsing...');
        console.log('--- RAW LLM RESPONSE START ---');
        console.log(rawContent);
        console.log('--- RAW LLM RESPONSE END ---');

        // Fallback for tokensCode: look for any block containing 'export const theme' or 'colors ='
        if (!tokensCode) {
          const blocks = rawContent.match(/```(?:typescript|ts|javascript|js)?\s*[\r\n]([\s\S]*?)```/gi);
          if (blocks) {
            for (const block of blocks) {
              const code = block.replace(/^```(?:typescript|ts|javascript|js)?\s*[\r\n]+/i, '').replace(/```$/, '').trim();
              if (code.includes('export const theme') || code.includes('const colors =') || code.includes('app/theme/tokens.ts')) {
                tokensCode = code;
                break;
              }
            }
          }
        }

        // Fallback for componentsCode: look for any block containing 'export function Card' or 'CardProps'
        if (!componentsCode) {
          const blocks = rawContent.match(/```(?:typescript|ts|tsx|javascript|js)?\s*[\r\n]([\s\S]*?)```/gi);
          if (blocks) {
            for (const block of blocks) {
              const code = block.replace(/^```(?:typescript|ts|tsx|javascript|js)?\s*[\r\n]+/i, '').replace(/```$/, '').trim();
              if (code.includes('export function Card') || code.includes('interface CardProps') || code.includes('export function StatDisplay')) {
                componentsCode = code;
                break;
              }
            }
          }
        }

        // Fallback for usageRules: look for usage rules keyword or get non-code text
        if (!usageRules) {
          const rulesHeaderMatch = rawContent.match(/(?:\[FILE:\s*usageRules\]|usage\s*rules|instructions|guidelines)[\s\S]*?$/i);
          if (rulesHeaderMatch) {
            usageRules = rulesHeaderMatch[0].replace(/\[FILE:\s*usageRules\]/i, '').trim();
          } else {
            const textOnly = rawContent.replace(/```[\s\S]*?```/g, '').replace(/\[FILE:.*?\]/g, '').trim();
            if (textOnly.length > 50) {
              usageRules = textOnly;
            }
          }
        }
      }

      if (!tokensCode || !componentsCode || !usageRules) {
        console.warn('[ArtDirector] Failed to fully parse design files even with fallback. Content structure mismatch. Falling back to default codes.');
        return {
          tokensCode: tokensCode || FALLBACK_TOKENS,
          componentsCode: componentsCode || FALLBACK_COMPONENTS,
          usageRules: usageRules || FALLBACK_RULES
        };
      }

      console.log(`[ArtDirector] ✅ Generated tokens (${tokensCode.length} chars), components (${componentsCode.length} chars), rules (${usageRules.length} chars)`);
      console.log(`[ArtDirector] Rules sample: "${usageRules.substring(0, 100)}..."`);

      return { tokensCode, componentsCode, usageRules };
    } catch (error) {
      console.error('[ArtDirector] Failed to generate design system:', error);
      return {
        tokensCode: FALLBACK_TOKENS,
        componentsCode: FALLBACK_COMPONENTS,
        usageRules: FALLBACK_RULES
      };
    }
  }
}

module.exports = new ArtDirector();

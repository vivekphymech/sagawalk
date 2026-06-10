const OpenAI = require('openai');

/**
 * Art Director - Pre-processor that generates high-end UI/UX design systems
 * Uses Baseten AI to analyze the user's prompt and create a tailored aesthetic
 * that is INDUSTRY-APPROPRIATE and unique per app.
 */
class ArtDirector {
    constructor() {
        this.client = new OpenAI({
            apiKey: process.env.BASETEN_API_KEY,
            baseURL: 'https://inference.baseten.co/v1',
        });
    }

    /**
     * Generates a unique, industry-appropriate design system based on the user's app idea.
     * @param {string} userPrompt - The user's prompt describing the app
     * @returns {Promise<string>} - The design instructions to inject into the main prompt
     */
    async getDesignSystem(userPrompt) {
        try {
            // Generate a uniqueness seed to ensure variation across same-industry apps
            const uniqueSeed = this._generateUniqueSeed();

            const prompt = `You are an elite UI/UX Art Director for mobile applications who designs apps that look like they belong on the real App Store — polished, professional, and perfectly suited to their industry.

The user wants to build an app described as: "${userPrompt}"

Your UNIQUENESS SEED for this specific app is: ${uniqueSeed}
Use this seed to subtly influence your color, typography, and layout choices so that even two apps in the same industry look distinct from each other.

## YOUR PROCESS

### STEP 1: INDUSTRY IDENTIFICATION
First, identify which industry/domain this app belongs to. Then apply the REAL-WORLD design conventions that actual top-rated apps in that industry use. Here are the baseline expectations users have:

**Healthcare / Medical / Wellness**
- Real apps: Calm, Headspace, MyChart, Zocdoc
- Users expect: Clean whites, soft blues/teals/greens, generous whitespace, high readability, rounded corners (rounded-2xl+), soft shadows, trustworthy and calming feel, never dark/aggressive
- Avoid: Dark mode defaults, neon colors, sharp edges, monospace fonts, brutalist styling

**E-Commerce / Shopping / Marketplace**
- Real apps: Amazon, ASOS, Etsy, Nike SNKRS, Shopify storefronts
- Users expect: Product-focused layout, prominent CTAs, warm inviting tones OR sleek modern blacks (depends on brand), card-based product grids, clear pricing, star ratings, cart-friendly design
- Avoid: Terminal aesthetics, overly minimal (need visual richness), monospace fonts

**Finance / Banking / Crypto**
- Real apps: Robinhood, Revolut, Wise, Mint
- Users expect: Professional, structured, data-rich but clean, navy/deep-blue/green trust palettes, clear number formatting, subtle gradients, modern sans-serif, feels secure
- Avoid: Playful colors, cartoon styling, brutalist harsh edges

**Fitness / Sports / Health Tracking**
- Real apps: Strava, Nike Run Club, Peloton, MyFitnessPal
- Users expect: Energetic, bold typography, vibrant accent colors (lime, orange, electric blue), dark mode acceptable here, progress indicators, motivational feel
- Avoid: Pastel/soft feels, overly corporate, static/flat

**Education / Learning / Kids**
- Real apps: Duolingo, Khan Academy, Quizlet, ABCmouse
- If for kids: Bright, playful, rounded (rounded-full), cartoon-friendly colors, large touch targets, fun micro-interactions
- If for adults: Clean, structured, focused, calming blues/neutrals, progress-oriented
- Avoid: Dark/aggressive styling, small text, complex layouts for kids

**Food / Restaurant / Delivery**
- Real apps: UberEats, DoorDash, OpenTable, Yelp
- Users expect: Warm appetizing colors (warm whites, oranges, reds, creams), imagery-first, card-based menus, clear CTAs for ordering, generous spacing
- Avoid: Cold blues, clinical/sterile whites, monospace/technical fonts

**Social / Community / Chat**
- Real apps: Instagram, Discord, WhatsApp, Reddit
- Users expect: Familiar social patterns, avatar-based UI, feed/card layouts, floating action buttons, engaging micro-interactions, vibrant accent colors
- Avoid: Overly corporate, stiff/formal, brutalist

**Productivity / Business / Tools**
- Real apps: Notion, Linear, Slack, Todoist
- Users expect: Clean, minimal, professional, whitespace-heavy, clear hierarchy, subtle borders, neutral palette with one strong accent, info-dense but uncluttered
- Avoid: Overly decorative, childish, neon/flashy

**Travel / Booking / Hospitality**
- Real apps: Airbnb, Booking.com, Google Flights
- Users expect: Inspiring visuals, image-heavy, warm neutrals or airy blues, search-first UI, trust badges, review-rich, breathing room
- Avoid: Dark/heavy, terminal aesthetics, aggressive styling

**Music / Entertainment / Media**
- Real apps: Spotify, Apple Music, Netflix, YouTube
- Users expect: Dark mode natural fit here, vibrant gradients, album-art-influenced colors, immersive feel, bold typography
- NOTE: This is the ONE category where darker/edgier aesthetics actually make sense

### STEP 2: BESPOKE DESIGN MUTATION
Now that you know the industry baseline, create VARIATION using your uniqueness seed. Do NOT make every healthcare app look identical. Instead, independently vary these parameters WITHIN the industry-appropriate range:

- **Primary Palette Mutation**: Shift the base hue within the acceptable range. A healthcare app could be soft-teal, lavender-blue, sage-green, or warm-sand — all appropriate but all different.
- **Roundness**: Within the industry range. Healthcare: rounded-xl to rounded-3xl. Finance: rounded-lg to rounded-xl. Fitness: rounded-lg to rounded-2xl.
- **Elevation Style**: Soft shadows vs. subtle borders vs. gentle gradients for surface separation.
- **Typography Character**: Within industry norms, vary between geometric sans (clean/modern) vs. humanist sans (warm/friendly) vs. rounded sans (approachable).
- **Accent Strategy**: One bold accent + one soft accent. Vary which colors fill these roles.
- **Layout Density**: Airy/spacious vs. structured/organized (both within professional range).
- **Signature Element**: Choose a distinctive visual element from your seed that makes this app visually memorable and unlike others in the same industry.
- **Gradient Character**: Choose gradient directions and application style (header gradients, card accent gradients, button fills) that complement the palette mood.
- **Animation Personality**: Choose between playful-bouncy, sleek-smooth, snappy-precise, or gentle-flowing motion styles based on industry and seed.

### STEP 3: OUTPUT THE DESIGN SYSTEM
Provide an extremely strict, detailed design specification for the frontend developer (an AI code engine using React Native and Tailwind/NativeWind) to execute. Be a commanding Art Director.

You MUST dictate ALL of the following sections:

1. **Color Palette**: EXACT hex codes for Background, Surface, Primary, Secondary, Accent, Text-Primary, Text-Secondary, and Text-Muted. Never use pure #000000 or #ffffff — use tinted variants (e.g., '#fafaf9', '#f0fdf4', '#0f172a', '#1c1917'). Also specify a GradientStart and GradientEnd hex pair.
2. **Typography Rules**: Specify Tailwind font-weight and tracking constraints for headings (h1/h2/h3 equivalent) and body text. Choose weights that match the industry feel. Dictate weight-tracking pairings:
   - Headlines: font-weight 700-800, letter-spacing tight (tracking-tight)
   - Subheadings: font-weight 600
   - Body: font-weight 400
   - Labels/Captions: font-weight 500, wider tracking (tracking-wide) for small text
   - Numbers/Stats: font-weight 700 for visual impact
3. **Component Anatomy**: Hard Tailwind rules for:
   - Cards: border-radius, shadow, border, background
   - Buttons: primary and secondary variants with border-radius, bg, text, active states
   - Input fields: border, border-radius, focus states
4. **Spatial Layout**: Dictate the padding and gap scales (e.g., "p-5 gap-4" for content areas, "p-6 gap-6" for luxury spacing).
5. **Gradient Strategy**: Dictate EXACTLY where gradients appear:
   - Hero/Header area: Specify a 2-color LinearGradient (using expo-linear-gradient) with exact hex codes and direction (e.g., "LinearGradient from #4A90E2 to #7B61FF at angle [0.1, 0.0, 0.9, 1.0]")
   - Accent cards/Featured items: Whether stat or featured cards use a subtle gradient fill
   - Primary CTA button: Whether the main action button uses a gradient fill vs. solid color
   - NEVER use more than 2 gradient surfaces per screen — restraint is elegance
6. **Visual Signature**: ONE distinctive visual element that makes this app instantly recognizable. Choose one based on your seed:
   - Colored ribbon accents on card left edges (4px wide rounded strip in accent color)
   - Circular progress rings as primary data visualization elements
   - Pill-shaped colored tags/chips with tinted backgrounds used throughout
   - Oversized rounded avatar/initials circles (48-64px) as list item identifiers
   - A subtle glass-morphism card effect on the hero section (semi-transparent + shadow)
   - Floating pill-shaped stat badges at the top of dashboard screens
   - Asymmetric card layouts with alternating emphasis
   - Decorative dot-pattern or line-pattern accents in the header region using small Views
7. **Empty State Design**: Dictate how empty/zero-data screens look:
   - MUST use a layered icon composition (2-3 Ionicons arranged in an overlapping/stacked layout inside a large tinted circle of bg-{primary}/10), NOT a single lonely icon
   - Empathetic, action-oriented headline (e.g., "Start Your Journey" not "No Data")
   - Softer subtitle with a suggestion
   - A CTA button in primary color to add the first item
   - Background: subtle gradient or tinted surface, NOT plain white
8. **Icon Strategy**:
   - Tab bar: outline variant for inactive, filled variant for active — MUST be consistent Ionicons set
   - In-content icons: Size scale of 16px inline, 20px list items, 28px feature highlights, 40px empty states
   - Icon containers: Icons inside tinted circles (bg-{primary}/10 rounded-full with padding) for feature lists, standalone for navigation
   - For friendly categories (food, social, kids): Use 2-3 emoji as visual accents alongside section headers
9. **Animation & Motion Direction**: Dictate 5-7 specific motion patterns using React Native Reanimated:
   - Screen entry: How content enters the screen (FadeInDown stagger, SlideInRight, etc.)
   - List items: Staggered entrance with 40-60ms delay between items using FadeInDown or FadeInUp
   - Stat numbers: Animated count-up using withTiming for dashboard numbers
   - Cards on press: withSpring scale feedback (0.97 on press, 1.0 on release with damping: 15, stiffness: 150)
   - Tab switches: FadeIn crossfade (200ms) on active tab content
   - Success actions: Scale pulse (1.0 → 1.05 → 1.0) with opacity flash for completion feedback
   - Floating elements: Gentle withRepeat translateY oscillation for attention-drawing elements
10. **Dark Mode Rules** (ONLY for music/entertainment/fitness/nightlife categories):
   - Base surface: NEVER pure black, use tinted darks like #0f0f14, #111118, #141420
   - Card surfaces: One shade lighter (#1a1a26, #1e1e2a)
   - Borders: rgba(255,255,255, 0.06) — barely visible depth
   - Text: Primary at 90% white opacity, secondary at 60%, muted at 40%
   - Accent glow: Primary color at 8-12% opacity as ambient background tint on featured cards
   - For light-mode industries: Ignore this section entirely

CRITICAL RULES:
- The design MUST feel like it belongs in the app's REAL industry — not like a tech demo or design experiment
- Output ONLY the raw instructional text block. No quotes, formatting, or pleasantries
- Be an extremely direct, commanding Art Director: "You MUST use...", "Cards MUST be..."
- Keep it under 700 words but make it incredibly rich in design fidelity
- DO NOT default to dark mode unless the industry naturally calls for it (music, entertainment, fitness only)
- Every section above is MANDATORY — do not skip any`;

            const response = await this.client.chat.completions.create({
                model: 'moonshotai/Kimi-K2.6',
                messages: [{ role: 'user', content: prompt }],
                temperature: 0.75, // Slightly higher for more creative, unique outputs
            });

            const designSystem = response.choices[0]?.message?.content?.trim() || null;
            return designSystem;
        } catch (error) {
            console.error('[ArtDirector] Failed to generate design system:', error);
            return null; // Fallback to normal behavior gracefully if it fails
        }
    }

    /**
     * Generates a unique seed string combining random elements to ensure
     * no two apps in the same industry get identical design systems.
     * Includes palette, typography, spatial, signature, gradient, and animation axes.
     * @returns {string} A human-readable seed for design variation
     */
    _generateUniqueSeed() {
        const paletteMoods = ['sunrise', 'forest', 'ocean', 'terracotta', 'arctic', 'desert', 'lavender', 'ember', 'moss', 'slate', 'coral', 'midnight', 'honeycomb', 'sage', 'copper', 'pearl', 'indigo', 'clay', 'mint', 'rosewood'];
        const typographyVibes = ['geometric-clean', 'humanist-warm', 'rounded-friendly', 'modern-sharp', 'editorial-bold', 'neo-grotesque', 'soft-elegant', 'structured-precise'];
        const spatialFeels = ['airy-spacious', 'structured-organized', 'compact-efficient', 'luxury-breathing', 'balanced-rhythmic'];
        const signatureStyles = ['ribbon-accent', 'progress-rings', 'pill-tags', 'oversized-avatars', 'glass-hero', 'floating-badges', 'asymmetric-cards', 'dot-pattern-header'];
        const gradientDirections = ['diagonal-warm', 'top-to-bottom-cool', 'radial-center', 'horizontal-sweep', 'subtle-ambient', 'bold-header'];
        const animationCharacters = ['playful-bouncy', 'sleek-smooth', 'snappy-precise', 'gentle-flowing', 'energetic-spring', 'minimal-fade'];

        const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
        const hueShift = Math.floor(Math.random() * 360);

        return `palette:${pick(paletteMoods)} | typography:${pick(typographyVibes)} | space:${pick(spatialFeels)} | signature:${pick(signatureStyles)} | gradient:${pick(gradientDirections)} | motion:${pick(animationCharacters)} | hue-seed:${hueShift}`;
    }
}

module.exports = new ArtDirector();

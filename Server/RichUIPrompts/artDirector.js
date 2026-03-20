const { GoogleGenAI } = require('@google/genai');

/**
 * Art Director - Pre-processor that generates high-end UI/UX design systems
 * Uses Gemini Flash to analyze the user's prompt and create a tailored aesthetic.
 */
class ArtDirector {
    constructor() {
        this.genAI = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    }

    /**
     * Generates a unique, non-generic design system based on the user's app idea.
     * @param {string} userPrompt - The user's prompt describing the app
     * @returns {Promise<string>} - The design instructions to inject into the main prompt
     */
    async getDesignSystem(userPrompt) {
        try {
            const prompt = `You are the world's most elite, award-winning UI/UX Art Director for mobile applications. Your portfolio consists solely of cutting-edge, Awwwards-winning designs, brutalist editorial masterpieces, and highly polished corporate tools.
The user wants to build an app described as: "${userPrompt}"

Your job is to define a stunning, absolutely unique, strictly NON-GENERIC design system for this specific app. 
Do not rely on standard "Material Design" boring defaults or generic Bootstrap aesthetics. 
Instead of instantly locking an industry to a single style (e.g., assuming all e-commerce apps look the same), you MUST perform a deep "Brand Identity Analysis" first.

### STEP 1: BRAND IDENTITY ANALYSIS
Mentally analyze the user's prompt across these psychological dimensions:
- Gravity: Is it life/death/money (Healthcare, Banking)? Or low-stakes/fun (Habit tracker, Social game)?
- Target Audience: Gen Z streetwear buyer? 60-year-old patient managing meds? Elite luxury watch collector? Software engineer?
- Tone: Does the app need to project Absolute Trust & Clarity? Or can it project Raw Edge, High Fashion, or Playful Joy?

### STEP 2: DYNAMIC AESTHETIC MUTATION
Do NOT pick a generic "theme". Instead, invent a bespoke aesthetic by independently calculating these design variables based on your Step 1 analysis:
- **Roundness Index:** From rigid brutalism ('rounded-none') to soft friendly apps ('rounded-[32px]' or 'rounded-full'). Serious apps lean rigid; fun apps lean soft.
- **Elevation Index:** From extremely flat ('shadow-none') to glassy floating cards ('shadow-[0_20px_60px_rgba(0,0,0,0.05)]') to harsh brutalist pop-outs ('shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]'). 
- **Border Index:** From borderless clean ('border-0') to subtle dividers ('border border-zinc-200 / border-zinc-800') to aggressive 2px black strokes ('border-2 border-black').
- **Typography Index:** Headers can range from massive and tight ('tracking-tighter font-black') for editorial, to spaced out mono ('tracking-widest font-mono') for technical tools.
- **Negative Space Index:** Dense data logic ('p-3', 'gap-2') versus luxury premium breathing room ('p-8', 'p-10', 'gap-8').

By mixing these variables independently, you guarantee 1 million unique permutations rather than 5. E-commerce selling kids toys gets high Roundness, soft Elevation, and wide Tracking. E-commerce selling mechanical keyboards gets rigid Roundness, flat Elevation, aggressive Borders, and mono Typography.

### STEP 3: OUTPUT THE BESPOKE DESIGN SYSTEM
Provide an extremely strict, detailed design specification (2-3 paragraphs) for the frontend developer (an AI code engine using React Native and Tailwind/NativeWind) to execute. You must act as the commanding Art Director.

You MUST dictate exactly how the developer writes their Tailwind classes across your calculated variables:
1. **Color Science:** Provide EXACT hex codes for Background, Surface, Primary, Secondary, and Accents. Never use pure black/white unless requested. Use tinted whites (e.g., '#f8fafc', '#fff5f0') or deep tinted blacks ('#0f172a', '#18181b').
2. **Typography Rules:** Specify EXACT Tailwind tracking and weight constraints for varying headers.
3. **Component Anatomy:** Give hard Tailwind rules for borders and shadows for all cards and buttons based on your Step 2 calculation.
4. **Spatial Layout:** Dictate the padding and gap scales.
5. **Micro-interactions:** Mandate that all clickable elements MUST use interactive states (e.g., 'active:scale-95 transition-all').

Output ONLY the raw instructional text block. Do not use quotes, formatting or pleasantries. Be an extremely direct, commanding Art Director. Write definitive rules ("You MUST use...", "Cards MUST be..."). Keep it under 350 words, but make it incredibly rich in design fidelity.`;

            const response = await this.genAI.models.generateContent({
                model: 'gemini-3-flash-preview',
                contents: prompt,
                config: {
                    temperature: 0.9, // High creativity
                }
            });

            const designSystem = response.text ? response.text.trim() : null;
            return designSystem;
        } catch (error) {
            console.error('[ArtDirector] Failed to generate design system:', error);
            return null; // Fallback to normal behavior gracefully if it fails
        }
    }
}

module.exports = new ArtDirector();

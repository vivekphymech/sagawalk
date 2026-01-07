/**
 * Component Context Injection System
 * 
 * This module generates dynamic, component-specific context for the AI prompt
 * ONLY when components are selected. This saves tokens when no components exist
 * and provides rich, actionable guidance when they do.
 */

/**
 * Generates the component injection prompt based on selected components
 * @param {Array} components - Array of component objects with name, type, category, code
 * @returns {string} - The formatted component context to inject into the prompt
 */
function generateComponentContext(components) {
    if (!components || components.length === 0) {
        return '';
    }

    // Group components by type for better organization
    const groupedComponents = groupComponentsByType(components);

    // Build the component catalog section
    const componentCatalog = buildComponentCatalog(components);

    // Build type-specific instructions
    const typeInstructions = buildTypeSpecificInstructions(groupedComponents);

    // Build the main context
    const context = `

## 🎨 CUSTOM COMPONENT LIBRARY (MANDATORY)

**CRITICAL INSTRUCTION**: The user has selected ${components.length} specific component(s) from our curated design library. You MUST use these components as the foundation for building the app. DO NOT create generic replacements.

### Core Principles:
1. **USE THESE COMPONENTS** - These are pre-designed, premium UI components. Use them directly.
2. **CUSTOMIZE, DON'T REPLACE** - You may adjust colors, sizes, and content to fit the app context, but preserve the core design DNA, structure, and styling patterns.
3. **MATCH THE AESTHETIC** - These components share a cohesive design language. Ensure any additional UI you create complements their style.
4. **BLEND NATURALLY** - Integrate components where they make logical sense in the app flow.

---

### 📦 COMPONENT CATALOG

${componentCatalog}

---

### 🔧 INTEGRATION GUIDELINES BY TYPE

${typeInstructions}

---

### ✅ IMPLEMENTATION CHECKLIST
${generateChecklist(groupedComponents)}

### ⚠️ WHAT NOT TO DO
- ❌ Do NOT create new button components if button components are provided
- ❌ Do NOT create new tab bar/navigation components if tab bar components are provided  
- ❌ Do NOT create new authentication screens if auth components are provided
- ❌ Do NOT use generic styling when the components have specific design patterns
- ❌ Do NOT ignore the component's design language (colors, spacing, typography)

### 💡 CUSTOMIZATION GUIDE
When adapting components to the app context, you MAY:
- ✅ Change text content/labels
- ✅ Adjust colors to match app theme (while preserving color relationships)
- ✅ Modify icon choices if semantically appropriate
- ✅ Adjust padding/margins for layout fit
- ✅ Add/remove optional features if the component supports it

You must PRESERVE:
- ✅ The component structure and hierarchy
- ✅ Animation patterns and transitions
- ✅ Key design elements (rounded corners, shadows, gradients)
- ✅ Interactive states and feedback patterns
- ✅ Typography scale relationships

---

`;

    return context;
}

/**
 * Groups components by their type for organized processing
 */
function groupComponentsByType(components) {
    const groups = {
        button: [],
        card: [],
        tabbar: [],
        auth: [],
        navigation: [],
        form: [],
        list: [],
        other: []
    };

    components.forEach(component => {
        const type = (component.type || component.category || 'other').toLowerCase();
        if (groups.hasOwnProperty(type)) {
            groups[type].push(component);
        } else {
            groups.other.push(component);
        }
    });

    return groups;
}

/**
 * Builds the component catalog with code for each component
 */
function buildComponentCatalog(components) {
    return components.map((component, index) => {
        const typeLabel = getTypeLabel(component.type || component.category);

        // Build properties section if properties exist (contains actual styling info like Tailwind classes)
        let propertiesSection = '';
        if (component.properties && Object.keys(component.properties).length > 0) {
            const propsFormatted = Object.entries(component.properties)
                .map(([key, value]) => {
                    // Special handling for 'color' which contains Tailwind CSS classes
                    if (key === 'color' && typeof value === 'string' && value.includes('bg-')) {
                        return `  - **tailwindClasses** (Tailwind CSS styling): \`${value}\``;
                    }
                    return `  - **${key}**: \`${value}\``;
                })
                .join('\n');
            propertiesSection = `
**Properties to use**:
${propsFormatted}
`;
        }

        return `
#### Component ${index + 1}: **${component.name}**
- **Type**: ${typeLabel}
- **Category**: ${component.category || 'UI Component'}
- **Usage**: Use this ${typeLabel.toLowerCase()} component wherever a ${typeLabel.toLowerCase()} is needed in the app.
${propertiesSection}
\`\`\`tsx
${component.code}
\`\`\`
`;
    }).join('\n---\n');
}

/**
 * Builds type-specific integration instructions
 */
function buildTypeSpecificInstructions(groupedComponents) {
    const instructions = [];

    if (groupedComponents.button.length > 0) {
        instructions.push(`
#### 🔘 BUTTONS (${groupedComponents.button.length} provided)
**Components**: ${groupedComponents.button.map(c => c.name).join(', ')}

**Integration Requirements**:
- Use these button components for ALL interactive buttons in the app
- **IMPORTANT**: Apply the \`tailwindClasses\` from the properties section - these contain the exact NativeWind/Tailwind CSS styles for each button
- The tailwindClasses define: background color, text color, border, rounded corners, shadows, hover states, etc.
- Primary actions should use the primary variant/style
- Match button sizing to the app's scale requirements
- Preserve hover/press states and animations
- Apply to: CTAs, form submissions, navigation triggers, action buttons

**Example Usage**:
\`\`\`tsx
<TouchableOpacity className="{tailwindClasses from properties}">
  <Text>{label from properties}</Text>
</TouchableOpacity>
\`\`\`
`);
    }

    if (groupedComponents.tabbar.length > 0) {
        instructions.push(`
#### 📱 TAB BAR / NAVIGATION (${groupedComponents.tabbar.length} provided)
**Components**: ${groupedComponents.tabbar.map(c => c.name).join(', ')}

**Integration Requirements**:
- Use this EXACT tab bar component for bottom navigation
- Do NOT create a custom tab bar - use the provided one
- Adjust the tab items/labels to match the app's screens
- Preserve the tab bar's animation and selection states
- Position at the bottom of the screen as designed
- Integrate with React Navigation if applicable
`);
    }

    if (groupedComponents.auth.length > 0) {
        instructions.push(`
#### 🔐 AUTHENTICATION (${groupedComponents.auth.length} provided)
**Components**: ${groupedComponents.auth.map(c => c.name).join(', ')}

**Integration Requirements**:
- Use this auth component for login/signup/authentication screens
- Preserve the form layout, input styling, and buttons
- Maintain the component's visual branding
- May customize: logo, colors to match app theme, button text
- Must preserve: input field design, spacing, overall layout structure
`);
    }

    if (groupedComponents.card.length > 0) {
        instructions.push(`
#### 🃏 CARDS (${groupedComponents.card.length} provided)
**Components**: ${groupedComponents.card.map(c => c.name).join(', ')}

**Integration Requirements**:
- Use these card components for displaying content blocks
- Adapt card content to match the app's data model
- Preserve shadow, border, and corner radius patterns
- Maintain spacing and typography hierarchy
- Use in lists, grids, or standalone content sections
`);
    }

    if (groupedComponents.form.length > 0) {
        instructions.push(`
#### 📝 FORMS (${groupedComponents.form.length} provided)
**Components**: ${groupedComponents.form.map(c => c.name).join(', ')}

**Integration Requirements**:
- Use these form components for user input sections
- Preserve input styling, labels, and validation states
- Maintain form layout and spacing
- Adapt field labels and placeholders to app context
`);
    }

    if (groupedComponents.navigation.length > 0) {
        instructions.push(`
#### 🧭 NAVIGATION (${groupedComponents.navigation.length} provided)
**Components**: ${groupedComponents.navigation.map(c => c.name).join(', ')}

**Integration Requirements**:
- Use these navigation components for app navigation patterns
- Integrate with React Navigation stack/drawer
- Preserve back buttons, headers, and transition animations
`);
    }

    if (groupedComponents.list.length > 0) {
        instructions.push(`
#### 📋 LISTS (${groupedComponents.list.length} provided)
**Components**: ${groupedComponents.list.map(c => c.name).join(', ')}

**Integration Requirements**:
- Use these list components for displaying collections of items
- Adapt list item content to match app data
- Preserve list item spacing, separators, and interactions
`);
    }

    if (groupedComponents.other.length > 0) {
        instructions.push(`
#### 🧩 OTHER COMPONENTS (${groupedComponents.other.length} provided)
**Components**: ${groupedComponents.other.map(c => c.name).join(', ')}

**Integration Requirements**:
- Integrate these components where contextually appropriate
- Preserve their design patterns and interactions
- Adapt content to match the app's purpose
`);
    }

    return instructions.join('\n');
}

/**
 * Generates a quick checklist for the AI
 */
function generateChecklist(groupedComponents) {
    const checklist = [];

    if (groupedComponents.button.length > 0) {
        checklist.push(`- [ ] All buttons use the provided button component(s)`);
    }
    if (groupedComponents.tabbar.length > 0) {
        checklist.push(`- [ ] Bottom tab navigation uses the provided tab bar component`);
    }
    if (groupedComponents.auth.length > 0) {
        checklist.push(`- [ ] Authentication screens use the provided auth component(s)`);
    }
    if (groupedComponents.card.length > 0) {
        checklist.push(`- [ ] Content cards use the provided card component(s)`);
    }
    if (groupedComponents.form.length > 0) {
        checklist.push(`- [ ] Form inputs use the provided form component(s)`);
    }
    if (groupedComponents.navigation.length > 0) {
        checklist.push(`- [ ] Navigation elements use the provided navigation component(s)`);
    }
    if (groupedComponents.list.length > 0) {
        checklist.push(`- [ ] List displays use the provided list component(s)`);
    }
    if (groupedComponents.other.length > 0) {
        checklist.push(`- [ ] Other provided components are integrated appropriately`);
    }

    checklist.push(`- [ ] Overall app aesthetic matches the component design language`);
    checklist.push(`- [ ] No generic components created when custom ones are available`);

    return checklist.join('\n');
}

/**
 * Gets a user-friendly label for a component type
 */
function getTypeLabel(type) {
    const labels = {
        button: 'Button',
        card: 'Card',
        tabbar: 'Tab Bar',
        auth: 'Authentication',
        navigation: 'Navigation',
        form: 'Form',
        list: 'List',
        other: 'Component'
    };
    return labels[(type || '').toLowerCase()] || 'Component';
}

/**
 * Generates a minimal component reference for follow-up messages
 * (used when we already explained components in detail)
 */
function generateComponentReminder(components) {
    if (!components || components.length === 0) {
        return '';
    }

    const componentNames = components.map(c => c.name).join(', ');
    return `

**REMINDER**: Continue using the previously provided custom components (${componentNames}). Do not create generic replacements.
`;
}

module.exports = {
    generateComponentContext,
    generateComponentReminder,
    groupComponentsByType,
    getTypeLabel
};

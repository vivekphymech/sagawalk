const { XMLParser } = require('fast-xml-parser');

class BlueprintParser {
    constructor() {
        this.parser = new XMLParser({
            ignoreAttributes: false,
            attributeNamePrefix: "@_",
            allowBooleanAttributes: true
        });
    }

    /**
     * Parse XML blueprint string → structured JS object
     * @param {string} xmlString - The XML blueprint string
     * @returns {Object|null} - The parsed blueprint object, or null on failure
     */
    parse(xmlString) {
        if (!xmlString) return null;
        try {
            const parsed = this.parser.parse(xmlString);
            if (parsed && parsed.sagawalkBlueprint) {
                return parsed.sagawalkBlueprint;
            }
            return null;
        } catch (error) {
            console.error('[BlueprintParser] ❌ Failed to parse XML:', error.message);
            return null;
        }
    }

    /**
     * Validate that required sections and fields exist
     * @param {Object} blueprint - The parsed blueprint object
     * @returns {boolean} - True if valid, false otherwise
     */
    validate(blueprint) {
        if (!blueprint) return false;

        // Check required sections
        if (!blueprint.appMeta) {
            console.warn('[BlueprintParser] ⚠️ Missing <appMeta> section');
            return false;
        }
        if (!blueprint.appMeta.name || !blueprint.appMeta.slug) {
            console.warn('[BlueprintParser] ⚠️ Missing app name or slug in <appMeta>');
            return false;
        }
        if (!blueprint.screens) {
            console.warn('[BlueprintParser] ⚠️ Missing <screens> section');
            return false;
        }
        if (!blueprint.navigation) {
            console.warn('[BlueprintParser] ⚠️ Missing <navigation> section');
            return false;
        }
        if (!blueprint.dataModels) {
            console.warn('[BlueprintParser] ⚠️ Missing <dataModels> section');
            return false;
        }

        return true;
    }

    /**
     * Generate a human-readable markdown summary of the blueprint
     * @param {Object} blueprint - The parsed blueprint object
     * @returns {string} - Markdown formatted summary
     */
    generateSummary(blueprint) {
        if (!blueprint) return 'No architecture details available.';

        const meta = blueprint.appMeta || {};
        const name = meta.name || 'SagaWalk App';
        const category = meta.category || 'general';
        const description = meta.description || '';

        let summary = `### 📱 ${name}\n`;
        if (description) {
            summary += `> ${description}\n\n`;
        }
        summary += `- **Category:** ${category}\n`;

        // Parse requirements
        if (blueprint.requirements && blueprint.requirements.feature) {
            summary += `\n**Core Requirements:**\n`;
            const features = Array.isArray(blueprint.requirements.feature)
                ? blueprint.requirements.feature
                : [blueprint.requirements.feature];
            
            features.forEach(f => {
                const priority = f['@_priority'] || 'core';
                const text = typeof f === 'object' ? f['#text'] || '' : f;
                summary += `- [ ] ${text} (${priority})\n`;
            });
        }

        // Parse screens
        if (blueprint.screens && blueprint.screens.screen) {
            summary += `\n**Screens & UI Structure:**\n`;
            const screens = Array.isArray(blueprint.screens.screen)
                ? blueprint.screens.screen
                : [blueprint.screens.screen];

            screens.forEach(s => {
                const screenName = s['@_name'] || 'UnnamedScreen';
                const screenType = s['@_type'] || 'stack';
                const tabLabel = s['@_tabLabel'] ? ` (Tab: "${s['@_tabLabel']}")` : '';
                summary += `- **${screenName}** [type: ${screenType}]${tabLabel}\n`;
            });
        }

        // Parse Backend / Data Models
        const backend = blueprint.dataModels?.['@_backend'] || 'local';
        summary += `\n- **Backend Type:** ${backend.toUpperCase()}\n`;

        if (backend === 'convex' && blueprint.dataModels?.table) {
            summary += `\n**Convex Tables:**\n`;
            const tables = Array.isArray(blueprint.dataModels.table)
                ? blueprint.dataModels.table
                : [blueprint.dataModels.table];

            tables.forEach(t => {
                const tableName = t['@_name'];
                const fields = [];
                if (t.field) {
                    const fieldArray = Array.isArray(t.field) ? t.field : [t.field];
                    fieldArray.forEach(f => {
                        const optional = f['@_optional'] === 'true' || f['@_required'] === 'false' ? ' (optional)' : '';
                        fields.push(`${f['@_name']}: ${f['@_type']}${optional}`);
                    });
                }
                summary += `- \`${tableName}\`: { ${fields.join(', ')} }\n`;
            });
        } else if (backend === 'local' && blueprint.dataModels?.localState) {
            summary += `\n**Local State Entities:**\n`;
            const states = Array.isArray(blueprint.dataModels.localState)
                ? blueprint.dataModels.localState
                : [blueprint.dataModels.localState];

            states.forEach(s => {
                const stateName = s['@_name'];
                const stateType = s['@_type'] || 'any';
                summary += `- \`${stateName}\` (${stateType})\n`;
            });
        }

        // Parse custom packages
        if (blueprint.dependencies && blueprint.dependencies.install) {
            const deps = Array.isArray(blueprint.dependencies.install)
                ? blueprint.dependencies.install
                : [blueprint.dependencies.install];
            summary += `\n**Dependencies:** ${deps.join(', ')}\n`;
        }

        return summary;
    }

    /**
     * Extract just the app metadata
     * @param {Object} blueprint - The parsed blueprint object
     * @returns {Object} - Metadata
     */
    getAppMeta(blueprint) {
        if (!blueprint || !blueprint.appMeta) return { name: 'SagaWalk App', slug: 'sagawalk-app' };
        return {
            name: blueprint.appMeta.name || 'SagaWalk App',
            slug: blueprint.appMeta.slug || 'sagawalk-app',
            category: blueprint.appMeta.category || 'utility',
            description: blueprint.appMeta.description || ''
        };
    }
}

module.exports = BlueprintParser;

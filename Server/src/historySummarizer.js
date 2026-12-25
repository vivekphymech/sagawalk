const OpenAI = require('openai');

/**
 * History Summarizer - Intelligent conversation history optimization
 * Uses Baseten AI to compress old messages while preserving context quality
 */
class HistorySummarizer {
    constructor() {
        this._client = null;
        this.recentMessagesCount = 4; // Keep last 2 user-AI pairs in full
        this.summaryCache = new Map(); // Cache summaries to avoid re-processing
    }

    _getClient() {
        if (!this._client) {
            const apiKey = process.env.OPENROUTER_API_KEY;
            if (!apiKey) {
                throw new Error('OPENROUTER_API_KEY is not configured in Server/.env');
            }
            this._client = new OpenAI({
                apiKey,
                baseURL: 'https://openrouter.ai/api/v1',
            });
        }
        return this._client;
    }

    /**
     * Optimizes conversation history by summarizing old messages
     * @param {Array} history - Full conversation history
     * @returns {Object} - { summary, recentMessages, optimized, savedMessages }
     */
    async optimizeHistory(history) {
        const totalMessages = history.length;

        // Short conversation - no optimization needed
        if (totalMessages <= this.recentMessagesCount) {
            return {
                summary: null,
                recentMessages: history,
                optimized: false,
                savedMessages: 0
            };
        }

        // Split into old (to summarize) and recent (keep full)
        const oldMessages = history.slice(0, -this.recentMessagesCount);
        const recentMessages = history.slice(-this.recentMessagesCount);

        // Check cache first
        const summaryKey = this.getSummaryKey(oldMessages);
        const cachedSummary = this.summaryCache.get(summaryKey);

        let summary;
        if (cachedSummary) {
            summary = cachedSummary;
            console.log('[Summarizer] ✅ Using cached summary');
        } else {
            // Generate new summary using AI
            console.log('[Summarizer] 🤖 Generating AI summary for', oldMessages.length, 'messages');
            summary = await this.generateSummary(oldMessages);
            this.summaryCache.set(summaryKey, summary);
            console.log('[Summarizer] ✅ Generated and cached summary');
        }

        return {
            summary,
            recentMessages,
            optimized: true,
            savedMessages: oldMessages.length
        };
    }

    /**
     * Uses Baseten AI to summarize old messages
     */
    async generateSummary(messages) {
        try {
            // Prepare conversation for summarization
            const conversationText = this.formatMessagesForSummary(messages);

            const prompt = `You are a conversation summarizer for an AI app builder agent.

TASK: Summarize the following conversation history into a concise format that preserves:
1. User's requests and intentions
2. Key decisions made
3. Files created or modified (names only, not full content)
4. Important feature implementations
5. Any components or libraries used

IGNORE:
- Full code/file contents (codebase is sent separately)
- Verbose explanations
- Duplicate information
- Technical implementation details

Output a bullet-point summary in 200-400 words max. Be concise but preserve key context.

CONVERSATION TO SUMMARIZE:
${conversationText}

SUMMARY:`;

            const response = await this._getClient().chat.completions.create({
                model: process.env.OPENROUTER_MODEL || 'moonshotai/kimi-k2.5',
                messages: [{ role: 'user', content: prompt }],
                temperature: 0.3,
                max_tokens: 600,
            });

            return response.choices[0].message.content;

        } catch (error) {
            console.error('[Summarizer] ❌ Failed to generate AI summary:', error.message);

            // Fallback: Simple extraction without AI
            return this.createSimpleSummary(messages);
        }
    }

    /**
     * Formats messages for the summarization prompt
     */
    formatMessagesForSummary(messages) {
        const formatted = [];

        messages.forEach((msg, index) => {
            const role = msg.role === 'assistant' ? 'AI' : 'User';
            let content = msg.content;

            // For AI responses, extract only key info (not full code)
            if (msg.role === 'assistant') {
                content = this.extractKeyInfoFromAIResponse(content);
            }

            // For user messages, remove component context blocks
            if (msg.role === 'user') {
                content = this.cleanUserMessage(content);
            }

            formatted.push(`${role} (Message ${index + 1}): ${content}`);
        });

        return formatted.join('\n\n');
    }

    /**
     * Extracts key decisions from AI response (removes full code)
     */
    extractKeyInfoFromAIResponse(aiResponse) {
        let summary = '';

        // Strip blueprint XML from response
        aiResponse = aiResponse.replace(/<sagawalkBlueprint[\s\S]*?<\/sagawalkBlueprint>/g, '[Blueprint generated]');

        // Extract intro text (before first artifact)
        const introMatch = aiResponse.match(/^(.*?)<sagawalkArtifact/s);
        if (introMatch) {
            summary += introMatch[1].trim().substring(0, 200) + '... ';
        }

        // Extract file paths created
        const fileRegex = /<sagawalkArtifact type="file" filePath="([^"]+)"/g;
        const files = [];
        let match;
        while ((match = fileRegex.exec(aiResponse)) !== null) {
            files.push(match[1]);
        }
        if (files.length > 0) {
            summary += `\nFiles created/modified: ${files.join(', ')}`;
        }

        // Extract npm installs
        const npmRegex = /npm install ([^\n<]+)/g;
        const packages = [];
        while ((match = npmRegex.exec(aiResponse)) !== null) {
            packages.push(match[1].trim());
        }
        if (packages.length > 0) {
            summary += `\nInstalled: ${packages.join(', ')}`;
        }

        return summary.substring(0, 500); // Truncate
    }

    /**
     * Removes component context blocks from user messages
     */
    cleanUserMessage(userMessage) {
        let cleaned = userMessage;

        // Remove component context
        cleaned = cleaned.replace(/## 🎨 CUSTOM COMPONENT LIBRARY.*?---\s*/gs, '');
        cleaned = cleaned.replace(/CURRENT PROJECT STATE:.*$/s, '');
        cleaned = cleaned.replace(/---\s*## USER REQUEST\s*/g, '');
        cleaned = cleaned.replace(/\*\*REMINDER\*\*:.*?\n/g, '');

        return cleaned.trim().substring(0, 300);
    }

    /**
     * Generates cache key for message batch
     */
    getSummaryKey(messages) {
        // Simple hash based on message count and first/last content
        const firstContent = messages[0]?.content?.substring(0, 50) || '';
        const lastContent = messages[messages.length - 1]?.content?.substring(0, 50) || '';
        return `${messages.length}_${firstContent}_${lastContent}`.replace(/\s/g, '_');
    }

    /**
     * Fallback: Create simple summary without AI (if AI fails)
     */
    createSimpleSummary(messages) {
        const lines = ['## Previous Conversation Summary (Fallback)', ''];

        messages.forEach((msg, i) => {
            if (msg.role === 'user') {
                const cleaned = this.cleanUserMessage(msg.content);
                lines.push(`- Message ${i + 1}: ${cleaned}`);
            } else if (msg.role === 'assistant') {
                // Extract file names only
                const fileRegex = /<sagawalkArtifact type="file" filePath="([^"]+)"/g;
                const files = [];
                let match;
                while ((match = fileRegex.exec(msg.content)) !== null) {
                    files.push(match[1]);
                }
                if (files.length > 0) {
                    lines.push(`  → AI created: ${files.join(', ')}`);
                }
            }
        });

        return lines.join('\n');
    }

    /**
     * Estimates token count (rough approximation: 4 chars ≈ 1 token)
     */
    estimateTokens(text) {
        return Math.ceil(text.length / 4);
    }
}

module.exports = HistorySummarizer;

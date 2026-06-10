const EventEmitter = require('events');

class MessageProcessor extends EventEmitter {
    constructor() {
        super();
        this.buffer = '';
        this.currentTextChunk = '';
        this.isProcessingXML = false;
        this.phase = 'intro'; // 'intro', 'operations', 'conclusion'
        this.introText = '';
        this.conclusionText = '';
        this.hasSeenFirstXML = false;
        this.hasEmittedIntro = false;
        this.hasEmittedConclusion = false;
        this.lastEmittedIntroLength = 0; // Track how much intro text has been emitted
        this.processedIntroChunks = new Set(); // Track processed intro chunks
        this.processedConclusionChunks = new Set(); // Track processed conclusion chunks
    }

    processChunk(chunk) {
        this.buffer += chunk;

        // Process the buffer to extract text and XML
        this.extractTextAndXML();
    }

    extractTextAndXML() {
        let processedUpTo = 0;

        while (true) {
            const xmlStart = this.buffer.indexOf('<sagawalkArtifact', processedUpTo);

            if (xmlStart === -1) {
                // No more XML tags, check if we have a partial tag at the end
                const partialTagStart = this.buffer.indexOf('<', processedUpTo);

                if (partialTagStart !== -1) {
                    // We have a '<', process text up to it
                    const safeText = this.buffer.slice(processedUpTo, partialTagStart);
                    if (safeText) {
                        this.handleTextContent(safeText);
                    }
                    processedUpTo = partialTagStart;
                } else {
                    // No '<', safe to process everything
                    const remainingText = this.buffer.slice(processedUpTo);
                    if (remainingText) {
                        this.handleTextContent(remainingText);
                    }
                    processedUpTo = this.buffer.length;
                }
                break;
            }

            // There's text before the XML tag
            if (xmlStart > processedUpTo) {
                const textBeforeXML = this.buffer.slice(processedUpTo, xmlStart);
                if (textBeforeXML) {
                    this.handleTextContent(textBeforeXML);
                }
            }

            // Find the end of the XML tag
            const tagEnd = this.buffer.indexOf('>', xmlStart);
            if (tagEnd === -1) {
                // Incomplete tag - advance processedUpTo to xmlStart so text
                // before the tag isn't re-emitted on subsequent chunks
                processedUpTo = xmlStart;
                break;
            }

            const isSelfClosing = this.buffer.charAt(tagEnd - 1) === '/';
            let xmlEnd;

            if (isSelfClosing) {
                xmlEnd = tagEnd + 1;
            } else {
                const closingTag = this.buffer.indexOf('</sagawalkArtifact>', tagEnd);
                if (closingTag === -1) {
                    // Incomplete XML - advance processedUpTo to xmlStart so text
                    // before the tag isn't re-emitted on subsequent chunks
                    processedUpTo = xmlStart;
                    break;
                }
                xmlEnd = closingTag + '</sagawalkArtifact>'.length;
            }

            // Extract the complete XML tag
            const xmlTag = this.buffer.slice(xmlStart, xmlEnd);

            // Extract metadata for user-friendly messages
            const type = this.extractAttribute(xmlTag, 'type');
            const filePath = this.extractAttribute(xmlTag, 'filePath');

            // Handle first XML encounter - transition to operations phase
            if (!this.hasSeenFirstXML) {
                this.hasSeenFirstXML = true;
                this.phase = 'operations';

                // Emit phase transition (intro text was already emitted incrementally)
                this.emit('phaseTransition', { from: 'intro', to: 'operations' });
            }

            // Emit processing event
            this.emit('xmlProcessing', { type, filePath, xmlTag });

            // Reset conclusion text — only text AFTER the last artifact matters.
            // This prevents the model's "thinking" text between artifact batches
            // from being included in the summary.
            this.conclusionText = '';

            processedUpTo = xmlEnd;
        }

        // Keep unprocessed part in buffer
        this.buffer = this.buffer.slice(processedUpTo);
    }

    handleTextContent(text) {
        if (this.phase === 'intro') {
            // Dedup: skip if this exact text chunk was just emitted
            // (happens when buffer re-processes due to partial XML tags)
            if (this.introText.length > 0 && this.introText.endsWith(text)) {
                return; // Already processed this text
            }
            this.introText += text;
            this.emit('introText', text);
            this.hasEmittedIntro = true;

        } else if (this.phase === 'operations') {
            // During operations, just accumulate conclusion text but don't emit
            this.conclusionText += text;
        } else if (this.phase === 'conclusion') {
            // We're already in conclusion phase
            // Do nothing here - conclusion text is only emitted once in finalize()
        }
    }

    // Simple hash function for text deduplication
    hashString(str) {
        let hash = 0;
        for (let i = 0; i < str.length; i++) {
            const char = str.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash; // Convert to 32bit integer
        }
        return hash;
    }

    extractAttribute(tag, attributeName) {
        const regex = new RegExp(`${attributeName}\\s*=\\s*["']([^"']*)["']`, 'i');
        const match = tag.match(regex);
        return match ? match[1] : null;
    }

    // Get user-friendly message for processing activities
    getProcessingMessage(type, filePath) {
        switch (type) {
            case 'folder':
                return `📁 Creating folder: ${filePath}`;
            case 'file':
                const fileName = filePath ? filePath.split('/').pop() : 'file';
                const folderPath = filePath ? filePath.substring(0, filePath.lastIndexOf('/')) : '';
                return `📄 Creating file: ${fileName}${folderPath ? ` in ${folderPath}` : ''}`;
            case 'shell':
                return `⚡ Running setup commands...`;
            default:
                return `🔧 Processing ${type}...`;
        }
    }

    finalize() {
        // Process any remaining buffer content
        if (this.buffer.trim()) {
            console.log('MessageProcessor: Processing final buffer content:', this.buffer.substring(0, 100) + '...');
            // Only process remaining buffer if we're not already in conclusion phase
            if (this.phase !== 'conclusion') {
                this.handleTextContent(this.buffer);
            }
        }

        // Transition to conclusion phase and emit any accumulated conclusion text
        if (this.phase === 'operations' && this.conclusionText.trim() && !this.hasEmittedConclusion) {
            this.phase = 'conclusion';
            this.emit('phaseTransition', { from: 'operations', to: 'conclusion' });

            // Clean up any XML tags before emitting
            let cleanConclusion = this.conclusionText.trim();
            cleanConclusion = cleanConclusion.replace(/<sagawalkArtifact[^>]*>[\s\S]*$/g, '');
            cleanConclusion = cleanConclusion.replace(/<sagawalkArtifact[^>]*>.*?<\/sagawalkArtifact>/gs, '');
            cleanConclusion = cleanConclusion.replace(/<sagawalkArtifact.*?>/gs, '');
            cleanConclusion = cleanConclusion.replace(/<sagawalk.*?>/gs, '');
            cleanConclusion = cleanConclusion.replace(/<sag.*?>/gs, '');
            cleanConclusion = cleanConclusion.replace(/<\/sag.*?>/gs, '');

            // Process the conclusion text to remove duplicates
            // First, identify if this is a bullet point list (common in summaries)
            if (cleanConclusion.includes('•')) {
                // Extract the header text (usually "This creates a..." or similar)
                const headerMatch = cleanConclusion.match(/^(.*?)(?=\n\s*•)/s);
                const headerText = headerMatch ? headerMatch[1].trim() : '';

                // Extract all bullet points and their content
                const bulletPointPattern = /•\s*(.*?)(?=\n\s*•|\n\s*\n|$)/gs;
                const bulletPoints = new Map(); // Use Map to maintain order but prevent duplicates

                let match;
                while ((match = bulletPointPattern.exec(cleanConclusion)) !== null) {
                    const pointContent = match[1].trim();
                    // Use the first sentence or the whole content as key to detect duplicates
                    const key = pointContent.split('.')[0].trim();
                    if (!bulletPoints.has(key)) {
                        bulletPoints.set(key, pointContent);
                    }
                }

                // Extract footer text (usually "App Ready!" or similar)
                const footerMatch = cleanConclusion.match(/(\n\s*\n.*?)$/s);
                const footerText = footerMatch ? footerMatch[1].trim() : 'App Ready! 🎉\n\nLIVE\n\nYour app is now running and ready to preview';

                // Reconstruct the conclusion with unique bullet points
                cleanConclusion = headerText + '\n\n';
                bulletPoints.forEach(point => {
                    cleanConclusion += '• ' + point + '\n\n';
                });
                cleanConclusion += footerText;
            }

            // Emit the cleaned conclusion text only once
            this.emit('conclusionText', cleanConclusion);
            this.hasEmittedConclusion = true;
            // Clear the conclusion text to prevent re-emission
            this.conclusionText = '';
        } else if (this.phase === 'conclusion' && !this.hasEmittedConclusion && this.conclusionText.trim()) {
            // If we're already in conclusion phase but haven't emitted yet, process and emit once
            let cleanConclusion = this.conclusionText.trim();
            cleanConclusion = cleanConclusion.replace(/<sagawalkArtifact[^>]*>[\s\S]*$/g, '');
            cleanConclusion = cleanConclusion.replace(/<sagawalkArtifact[^>]*>.*?<\/sagawalkArtifact>/gs, '');
            cleanConclusion = cleanConclusion.replace(/<sagawalkArtifact.*?>/gs, '');
            cleanConclusion = cleanConclusion.replace(/<sagawalk.*?>/gs, '');
            cleanConclusion = cleanConclusion.replace(/<sag.*?>/gs, '');
            cleanConclusion = cleanConclusion.replace(/<\/sag.*?>/gs, '');

            this.emit('conclusionText', cleanConclusion);
            this.hasEmittedConclusion = true;
            this.conclusionText = '';
        }

        // If we never saw any XML (no operations), emit all accumulated text as intro
        if (!this.hasSeenFirstXML && this.introText.trim() && !this.hasEmittedIntro) {
            this.emit('introText', this.introText.trim());
            this.hasEmittedIntro = true;
        }
    }
}

module.exports = MessageProcessor;

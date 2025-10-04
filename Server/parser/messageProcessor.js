const EventEmitter = require('events');

class MessageProcessor extends EventEmitter {
    constructor() {
        super();
        this.buffer = '';
        this.phase = 'intro'; // 'intro', 'operations', 'accumulating_conclusion', 'conclusion_sent'
        this.introText = '';
        this.conclusionText = '';
        this.hasSeenFirstXML = false;
        this.conclusionSent = false; // Ensure conclusion is only sent once
        this.introSent = false; // Ensure intro is only sent once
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
                // No more XML tags, everything from processedUpTo is text
                const remainingText = this.buffer.slice(processedUpTo);
                if (remainingText.trim()) {
                    this.handleTextContent(remainingText);
                }
                processedUpTo = this.buffer.length;
                break;
            }
            
            // There's text before the XML tag
            if (xmlStart > processedUpTo) {
                const textBeforeXML = this.buffer.slice(processedUpTo, xmlStart);
                if (textBeforeXML.trim()) {
                    this.handleTextContent(textBeforeXML);
                }
            }
            
            // Find the end of the XML tag
            const tagEnd = this.buffer.indexOf('>', xmlStart);
            if (tagEnd === -1) {
                // Incomplete tag, wait for more data
                break;
            }
            
            const isSelfClosing = this.buffer.charAt(tagEnd - 1) === '/';
            let xmlEnd;
            
            if (isSelfClosing) {
                xmlEnd = tagEnd + 1;
            } else {
                const closingTag = this.buffer.indexOf('</sagawalkArtifact>', tagEnd);
                if (closingTag === -1) {
                    // Incomplete XML, wait for more data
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
                
                // Emit intro text ONCE if we have accumulated any
                if (this.introText.trim() && !this.introSent) {
                    console.log('MessageProcessor: Emitting intro text (ONCE):', this.introText.substring(0, 50) + '...');
                    this.emit('introText', this.introText.trim());
                    this.introSent = true;
                }
                
                // Transition to operations phase
                this.phase = 'operations';
                this.emit('phaseTransition', { from: 'intro', to: 'operations' });
            }
            
            // Emit processing event
            this.emit('xmlProcessing', { type, filePath, xmlTag });
            
            processedUpTo = xmlEnd;
        }
        
        // Keep unprocessed part in buffer
        this.buffer = this.buffer.slice(processedUpTo);
    }

    handleTextContent(text) {
        if (this.phase === 'intro' && !this.introSent) {
            // Accumulate intro text until we see first XML
            this.introText += text;
        } else if (this.phase === 'operations' || this.phase === 'accumulating_conclusion') {
            // After operations start, accumulate all text as conclusion
            // We'll only emit it once when finalize() is called
            this.conclusionText += text;
            
            // Transition to accumulating_conclusion phase if we start getting text after operations
            if (this.phase === 'operations' && text.trim()) {
                this.phase = 'accumulating_conclusion';
            }
        }
        // If phase is 'conclusion_sent', ignore any further text to prevent duplicates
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
            console.log('MessageProcessor: Processing remaining buffer:', this.buffer.substring(0, 50) + '...');
            this.handleTextContent(this.buffer);
            this.buffer = ''; // Clear buffer after processing
        }
        
        // Send conclusion text ONLY if we haven't sent it yet and have content
        if (this.conclusionText.trim() && !this.conclusionSent) {
            let finalConclusionText = this.conclusionText.trim();
            
            // Clean up any XML artifacts from conclusion
            finalConclusionText = finalConclusionText.replace(/<sagawalkArtifact[\s\S]*?<\/sagawalkArtifact>/g, '').trim();
            
            // Clean up any incomplete XML artifacts from conclusion (safety check)
            const cleanedConclusion = finalConclusionText.replace(/<sagawalk[^>]*$/g, '').trim();
            
            if (cleanedConclusion) {
                console.log('MessageProcessor: FINAL - Emitting conclusion text ONCE');
                console.log('MessageProcessor: Conclusion length:', cleanedConclusion.length, 'chars');
                
                // Emit phase transition if needed
                if (this.phase !== 'conclusion_sent') {
                    this.emit('phaseTransition', { from: this.phase, to: 'conclusion' });
                }
                
                // Emit the conclusion ONCE
                this.emit('conclusionText', cleanedConclusion);
                this.conclusionSent = true;
                this.phase = 'conclusion_sent';
            }
        }
        
        // If we never saw any XML (no operations), emit intro text if not already sent
        if (!this.hasSeenFirstXML && this.introText.trim() && !this.introSent) {
            console.log('MessageProcessor: Emitting intro text as final output');
            this.emit('introText', this.introText.trim());
            this.introSent = true;
        }
    }
}

module.exports = MessageProcessor;

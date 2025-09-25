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
                this.phase = 'operations';
                
                // Emit intro text if we have accumulated any
                if (this.introText.trim()) {
                    this.emit('introText', this.introText.trim());
                }
                
                // Emit phase transition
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
        if (this.phase === 'intro') {
            // Accumulate intro text until we see first XML
            this.introText += text;
        } else if (this.phase === 'operations') {
            // During operations, any text is likely conclusion text
            this.conclusionText += text;
        } else if (this.phase === 'conclusion') {
            // Accumulate conclusion text
            this.conclusionText += text;
            this.emit('conclusionText', text);
        }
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
            this.handleTextContent(this.buffer);
        }
        
        // Transition to conclusion phase and emit any accumulated conclusion text
        if (this.phase === 'operations' && this.conclusionText.trim()) {
            this.phase = 'conclusion';
            this.emit('phaseTransition', { from: 'operations', to: 'conclusion' });
            this.emit('conclusionText', this.conclusionText.trim());
        }
        
        // If we never saw any XML (no operations), emit all accumulated text as intro
        if (!this.hasSeenFirstXML && this.introText.trim()) {
            this.emit('introText', this.introText.trim());
        }
    }
}

module.exports = MessageProcessor;

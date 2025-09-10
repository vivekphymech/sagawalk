const EventEmitter = require('events');

class MessageProcessor extends EventEmitter {
    constructor() {
        super();
        this.buffer = '';
        this.currentTextChunk = '';
        this.isProcessingXML = false;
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
                    this.currentTextChunk += remainingText;
                    this.emit('textChunk', remainingText);
                }
                break;
            }
            
            // There's text before the XML tag
            if (xmlStart > processedUpTo) {
                const textBeforeXML = this.buffer.slice(processedUpTo, xmlStart);
                if (textBeforeXML.trim()) {
                    this.currentTextChunk += textBeforeXML;
                    this.emit('textChunk', textBeforeXML);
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
            
            // Emit processing event
            this.emit('xmlProcessing', { type, filePath, xmlTag });
            
            processedUpTo = xmlEnd;
        }
        
        // Keep unprocessed part in buffer
        this.buffer = this.buffer.slice(processedUpTo);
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
        // Emit any remaining text
        if (this.currentTextChunk.trim()) {
            this.emit('finalText', this.currentTextChunk);
        }
    }
}

module.exports = MessageProcessor;

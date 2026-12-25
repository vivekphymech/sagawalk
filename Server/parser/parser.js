const { XMLParser } = require('fast-xml-parser')
const EventEmitter = require('events');

class StreamingArtifactProcessor extends EventEmitter {
    constructor(onFileContent, onShellCommand, onFolderCreate) {
        super();
        this.onFileContent = onFileContent;
        this.onShellCommand = onShellCommand;
        this.onFolderCreate = onFolderCreate;
        this.buffer = '';

        this.XMLParser = new XMLParser({
            ignoreAttributes: false,
            attributeNamePrefix: "@_",
            allowBooleanAttributes: true
        });
    }

    async processchunk(chunk) {
        this.buffer += chunk;

        while (true) {
            const start = this.buffer.indexOf('<sagawalkArtifact');
            if (start === -1) break; // No more artifacts in buffer

            const tagEnd = this.buffer.indexOf('>', start);
            if (tagEnd === -1) break; // Incomplete artifact tag

            const isSelfClosing = this.buffer.charAt(tagEnd - 1) === '/';

            let fulltag;
            let endOfFullTag;

            if (isSelfClosing) {
                fulltag = this.buffer.substring(start, tagEnd + 1);
                endOfFullTag = tagEnd + 1;
            } else {
                const end = this.buffer.indexOf('</sagawalkArtifact>', tagEnd);
                if (end === -1) break; // Incomplete artifact
                endOfFullTag = end + '</sagawalkArtifact>'.length;
                fulltag = this.buffer.substring(start, endOfFullTag);
            }

            // We have a full tag, now process it
            try {
                // Extract attributes manually to avoid XML parsing issues with content
                const openingTag = fulltag.substring(0, fulltag.indexOf('>') + 1);
                const type = this.extractAttribute(openingTag, 'type');
                const filePath = this.extractAttribute(openingTag, 'filePath');

                if (type === 'file') {
                    // Extract content manually to preserve JSX and other content
                    const content = this.extractContent(fulltag);
                    console.log(`[Parser] File: ${filePath}, Content length: ${content.length}`);
                    this.emit('processing', { type: 'file', filePath, content, message: `📄 Creating file: ${filePath.split('/').pop()}${filePath.includes('/') ? ` in ${filePath.substring(0, filePath.lastIndexOf('/'))}` : ''}` });
                    await this.onFileContent(filePath, content);
                } else if (type === 'shell') {
                    const command = this.extractContent(fulltag);
                    console.log(`[Parser] Shell command: ${command.substring(0, 50)}...`);
                    this.emit('processing', { type: 'shell', command, message: `⚡ Running setup commands...` });
                    await this.onShellCommand(command);
                } else if (type === 'folder') {
                    console.log(`[Parser] Folder: ${filePath}`);
                    this.emit('processing', { type: 'folder', filePath, message: `📁 Creating folder: ${filePath}` });
                    await this.onFolderCreate(filePath);
                }
            } catch (error) {
                console.log('Error processing artifact:', error);
            }

            // Slice the processed artifact off the buffer and loop again
            this.buffer = this.buffer.slice(endOfFullTag);
        }
    }

    /**
     * Reset the internal buffer, discarding any incomplete/truncated artifact.
     * Call this between generation phases (e.g., before self-healing) to prevent
     * leftover partial artifacts from corrupting subsequent responses.
     * @returns {string|null} The discarded buffer content, if any
     */
    resetBuffer() {
        const discarded = this.buffer;
        if (discarded && discarded.trim().length > 0) {
            const hasPartialArtifact = discarded.includes('<sagawalkArtifact');
            console.log(`[Parser] ⚠️ Resetting buffer with ${discarded.length} chars of leftover content${hasPartialArtifact ? ' (contains incomplete artifact)' : ''}`);
        }
        this.buffer = '';
        return discarded || null;
    }

    hasPendingArtifact() {
        return Boolean(this.buffer && this.buffer.includes('<sagawalkArtifact'));
    }

    getPendingArtifactInfo() {
        if (!this.hasPendingArtifact()) return null;
        const start = this.buffer.indexOf('<sagawalkArtifact');
        const tagEnd = this.buffer.indexOf('>', start);
        const openingTag = tagEnd !== -1
            ? this.buffer.substring(start, tagEnd + 1)
            : this.buffer.substring(start);
        return {
            type: this.extractAttribute(openingTag, 'type'),
            filePath: this.extractAttribute(openingTag, 'filePath'),
            bufferLength: this.buffer.length,
        };
    }

    // Helper method to extract attribute values without XML parsing
    extractAttribute(tag, attributeName) {
        const regex = new RegExp(`${attributeName}\\s*=\\s*["']([^"']*)["']`, 'i');
        const match = tag.match(regex);
        return match ? match[1] : null;
    }

    // Helper method to extract content between tags without XML parsing
    extractContent(fulltag) {
        // Find the end of the opening tag
        const openTagEnd = fulltag.indexOf('>');
        if (openTagEnd === -1) return '';

        // Find the start of the closing tag
        const closeTagStart = fulltag.lastIndexOf('</sagawalkArtifact>');
        if (closeTagStart === -1) {
            // Self-closing tag, no content
            return '';
        }

        // Extract content between the tags and preserve original formatting
        const content = fulltag.substring(openTagEnd + 1, closeTagStart);

        // Only trim leading/trailing newlines ending and starting space - string btw, preserve other whitespace
        return content.replace(/^\n+|\n+$/g, '');
    }

}

module.exports = StreamingArtifactProcessor;

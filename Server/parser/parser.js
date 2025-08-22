const {XMLParser} = require('fast-xml-parser')

class StreamingArtifactProcessor {
    constructor(onFileContent, onShellCommand, onFolderCreate) {
        this.onFileContent = onFileContent;
        this.onShellCommand = onShellCommand;
        this.onFolderCreate = onFolderCreate;
        this.buffer = '';
        
        this.XMLParser = new XMLParser({
            ignoreAttributes:false,
            attributeNamePrefix:"@_",
            allowBooleanAttributes:true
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
                const wrapped = `<root>${fulltag}</root>`;
                const parsed = this.XMLParser.parse(wrapped);
                const action = parsed.root.sagawalkArtifact;
                const type = action['@_type'];
    
                if (type === 'file') {
                    const filePath = action['@_filePath'];
                    const content = (action['#text'] || '').trim();
                    await this.onFileContent(filePath, content); // Await the async operation
                } else if (type === 'shell') {
                    const command = (action['#text'] || '').trim();
                    await this.onShellCommand(command); // Await the async operation
                } else if (type === 'folder') {
                    const folderPath = action['@_filePath'];
                    await this.onFolderCreate(folderPath); // Await the async operation
                }
            } catch (error) {
                console.log('Error processing artifact:', error);
            }
    
            // Slice the processed artifact off the buffer and loop again
            this.buffer = this.buffer.slice(endOfFullTag);
        }
    }
    
}

module.exports = StreamingArtifactProcessor;

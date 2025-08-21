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
        })}

    processchunk(chunk){
        this.buffer += chunk;
        const start = this.buffer.indexOf('<sagawalkArtifact');
        if (start === -1) return;

        const tagEnd = this.buffer.indexOf('>', start);
        if (tagEnd === -1) return;

        const isSelfClosing = this.buffer.charAt(tagEnd - 1) === '/';

        let fulltag;
        let endOfFullTag;

        if (isSelfClosing) {
            fulltag = this.buffer.substring(start, tagEnd + 1);
            endOfFullTag = tagEnd + 1;
        } else {
            const end = this.buffer.indexOf('</sagawalkArtifact>', tagEnd);
            if (end === -1) return;
            endOfFullTag = end + '</sagawalkArtifact>'.length;
            fulltag = this.buffer.substring(start, endOfFullTag);
        }

        this.buffer = this.buffer.slice(endOfFullTag);

        try{
            const wrapped = `<root>${fulltag}</root>`
            const parsed = this.XMLParser.parse(wrapped)
            const action = parsed.root.sagawalkArtifact;
            const type = action['@_type']

            if(type === 'file'){
                const filePath = action['@_filePath']
                const content = (action['#text'] || '').trim();
                this.onFileContent(filePath,content);
                
            } else if(type === 'shell') {
                const command = (action['#text'] || '').trim();
                this.onShellCommand(command);
                
            } else if(type === 'folder') {
                const folderPath = action['@_filePath'];
                this.onFolderCreate(folderPath);
                
            }

        }catch(error){
           console.log(error)
        }

    }
    
}

module.exports = StreamingArtifactProcessor;
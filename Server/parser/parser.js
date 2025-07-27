const {XMLParser} = require('fast-xml-parser')

class StreamingArtifactProcessor {
    constructor(onFileContent, onShellCommand) {
        this.onFileContent = onFileContent;
        this.onShellCommand = onShellCommand;
        this.buffer = '';
        
        this.XMLParser = new XMLParser({
            ignoreAttributes:false,
            attributeNamePrefix:"@_",
            allowBooleanAttributes:true
        })}

    processchunk(chunk){
        this.buffer += chunk;
        const start = this.buffer.indexOf('<sagawalkArtifact');
        const end = this.buffer.indexOf('</sagawalkArtifact>');
        if(start === -1 || end === -1) return;
        
        const fulltag = this.buffer.slice(start,end + '</sagawalkArtifact>'.length)
        this.buffer = this.buffer.slice(end + '</sagawalkArtifact>'.length)

        try{
            const wrapped = `<root>${fulltag}</root}`
            const parsed = this.XMLParser.parse(wrapped)
            const action = parsed.root;
            const type = action['@_type']

            if(type === 'file'){
                const filePath = action['@_filePath']
                const content = action['#text' || ''].trim();
                this.onFileContent(filePath,content);
                
            } else if(type === 'shell') {
                const command = action['#text' || ''].trim();
                this.onShellCommand(command);

            }

        }catch(error){
           console.log(error)
        }



        

    }
  
    
}

module.exports = StreamingArtifactProcessor;
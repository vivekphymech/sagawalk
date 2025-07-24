const {StreamingArtifactProcessor} = require('./parser');
import { Sandbox } from '@e2b/code-interpreter'

const sandbox = await Sandbox.create('sk_e2b_e6ce9c2bca770ea41b717985beb8711504503b89');


const parsing = new StreamingArtifactProcessor(
    async (filePath,content)=> {
         sandbox.files.write(filePath,content);
     } , async(command) => {
        sandbox.commands.run(command)
     }
)


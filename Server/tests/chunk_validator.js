
const ChunkValidator = {
    logChunkAnalysis: (chunk) => {
        const validation = ChunkValidator.validateChunk(chunk);
        console.log(`Chunk validation result: ${validation.valid ? '✅ Valid' : '❌ Invalid'}`);
        if (!validation.valid) {
            console.log(`Reason: ${validation.reason}`);
        }
        return validation;
    },

    validateChunk: (chunk) => {
        const hasStartTag = chunk.includes('<sagawalkArtifact');
        const hasEndTag = chunk.includes('</sagawalkArtifact>');
        const isSelfClosing = chunk.includes('/>');

        if (!hasStartTag) {
            return { valid: true, reason: 'No artifact found, plain text.' };
        }

        if (hasStartTag && hasEndTag) {
            return { valid: true, reason: 'Complete artifact found.' };
        }

        if (hasStartTag && isSelfClosing) {
            return { valid: true, reason: 'Self-closing artifact found.' };
        }

        if (hasStartTag && !hasEndTag && !isSelfClosing) {
            return { valid: false, reason: 'Incomplete artifact: missing closing tag.' };
        }

        return { valid: true, reason: 'Chunk is valid.' };
    },

    fixIncompleteChunk: (chunk) => {
        const validation = ChunkValidator.validateChunk(chunk);
        if (!validation.valid && validation.reason === 'Incomplete artifact: missing closing tag.') {
            return chunk + '</sagawalkArtifact>';
        }
        return chunk;
    }
};

module.exports = ChunkValidator;

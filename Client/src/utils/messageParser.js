// New message parsing utilities for handling complex AI responses

/**
 * Parses a complex AI response into distinct sections.
 * @param {string} content - The full AI response content.
 * @returns {object} - An object containing the parsed sections.
 */
export const extractReadableText = (content) => {
  if (!content || typeof content !== 'string') return '';
  
  let text = content;
  
  // Remove XML artifacts/tags like <artifacts>, <file>, etc.
  text = text.replace(/<artifacts[^>]*>.*?<\/artifacts>/gs, '');
  text = text.replace(/<file[^>]*>.*?<\/file>/gs, '');
  text = text.replace(/<code[^>]*>.*?<\/code>/gs, '');
  text = text.replace(/<thinking[^>]*>.*?<\/thinking>/gs, '');
  
  // Replace large code blocks with more descriptive placeholders
  text = text.replace(/```(\w+)?\n[\s\S]*?\n```/g, (match, language) => {
    const lang = language || 'code';
    return `[${lang.toUpperCase()} Code Block]`;
  });
  
  // Keep inline code readable
  text = text.replace(/`([^`\n]+)`/g, '$1');
  
  // Clean up excessive whitespace and newlines
  text = text.replace(/\n{3,}/g, '\n\n');
  text = text.replace(/^\s+|\s+$/g, '');
  
  // If text is still too long, truncate for preview
  const maxLength = 300;
  if (text.length > maxLength) {
    const truncated = text.substring(0, maxLength);
    const lastSentence = truncated.lastIndexOf('.');
    if (lastSentence > maxLength * 0.7) {
      return truncated.substring(0, lastSentence + 1);
    }
    return truncated + '...';
  }
  
  return text;
};

/**
 * Extracts code blocks from AI response
 * @param {string} content - Full AI response content
 * @returns {Array} - Array of code blocks with language and content
 */
export const extractCodeBlocks = (content) => {
  if (!content || typeof content !== 'string') return [];
  
  const codeBlocks = [];
  const regex = /```(\w+)?\n([\s\S]*?)\n```/g;
  let match;
  while ((match = filesRegex.exec(content)) !== null) {
    files.push({
      type: match[1],
      path: match[2],
      content: match[3].trim(),
    });
  }

  const commandsRegex = /<div class="commands">([\s\S]*?)<\/div>/;
  const commandsMatch = content.match(commandsRegex);
  const commands = commandsMatch ? commandsMatch[1].trim().split('\n').filter(cmd => cmd.trim() !== '') : [];

  const conclusionRegex = /<\/div>([\s\S]*)/;
  const conclusionMatch = content.match(conclusionRegex);
  const conclusion = conclusionMatch ? conclusionMatch[1].trim() : '';

  return {
    introduction,
    files,
    commands,
    conclusion,
  };
};
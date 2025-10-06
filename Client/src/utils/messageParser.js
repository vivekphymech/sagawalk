// Message parsing utilities for handling AI responses
// Separates readable text from code blocks, XML artifacts, etc.

/**
 * Extracts readable text from AI response for chat history display
 * @param {string} content - Full AI response content
 * @returns {string} - Clean readable text suitable for display
 */
export const extractReadableText = (content) => {
  if (!content || typeof content !== 'string') return '';
  
  let text = content;
  
  // Remove XML artifacts/tags like <artifacts>, <file>, etc.
  text = text.replace(/<artifacts[^>]*>.*?<\/artifacts>/gs, '');
  text = text.replace(/<file[^>]*>.*?<\/file>/gs, '');
  text = text.replace(/<code[^>]*>.*?<\/code>/gs, '');
  text = text.replace(/<thinking[^>]*>.*?<\/thinking>/gs, '');
  
  // Remove all sagawalk XML tags and fragments
  text = text.replace(/<sagawalk[^>]*>.*?<\/sagawalk>/gs, '');
  text = text.replace(/<sagawalk.*?>/gs, '');
  text = text.replace(/<sag.*?>/gs, '');
  text = text.replace(/<\/sag.*?>/gs, '');
  text = text.replace(/<\s*$/g, ''); // Remove any dangling opening brackets at end of lines
  
  // Remove any single angle brackets that might be fragments
  text = text.replace(/^\s*<\s*$/gm, '');
  text = text.replace(/^\s*<\s+/gm, '');
  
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
  
  while ((match = regex.exec(content)) !== null) {
    codeBlocks.push({
      language: match[1] || 'text',
      content: match[2].trim(),
      start: match.index,
      end: match.index + match[0].length
    });
  }
  
  return codeBlocks;
};

/**
 * Creates a preview text for conversation list
 * @param {string} content - Full message content
 * @returns {string} - Short preview text
 */
export const createPreviewText = (content) => {
  const readableText = extractReadableText(content);
  
  if (readableText.length <= 100) return readableText;
  
  // Find first complete sentence within 100 characters
  const shortText = readableText.substring(0, 100);
  const lastPeriod = shortText.lastIndexOf('.');
  const lastExclamation = shortText.lastIndexOf('!');
  const lastQuestion = shortText.lastIndexOf('?');
  
  const lastSentenceEnd = Math.max(lastPeriod, lastExclamation, lastQuestion);
  
  if (lastSentenceEnd > 50) {
    return shortText.substring(0, lastSentenceEnd + 1);
  }
  
  return shortText + '...';
};

/**
 * Determines if a message contains code or artifacts
 * @param {string} content - Message content
 * @returns {boolean} - True if message contains code/artifacts
 */
export const hasCodeOrArtifacts = (content) => {
  if (!content || typeof content !== 'string') return false;
  
  return (
    content.includes('<artifacts>') ||
    content.includes('<file>') ||
    content.includes('```') ||
    content.includes('<code>') ||
    content.includes('npm install') ||
    content.includes('import ') ||
    content.includes('export ')
  );
};

/**
 * Formats message for display in different contexts
 * @param {string} content - Full message content  
 * @param {string} context - Display context: 'preview', 'history', 'full'
 * @returns {string} - Formatted content
 */
export const formatMessageForDisplay = (content, context = 'full') => {
  if (!content) return '';
  
  switch (context) {
    case 'preview':
      return createPreviewText(content);
    case 'history': 
      return extractReadableText(content);
    case 'full':
    default:
      return content;
  }
};

/**
 * Parses stored message content for conversation history display
 * @param {Object} message - Message object from Firestore
 * @returns {Object} - Parsed message with display properties
 */
export const parseStoredMessage = (message) => {
  if (!message) return null;
  
  const content = message.content || '';
  
  return {
    ...message,
    displayText: extractReadableText(content),
    previewText: createPreviewText(content),
    hasCode: hasCodeOrArtifacts(content),
    codeBlocks: extractCodeBlocks(content),
    isLong: content.length > 1000 // Increased threshold for better UX
  };
};

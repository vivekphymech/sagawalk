// New message parsing utilities for handling complex AI responses

/**
 * Parses a complex AI response into distinct sections.
 * @param {string} content - The full AI response content.
 * @returns {object} - An object containing the parsed sections.
 */
export const parseComplexMessage = (content) => {
  if (!content || typeof content !== 'string') {
    return {
      introduction: '',
      files: [],
      commands: [],
      conclusion: '',
    };
  }

  const introductionMatch = content.match(/^(.*?)(<sagawalkArtifact|<div class="commands">)/s);
  const introduction = introductionMatch ? introductionMatch[1].trim() : content;

  const filesRegex = /<sagawalkArtifact type="(file|folder)" filePath="(.*?)">([\s\S]*?)<\/sagawalkArtifact>/g;
  const files = [];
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
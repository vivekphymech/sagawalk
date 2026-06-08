function getChoiceContent(choice) {
  return choice?.delta?.content
    || choice?.delta?.reasoning_content
    || choice?.message?.content
    || choice?.text
    || '';
}

function getResponseContent(response) {
  const choice = response?.choices?.[0];
  const content = getChoiceContent(choice);
  if (Array.isArray(content)) {
    return content.map(part => part?.text || part?.content || '').join('');
  }
  return content || '';
}

module.exports = {
  getChoiceContent,
  getResponseContent
};

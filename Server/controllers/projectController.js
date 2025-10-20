const generateProject = (req, res) => {
  const { prompt, components } = req.body;

  console.log('Received project generation request:');
  console.log('Prompt:', prompt);
  console.log('Components:', components);

  // TODO: Integrate with AI

  res.status(200).json({ message: 'Project generation started' });
};

module.exports = { generateProject };

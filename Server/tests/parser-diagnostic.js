const StreamingArtifactProcessor = require('../parser/parser');

// Test content that reproduces the issue
const testContent = `<sagawalkArtifact type="file" filePath="/app/App.js">
import React from 'react';
import { View, StyleSheet } from 'react-native';
import Header from './src/components/Header';
import TodoList from './src/components/TodoList';
import Footer from './src/components/Footer';

export default function App() {
  return (
    <View style={styles.container}>
      <Header />
      <TodoList />
      <Footer />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
});
</sagawalkArtifact>`;

let receivedContent = '';

const processor = new StreamingArtifactProcessor(
  (filePath, content) => {
    console.log('=== DIAGNOSTIC RESULTS ===');
    console.log('File path:', filePath);
    console.log('Content length:', content.length);
    console.log('Content starts with:', content.substring(0, 100));
    console.log('Content ends with:', content.substring(content.length - 100));
    console.log('Full content:');
    console.log(content);
    console.log('========================');
    receivedContent = content;
  },
  () => {},
  () => {}
);

processor.processchunk(testContent)
  .then(() => {
    console.log('\nExpected content length:', testContent.split('</sagawalkArtifact>')[0].split('>').slice(1).join('>').length);
    console.log('Actual content length:', receivedContent.length);
    console.log('Content truncated:', receivedContent.includes('return (') && !receivedContent.includes('</View>'));
  })
  .catch(console.error);

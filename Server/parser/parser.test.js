const StreamingArtifactProcessor = require('./parser');

// Mock functions to capture output
let fileContentCalls = [];
let shellCommandCalls = [];
let folderCreateCalls = [];

const onFileContentMock = (filePath, content) => {
    fileContentCalls.push({ filePath, content });
};

const onShellCommandMock = (command) => {
    shellCommandCalls.push({ command });
};

const onFolderCreateMock = (folderPath) => {
    folderCreateCalls.push({ folderPath });
};

// Instantiate the parser with mock functions
const parser = new StreamingArtifactProcessor(onFileContentMock, onShellCommandMock, onFolderCreateMock);

// Test Case 1: Basic file creation
console.log("Running Test Case 1: Basic file creation");
const testXml1 = `<sagawalkArtifact type="file" filePath="test/path/file.txt">Hello World</sagawalkArtifact>`;
parser.processchunk(testXml1);

console.assert(fileContentCalls.length === 1, `Expected 1 fileContent call, got ${fileContentCalls.length}`);
console.assert(fileContentCalls[0].filePath === 'test/path/file.txt', `Expected filePath 'test/path/file.txt', got ${fileContentCalls[0].filePath}`);
console.assert(fileContentCalls[0].content === 'Hello World', `Expected content 'Hello World', got ${fileContentCalls[0].content}`);
console.log("Test Case 1 Passed.");

// Reset mocks for next test
fileContentCalls = [];
shellCommandCalls = [];
folderCreateCalls = [];

// Test Case 2: Shell command
console.log("Running Test Case 2: Shell command");
const testXml2 = `<sagawalkArtifact type="shell">echo "Hello"</sagawalkArtifact>`;
parser.processchunk(testXml2);

console.assert(shellCommandCalls.length === 1, `Expected 1 shellCommand call, got ${shellCommandCalls.length}`);
console.assert(shellCommandCalls[0].command === 'echo "Hello"', `Expected command 'echo "Hello"', got ${shellCommandCalls[0].command}`);
console.log("Test Case 2 Passed.");

// Reset mocks for next test
fileContentCalls = [];
shellCommandCalls = [];
folderCreateCalls = [];

// Test Case 3: Folder creation
console.log("Running Test Case 3: Folder creation");
const testXml3 = `<sagawalkArtifact type="folder" filePath="test/folder"/>`;
parser.processchunk(testXml3);

console.assert(folderCreateCalls.length === 1, `Expected 1 folderCreate call, got ${folderCreateCalls.length}`);
console.assert(folderCreateCalls[0].folderPath === 'test/folder', `Expected folderPath 'test/folder', got ${folderCreateCalls[0].folderPath}`);
console.log("Test Case 3 Passed.");

// Reset mocks for next test
fileContentCalls = [];
shellCommandCalls = [];
folderCreateCalls = [];

// Test Case 4: Multiple actions in one chunk (though processchunk only processes one at a time)
console.log("Running Test Case 4: Multiple actions in one chunk (expecting only the first to be processed)");
const testXml4 = `<sagawalkArtifact type="file" filePath="file1.txt">Content1</sagawalkArtifact><sagawalkArtifact type="shell">cmd1</sagawalkArtifact>`;
parser.processchunk(testXml4);

console.assert(fileContentCalls.length === 1, `Expected 1 fileContent call, got ${fileContentCalls.length}`);
console.assert(fileContentCalls[0].filePath === 'file1.txt', `Expected filePath 'file1.txt', got ${fileContentCalls[0].filePath}`);
console.assert(fileContentCalls[0].content === 'Content1', `Expected content 'Content1', got ${fileContentCalls[0].content}`);
console.assert(shellCommandCalls.length === 0, `Expected 0 shellCommand calls, got ${shellCommandCalls.length}`);
console.log("Test Case 4 Passed.");

// Reset mocks for next test
fileContentCalls = [];
shellCommandCalls = [];
folderCreateCalls = [];

// Test Case 5: Incomplete chunk (should not process anything)
console.log("Running Test Case 5: Incomplete chunk");
const testXml5 = `<sagawalkArtifact type="file" filePath="incomplete.txt">Incomplete`;
parser.processchunk(testXml5);

console.assert(fileContentCalls.length === 0, `Expected 0 fileContent calls, got ${fileContentCalls.length}`);
console.assert(shellCommandCalls.length === 0, `Expected 0 shellCommand calls, got ${shellCommandCalls.length}`);
console.assert(folderCreateCalls.length === 0, `Expected 0 folderCreate calls, got ${folderCreateCalls.length}`);
console.log("Test Case 5 Passed.");

// Test Case 6: Chunk with leading/trailing text and multiple artifacts (only the first complete one should be processed)
console.log("Running Test Case 6: Chunk with leading/trailing text and multiple artifacts");
const testXml6 = `some leading text<sagawalkArtifact type="file" filePath="file2.txt">Content2</sagawalkArtifact>some trailing text<sagawalkArtifact type="folder" filePath="folder2"/>`;
parser.processchunk(testXml6);

console.assert(fileContentCalls.length === 1, `Expected 1 fileContent call, got ${fileContentCalls.length}`);
console.assert(fileContentCalls[0].filePath === 'file2.txt', `Expected filePath 'file2.txt', got ${fileContentCalls[0].filePath}`);
console.assert(fileContentCalls[0].content === 'Content2', `Expected content 'Content2', got ${fileContentCalls[0].content}`);
console.assert(folderCreateCalls.length === 0, `Expected 0 folderCreate calls, got ${folderCreateCalls.length}`);
console.log("Test Case 6 Passed.");

console.log("All tests completed.");

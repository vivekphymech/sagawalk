# The App Builder - Testing & Debugging Guide

This document provides comprehensive information about testing and debugging the App Builder server, particularly focusing on the `/api/prompt` route and E2B integration issues.

## 🚀 Quick Start

### Run All Tests (Safe Mode with Mocks)
```bash
cd "C:\Users\VIVEK KUMAR\Downloads\The App Builder\Server\tests"
node run-all-tests.js
```

### Run Individual Tests
```bash
# Parser unit tests only
node parser-comprehensive.test.js

# E2B integration tests only (with mocks)
USE_MOCK_E2B=true node e2b-integration.test.js

# Legacy parser test
node ../parser/parsertest.js
```

## 🧪 Test Suites

### 1. Parser Unit Tests (`parser-comprehensive.test.js`)
- **Purpose**: Tests the StreamingArtifactProcessor XML parser
- **Coverage**: 15+ test cases covering edge cases, streaming, error handling
- **Runtime**: ~1-2 seconds
- **Dependencies**: None (pure unit tests)

**Key Test Areas:**
- Basic file/folder/shell artifact processing
- Streaming chunk handling (partial XML)
- Malformed XML error handling
- Special characters and large content
- Performance testing (1000 artifacts)

### 2. E2B Integration Tests (`e2b-integration.test.js`)
- **Purpose**: Tests E2BManager class and E2B Sandbox integration
- **Coverage**: 10+ integration test scenarios
- **Runtime**: 30-60 seconds (mock mode), 5+ minutes (real E2B)
- **Dependencies**: @e2b/code-interpreter

**Key Test Areas:**
- Sandbox creation and lifecycle
- File operations and command execution
- Chunk processing integration
- Error handling without sandbox
- Expo URL generation (mock only)

### 3. Legacy Parser Test (`parsertest.js`)
- **Purpose**: Backward compatibility with existing tests
- **Runtime**: <1 second

## 🔧 Configuration Options

### Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `USE_MOCK_E2B` | `true` | Use mock E2B environment for safe testing |
| `VERBOSE` | `false` | Show detailed error messages and stack traces |
| `TEST_TIMEOUT` | `60000` | Test timeout in milliseconds |

### Command Line Options

```bash
# Show help
node run-all-tests.js --help

# Use real E2B (requires valid API credentials)
node run-all-tests.js --real-e2b

# Enable verbose output
node run-all-tests.js --verbose

# Set custom timeout
node run-all-tests.js --timeout=120000

# Combine options
node run-all-tests.js --real-e2b --verbose --timeout=300000
```

## 🐛 Debugging the /api/prompt Issue

Based on your description of instantaneous failures after sandbox creation, here's what the enhanced logging will help identify:

### Enhanced Logging Features

1. **Request Tracking**: Each API request gets a unique ID for tracking
2. **Timing Information**: Detailed timing for each operation phase
3. **E2B Lifecycle Tracking**: Sandbox creation, operations, and errors
4. **Performance Metrics**: Response includes performance breakdown

### Expected Log Output

With the enhanced logging, you should see logs like:
```
[API-req_1234567890_abc123] Received new prompt request at 2024-01-20T10:30:00.000Z
[API-req_1234567890_abc123] Creating E2B Manager...
[E2B] Starting sandbox creation at 2024-01-20T10:30:00.100Z
[E2B] Attempt 1: Creating sandbox with template vvwib0f9jpdm9452qybz
[E2B] Sandbox created successfully in 2500ms
[E2B] Sandbox ID: sb_abc123def456
[API-req_1234567890_abc123] E2B sandbox started successfully in 2510ms
```

### Troubleshooting Steps

1. **Run Tests First**
```bash
# Start with safe mock tests
node run-all-tests.js

# If those pass, try with real E2B
node run-all-tests.js --real-e2b --verbose
```

2. **Check E2B Integration**
```bash
# Test just E2B integration
USE_MOCK_E2B=false node e2b-integration.test.js
```

3. **Monitor API Logs**
- Look for the request ID in logs to trace the full request lifecycle
- Check timing between "Sandbox created successfully" and any error
- Look for timeout messages or connection errors

4. **Common Issues and Solutions**

| Issue | Symptoms | Solution |
|-------|----------|----------|
| E2B API Key Invalid | "Error starting sandbox" immediately | Check API key in e2binteg.js |
| Network Timeout | "Sandbox creation timed out" | Increase `sandboxTimeout` config |
| Template Not Found | Template ID error | Verify template ID exists in E2B |
| Rate Limiting | Intermittent failures | Implement exponential backoff (already added) |

## 🔍 Advanced Debugging

### Custom E2B Configuration

You can customize timeout and retry settings:

```javascript
// In your API route or test
const e2bparse = new E2BManager({
    maxRetries: 5,           // Default: 3
    retryDelay: 2000,        // Default: 1000ms  
    sandboxTimeout: 120000,  // Default: 60000ms
    operationTimeout: 45000, // Default: 30000ms
    expoTimeout: 300000      // Default: 120000ms
});
```

### Manual Testing Script

Create a simple test script to isolate the issue:

```javascript
// test-e2b-only.js
const E2BManager = require('./parser/e2binteg');

async function testE2BOnly() {
    console.log('Testing E2B sandbox creation only...');
    
    const manager = new E2BManager({
        maxRetries: 1,
        sandboxTimeout: 30000
    });
    
    try {
        await manager.startSandbox();
        console.log('✅ Sandbox created successfully!');
        
        await manager.stopSandbox();
        console.log('✅ Sandbox stopped successfully!');
    } catch (error) {
        console.error('❌ E2B Error:', error);
    }
}

testE2BOnly();
```

### Log Analysis

Look for these patterns in logs:
- **Immediate failures**: API key or permission issues
- **Timeout failures**: Network or E2B service issues  
- **Intermittent failures**: Rate limiting or resource constraints
- **Chunk processing errors**: Parser or content issues

## 📊 Performance Monitoring

The enhanced API response now includes performance metrics:

```json
{
  "thexpourl": "exp://u.expo.dev/...",
  "requestId": "req_1234567890_abc123",
  "performance": {
    "totalDuration": 45230,
    "modelInit": 150,
    "e2bInit": 2500,
    "streamInit": 800,
    "processing": 12000,
    "expoStart": 29780,
    "chunksProcessed": 15,
    "totalChunkSize": 8924
  }
}
```

This helps identify which phase is causing delays or failures.

## 🚨 Emergency Debugging

If you're getting instant failures, try this emergency debug mode:

```bash
# Run with maximum verbosity and real E2B
VERBOSE=true USE_MOCK_E2B=false node -e "
const E2BManager = require('./parser/e2binteg');
(async () => {
  const m = new E2BManager();
  try {
    console.log('Testing sandbox...');
    await m.startSandbox();
    console.log('SUCCESS: Sandbox started');
    await m.stopSandbox();
  } catch (e) {
    console.error('FAILURE:', e);
    console.error('Stack:', e.stack);
  }
})();
"
```

## 📞 Support

If tests are failing or you need help:

1. Run `node run-all-tests.js --verbose` and share the output
2. Check the server logs for request IDs and timing information
3. Verify your E2B API key has the correct permissions
4. Ensure the E2B template ID is valid and accessible

The comprehensive logging and testing suite should help identify exactly where the issue is occurring in your `/api/prompt` route.

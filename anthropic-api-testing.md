# Anthropic API Testing Guide

## API Key Testing Commands

### 1. List Your API Keys
Replace `YOUR_ADMIN_API_KEY` with your actual admin key:

```bash
curl https://api.anthropic.com/v1/organizations/api_keys \
  -H 'anthropic-version: 2023-06-01' \
  -H "X-Api-Key: YOUR_ADMIN_API_KEY"
```

### 2. Test a Specific API Key
Replace `YOUR_API_KEY_ID` and `YOUR_ADMIN_API_KEY`:

```bash
curl https://api.anthropic.com/v1/organizations/api_keys/YOUR_API_KEY_ID \
  -H 'anthropic-version: 2023-06-01' \
  -H "X-Api-Key: YOUR_ADMIN_API_KEY"
```

### 3. Create a New API Key
```bash
curl -X POST https://api.anthropic.com/v1/organizations/api_keys \
  -H 'anthropic-version: 2023-06-01' \
  -H "X-Api-Key: YOUR_ADMIN_API_KEY" \
  -H 'Content-Type: application/json' \
  -d '{
    "name": "Prompt Enhancer Key",
    "scopes": ["api"]
  }'
```

### 4. Test Claude API Directly
Replace `YOUR_API_KEY` with the key you want to test:

```bash
curl -X POST https://api.anthropic.com/v1/messages \
  -H 'anthropic-version: 2023-06-01' \
  -H "X-Api-Key: YOUR_API_KEY" \
  -H 'Content-Type: application/json' \
  -d '{
    "model": "claude-3-sonnet-20240229",
    "max_tokens": 100,
    "messages": [
      {
        "role": "user",
        "content": "Hello, Claude! This is a test message."
      }
    ]
  }'
```

## Environment Setup

Set your API keys as environment variables:

```bash
export ANTHROPIC_API_KEY="your-actual-api-key-here"
export ANTHROPIC_ADMIN_API_KEY="your-admin-api-key-here"
export API_KEY_ID="your-key-id-here"
```

## Troubleshooting

### Common Error Responses

**401 Unauthorized**: 
- Check your API key format (should start with `sk-ant-`)
- Ensure the key hasn't expired
- Verify you're using the correct API endpoint

**429 Rate Limited**:
- You've hit the rate limit
- Wait a few minutes and try again

**403 Forbidden**:
- The key doesn't have the required permissions
- Check if the key is active

### Quick Test Script

Save this as `test-anthropic.sh`:

```bash
#!/bin/bash

API_KEY="$1"

if [ -z "$API_KEY" ]; then
    echo "Usage: ./test-anthropic.sh YOUR_API_KEY"
    exit 1
fi

echo "Testing Anthropic API key..."

curl -s -X POST https://api.anthropic.com/v1/messages \
  -H 'anthropic-version: 2023-06-01' \
  -H "X-Api-Key: $API_KEY" \
  -H 'Content-Type: application/json' \
  -d '{
    "model": "claude-3-sonnet-20240229",
    "max_tokens": 50,
    "messages": [
      {
        "role": "user",
        "content": "Say hello in one word."
      }
    ]
  }' | jq .

echo ""
echo "If you see a response above, your API key is working!"
```

Make it executable:
```bash
chmod +x test-anthropic.sh
```

Test it:
```bash
./test-anthropic.sh sk-ant-your-key-here
```

## Integration with Prompt Enhancer

Once you have a working API key:

1. Open the Prompt Enhancer in your browser
2. Click "Show Settings"
3. Enter your Anthropic API key (starts with `sk-ant-`)
4. Click "Save Keys"
5. Click "Test Connection"
6. Select "Anthropic Claude" as your provider
7. Start enhancing prompts!
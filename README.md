# AI Prompt Enhancer

A powerful tool that transforms messy ideas into professional AI prompts using multiple AI providers.

## 🚀 Features

- **Multi-Provider Support**: OpenAI GPT-4, Google Gemini, Anthropic Claude
- **Free Demo Mode**: Try it without any API keys
- **Smart Enhancement**: Meta-prompting for business, creative, and technical use cases
- **Live Suggestions**: Contextual prompt improvement suggestions
- **Before/After Comparison**: See the difference professional prompting makes
- **API Key Management**: Secure local storage with connection testing
- **Usage Tracking**: Monitor your API usage

## 🛠️ Setup

### Frontend Only (Demo Mode)
Simply open `index.html` in your browser to use the demo mode with mock responses.

### Full Backend Setup

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Configure API Keys**
   Copy `.env.example` to `.env` and add your API keys:
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env`:
   ```
   OPENAI_API_KEY=your_openai_key_here
   GOOGLE_AI_API_KEY=your_google_key_here
   ANTHROPIC_API_KEY=your_anthropic_key_here
   ```

3. **Start the Backend Server**
   ```bash
   npm start
   ```
   
   For development with auto-reload:
   ```bash
   npm run dev
   ```

4. **Open the Frontend**
   Open `index.html` in your browser and configure your API keys in the settings.

## 🔑 Getting API Keys

### OpenAI GPT-4
1. Visit [OpenAI Platform](https://platform.openai.com/api-keys)
2. Create a new API key
3. Add credit to your account
4. Copy the key starting with `sk-`

### Google Gemini
1. Visit [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Create a new API key
3. Copy the key starting with `AIza`

### Anthropic Claude
1. Visit [Anthropic Console](https://console.anthropic.com/)
2. Create an account and add billing
3. Generate an API key
4. Copy the key starting with `sk-ant-`

## 📡 API Endpoints

### Enhance Prompt
```http
POST /api/enhance
Content-Type: application/json
X-OpenAI-Key: your_openai_key (optional)

{
  "input": "write a blog about health",
  "mode": "business",
  "provider": "openai"
}
```

### Test API Connection
```http
POST /api/test
Content-Type: application/json

{
  "provider": "openai",
  "apiKey": "sk-..."
}
```

### Health Check
```http
GET /health
```

## 🎯 Usage Modes

### Business Mode
- Focus on ROI, objectives, professional communication
- Perfect for emails, reports, marketing copy

### Creative Mode  
- Emphasis on emotion, storytelling, artistic expression
- Ideal for stories, poems, creative writing

### Technical Mode
- Precision, accuracy, specifications
- Best for documentation, technical explanations

## 🔒 Security Features

- API keys stored locally in browser only
- Rate limiting to prevent abuse
- No API keys sent to third parties
- Secure backend validation

## 🎨 Customization

The tool is built with:
- Vanilla JavaScript (no framework dependencies)
- Modern CSS with animations
- Responsive design for all devices
- Professional gradient UI

## 📈 Rate Limits

- Demo Mode: Unlimited
- API Mode: 100 requests per 15 minutes per IP
- Configurable in `.env` file

## 🚀 Deployment

### Frontend Only
Deploy `index.html`, `styles.css`, and `script.js` to any static hosting.

### Full Application
Deploy the backend to a cloud service (Heroku, Vercel, AWS) and update the API endpoint in `script.js`.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details.

## 🆘 Support

If you encounter issues:
1. Check API key configuration
2. Verify backend server is running
3. Check browser console for errors
4. Ensure API keys have sufficient credits

---

Transform your AI communication from basic to brilliant! 🌟
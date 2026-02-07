const express = require('express');
const cors = require('cors');
const axios = require('axios');
const { RateLimiterMemory } = require('rate-limiter-flexible');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

// Rate limiting
const rateLimiter = new RateLimiterMemory({
  keyGenerator: (req) => req.ip,
  points: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100,
  duration: parseInt(process.env.RATE_LIMIT_WINDOW_MS) / 1000 || 900, // 15 minutes
});

// Middleware
app.use(cors());
app.use(express.json());

// Rate limiting middleware
const rateLimitMiddleware = async (req, res, next) => {
  try {
    await rateLimiter.consume(req.ip);
    next();
  } catch (rejRes) {
    const secs = Math.round(rejRes.msBeforeNext / 1000) || 1;
    res.set('Retry-After', String(secs));
    res.status(429).json({ error: 'Too many requests' });
  }
};

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'healthy', timestamp: new Date().toISOString() });
});

// AI Provider Classes
class OpenAIProvider {
  constructor(apiKey) {
    this.apiKey = apiKey;
    this.baseURL = 'https://api.openai.com/v1';
  }

  async enhancePrompt(input, mode) {
    const metaPrompt = this.getMetaPrompt(input, mode);
    
    try {
      const response = await axios.post(`${this.baseURL}/chat/completions`, {
        model: 'gpt-4',
        messages: [
          {
            role: 'system',
            content: 'You are an expert prompt engineer. Transform user inputs into professional, structured prompts that maximize AI performance.'
          },
          {
            role: 'user',
            content: metaPrompt
          }
        ],
        max_tokens: 1000,
        temperature: 0.7
      }, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        }
      });

      return response.data.choices[0].message.content;
    } catch (error) {
      throw new Error(`OpenAI API Error: ${error.response?.data?.error?.message || error.message}`);
    }
  }

  getMetaPrompt(input, mode) {
    const modeInstructions = {
      business: `Transform this into a professional business prompt with:
- Clear executive persona
- Specific business objectives
- Target audience definition
- ROI considerations
- Professional format requirements`,

      creative: `Transform this into an inspiring creative prompt with:
- Artistic persona or perspective
- Emotional tone and mood
- Sensory details and imagery
- Creative boundaries and freedom
- Style and voice guidelines`,

      technical: `Transform this into a precise technical prompt with:
- Expert technical persona
- Accuracy and detail requirements
- Technical standards compliance
- Clear specifications
- Validation criteria`
    };

    return `Enhance this prompt for ${mode} use: "${input}"

${modeInstructions[mode]}

Return only the enhanced prompt, no additional commentary.`;
  }
}

class GoogleAIProvider {
  constructor(apiKey) {
    this.apiKey = apiKey;
    this.baseURL = 'https://generativelanguage.googleapis.com/v1beta';
  }

  async enhancePrompt(input, mode) {
    const metaPrompt = this.getMetaPrompt(input, mode);
    
    try {
      const response = await axios.post(
        `${this.baseURL}/models/gemini-1.5-pro-latest:generateContent?key=${this.apiKey}`,
        {
          contents: [{
            parts: [{
              text: metaPrompt
            }]
          }],
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 1000,
          }
        },
        {
          headers: {
            'Content-Type': 'application/json'
          }
        }
      );

      return response.data.candidates[0].content.parts[0].text;
    } catch (error) {
      throw new Error(`Google AI API Error: ${error.response?.data?.error?.message || error.message}`);
    }
  }

  getMetaPrompt(input, mode) {
    // Similar meta-prompt structure as OpenAI but adapted for Gemini
    return `You are an expert prompt engineer specializing in ${mode} prompts. 

Transform this basic input into a comprehensive, professional prompt: "${input}"

Create an enhanced prompt that includes:
1. Clear persona/role definition
2. Specific context and objectives
3. Target audience awareness
4. Output format and structure
5. Key constraints and guidelines
6. Success criteria

Return only the enhanced prompt.`;
  }
}

class AnthropicProvider {
  constructor(apiKey) {
    this.apiKey = apiKey;
    this.baseURL = 'https://api.anthropic.com/v1';
  }

  async enhancePrompt(input, mode) {
    const metaPrompt = this.getMetaPrompt(input, mode);
    
    try {
      const response = await axios.post(`${this.baseURL}/messages`, {
        model: 'claude-3-sonnet-20240229',
        max_tokens: 1000,
        messages: [{
          role: 'user',
          content: metaPrompt
        }]
      }, {
        headers: {
          'x-api-key': this.apiKey,
          'Content-Type': 'application/json',
          'anthropic-version': '2023-06-01'
        }
      });

      return response.data.content[0].text;
    } catch (error) {
      throw new Error(`Anthropic API Error: ${error.response?.data?.error?.message || error.message}`);
    }
  }

  getMetaPrompt(input, mode) {
    return `As an expert prompt engineer specializing in ${mode} applications, transform this basic request into a comprehensive, professional prompt: "${input}"

Create an enhanced prompt that establishes:
1. Expert persona and credentials
2. Specific context and background
3. Clear objectives and goals
4. Target audience characteristics
5. Output format and structure requirements
6. Key constraints and boundaries
7. Success metrics and evaluation criteria

Return only the enhanced prompt, nothing else.`;
  }
}

// Mock Provider for Demo
class MockProvider {
  async enhancePrompt(input, mode) {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    const templates = {
      business: `Act as a senior business strategist and communications expert with 15+ years of experience in Fortune 500 companies.

TASK: Transform "${input}" into a comprehensive business communication

CONTEXT: You are creating this for [target audience] in the [industry] sector. The business objective is to [specific goal].

REQUIREMENTS:
- Audience: [define target audience]
- Tone: Professional yet engaging
- Format: Structured business document
- Length: Concise yet comprehensive
- Key points: [main business objectives]
- Call to action: Clear next steps

CONSTRAINTS:
- Avoid jargon unless audience-specific
- Include measurable outcomes where possible
- Align with current industry best practices
- Consider cultural sensitivities

OUTPUT STRUCTURE:
1. Executive summary
2. Main content with supporting data
3. Strategic implications
4. Implementation considerations
5. Clear call to action

Success criteria: The output should drive [desired business outcome] and be actionable for the target audience.`,

      creative: `Act as an award-winning creative director and storyteller with expertise in [relevant creative field].

TASK: Elevate "${input}" into a compelling creative piece

CREATIVE VISION:
- Theme: [core theme or message]
- Mood: [emotional tone - inspiring, thought-provoking, entertaining]
- Style: [artistic style and voice]
- Medium: [creative format - story, poem, script, etc.]

SENSORY ELEMENTS:
- Visual imagery: [describe visual elements]
- Emotional arc: [emotional journey]
- Rhythm and pacing: [flow and timing]
- Symbolism: [metaphorical elements]

CREATIVE BOUNDARIES:
- Must resonate with [target audience]
- Should evoke [specific emotions]
- Maintain [artistic consistency]
- Balance creativity with clarity

INSPIRATION POINTS:
- Reference works in similar style
- Cultural touchstones
- Personal or universal experiences
- Current creative trends

DELIVERABLE:
A polished creative work that captivates the audience while delivering the core message with artistic merit and emotional impact.`,

      technical: `Act as a senior [technical domain] architect with deep expertise in system design and technical documentation.

TASK: Develop "${input}" into a precise technical specification

TECHNICAL CONTEXT:
- Domain: [specific technical field]
- Complexity level: [beginner/intermediate/advanced]
- Application: [practical use case]
- Standards: [relevant technical standards]

SPECIFICATION REQUIREMENTS:
- Accuracy: 100% technical precision
- Completeness: All relevant aspects covered
- Clarity: Unambiguous language
- Structure: Logical information hierarchy
- References: Cite authoritative sources

TECHNICAL SCOPE:
- Core concepts and definitions
- Architectural considerations
- Implementation guidelines
- Performance implications
- Security considerations
- Scalability factors

CONSTRAINTS & LIMITATIONS:
- Technical boundaries
- Resource requirements
- Compatibility requirements
- Regulatory compliance
- Best practice adherence

OUTPUT FORMAT:
Structured technical documentation suitable for [target technical audience] with clear sections, code examples where applicable, and actionable implementation guidance.

Quality criteria: Technically accurate, comprehensive, and immediately useful for practitioners in the field.`
    };

    return templates[mode] || templates.business;
  }
}

// API Routes
app.post('/api/enhance', rateLimitMiddleware, async (req, res) => {
  try {
    const { input, mode, provider } = req.body;

    if (!input || !mode) {
      return res.status(400).json({ error: 'Input and mode are required' });
    }

    let providerInstance;
    
    switch (provider) {
      case 'openai':
        const openaiKey = req.headers['x-openai-key'] || process.env.OPENAI_API_KEY;
        if (!openaiKey) {
          return res.status(401).json({ error: 'OpenAI API key required' });
        }
        providerInstance = new OpenAIProvider(openaiKey);
        break;
        
      case 'google':
        const googleKey = req.headers['x-google-key'] || process.env.GOOGLE_AI_API_KEY;
        if (!googleKey) {
          return res.status(401).json({ error: 'Google AI API key required' });
        }
        providerInstance = new GoogleAIProvider(googleKey);
        break;
        
      case 'anthropic':
        const anthropicKey = req.headers['x-anthropic-key'] || process.env.ANTHROPIC_API_KEY;
        if (!anthropicKey) {
          return res.status(401).json({ error: 'Anthropic API key required' });
        }
        providerInstance = new AnthropicProvider(anthropicKey);
        break;
        
      case 'mock':
      default:
        providerInstance = new MockProvider();
        break;
    }

    const enhancedPrompt = await providerInstance.enhancePrompt(input, mode);
    
    res.json({
      success: true,
      enhancedPrompt,
      provider,
      mode,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Enhancement error:', error);
    res.status(500).json({ 
      error: 'Failed to enhance prompt',
      details: error.message 
    });
  }
});

// Test API connections
app.post('/api/test', async (req, res) => {
  try {
    const { provider, apiKey } = req.body;
    const testInput = "write a simple test";
    const testMode = "business";

    let providerInstance;
    
    switch (provider) {
      case 'openai':
        providerInstance = new OpenAIProvider(apiKey);
        break;
      case 'google':
        providerInstance = new GoogleAIProvider(apiKey);
        break;
      case 'anthropic':
        providerInstance = new AnthropicProvider(apiKey);
        break;
      default:
        return res.status(400).json({ error: 'Invalid provider' });
    }

    // Test with a minimal request
    const result = await providerInstance.enhancePrompt(testInput, testMode);
    
    res.json({
      success: true,
      provider,
      message: 'Connection successful',
      sampleOutput: result.substring(0, 100) + '...'
    });

  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Prompt Enhancer API server running on port ${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/health`);
  console.log(`🔧 Environment: ${process.env.NODE_ENV || 'development'}`);
});

module.exports = app;
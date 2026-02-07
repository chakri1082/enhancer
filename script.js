class PromptEnhancer {
    constructor() {
        this.currentMode = 'business';
        this.currentProvider = 'mock';
        this.apiEndpoint = 'http://localhost:3001/api';
        this.init();
    }

    init() {
        this.bindEvents();
        this.updateCharCount();
    }

    bindEvents() {
        // Get elements
        this.userInput = document.getElementById('userInput');
        this.enhancedOutput = document.getElementById('enhancedOutput');
        this.enhanceBtn = document.getElementById('enhanceBtn');
        this.copyBtn = document.getElementById('copyBtn');
        this.emailBtn = document.getElementById('emailBtn');
        this.compareBtn = document.getElementById('compareBtn');
        this.comparisonModal = document.getElementById('comparisonModal');
        this.closeComparison = document.getElementById('closeComparison');
        this.smartSuggestions = document.getElementById('smartSuggestions');
        this.charCount = document.querySelector('.char-count');
        this.toggleBtns = document.querySelectorAll('.toggle-btn');
        
        
        
        

        // Input events
        this.userInput.addEventListener('input', () => {
            this.updateCharCount();
            this.showSmartSuggestions();
        });

        // Enhance button
        this.enhanceBtn.addEventListener('click', () => this.enhancePrompt());

        // Action buttons
        this.copyBtn.addEventListener('click', () => this.copyToClipboard());
        this.emailBtn.addEventListener('click', () => this.emailPrompt());

        // Comparison modal
        this.compareBtn.addEventListener('click', () => this.showComparison());
        this.closeComparison.addEventListener('click', () => this.hideComparison());
        this.comparisonModal.addEventListener('click', (e) => {
            if (e.target === this.comparisonModal) {
                this.hideComparison();
            }
        });

        // Mode toggles
        this.toggleBtns.forEach(btn => {
            btn.addEventListener('click', () => this.switchMode(btn.dataset.mode));
        });

        

        

        // Smart suggestions
        this.smartSuggestions.addEventListener('click', (e) => {
            if (e.target.classList.contains('suggestion-item')) {
                this.applySuggestion(e.target.textContent);
            }
        });

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey && e.key === 'Enter') {
                this.enhancePrompt();
            }
        });
    }

    

    

    updateCharCount() {
        const count = this.userInput.value.length;
        this.charCount.textContent = `${count} character${count !== 1 ? 's' : ''}`;
    }

    showSmartSuggestions() {
        const input = this.userInput.value.toLowerCase();
        const suggestions = this.getSuggestions(input);
        
        if (suggestions.length > 0 && input.length > 5) {
            this.smartSuggestions.style.display = 'flex';
            this.smartSuggestions.innerHTML = suggestions
                .map(suggestion => `<div class="suggestion-item">${suggestion}</div>`)
                .join('');
        } else {
            this.smartSuggestions.style.display = 'none';
        }
    }

    getSuggestions(input) {
        const suggestions = [];
        
        // Check for missing audience
        if (!input.includes('audience') && !input.includes('readers') && !input.includes('users')) {
            suggestions.push('💡 Add a specific audience?');
        }
        
        // Check for missing tone
        if (!input.includes('tone') && !input.includes('style') && !input.includes('voice')) {
            suggestions.push('💡 Specify the tone?');
        }
        
        // Check for missing format
        if (!input.includes('format') && !input.includes('structure') && !input.includes('length')) {
            suggestions.push('💡 Define the output format?');
        }
        
        // Check for missing context
        if (!input.includes('context') && !input.includes('background') && !input.includes('purpose')) {
            suggestions.push('💡 Add context or purpose?');
        }

        // Mode-specific suggestions
        if (this.currentMode === 'business' && !input.includes('goal') && !input.includes('objective')) {
            suggestions.push('💡 Define business objective?');
        }
        
        if (this.currentMode === 'creative' && !input.includes('inspiration') && !input.includes('mood')) {
            suggestions.push('💡 Add creative inspiration?');
        }
        
        if (this.currentMode === 'technical' && !input.includes('requirements') && !input.includes('specifications')) {
            suggestions.push('💡 Include technical requirements?');
        }

        return suggestions.slice(0, 3); // Limit to 3 suggestions
    }

    applySuggestion(suggestion) {
        const currentInput = this.userInput.value;
        let addition = '';

        if (suggestion.includes('audience')) {
            addition = '\n\nTarget audience: [specify your target audience]';
        } else if (suggestion.includes('tone')) {
            addition = '\n\nTone: [professional, casual, enthusiastic, formal, etc.]';
        } else if (suggestion.includes('format')) {
            addition = '\n\nFormat: [blog post, email, report, presentation, etc.]';
        } else if (suggestion.includes('context')) {
            addition = '\n\nContext: [background information and purpose]';
        } else if (suggestion.includes('objective')) {
            addition = '\n\nBusiness objective: [what you want to achieve]';
        } else if (suggestion.includes('inspiration')) {
            addition = '\n\nCreative inspiration: [mood, style, or references]';
        } else if (suggestion.includes('requirements')) {
            addition = '\n\nTechnical requirements: [specs, constraints, standards]';
        }

        this.userInput.value = currentInput + addition;
        this.updateCharCount();
        this.showSmartSuggestions();
    }

    switchMode(mode) {
        this.currentMode = mode;
        this.toggleBtns.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.mode === mode);
        });
        
        // Update placeholder text based on mode
        this.updatePlaceholders();
    }

    updatePlaceholders() {
        const placeholders = {
            business: "Paste your business idea here...&#10;&#10;Example: 'write a sales email about our new software'",
            creative: "Paste your creative idea here...&#10;&#10;Example: 'write a story about a lost puppy'",
            technical: "Paste your technical request here...&#10;&#10;Example: 'explain how blockchain works'"
        };
        
        this.userInput.placeholder = placeholders[this.currentMode];
    }

    async enhancePrompt() {
        const input = this.userInput.value.trim();
        
        if (!input) {
            this.showMessage('Please enter some text to enhance!');
            return;
        }

        

        // Show loading state
        this.setLoadingState(true);
        
        try {
            const enhancedPrompt = await this.callEnhancementAPI(input, this.currentMode, this.currentProvider);
            this.enhancedOutput.value = enhancedPrompt;
            this.enhancedOutput.style.borderColor = '#48bb78';
            
            // Update usage statistics
            this.updateUsageStats();
            
            // Show success animation
            this.animateSuccess();
            
        } catch (error) {
            console.error('Enhancement failed:', error);
            this.showMessage(`Enhancement failed: ${error.message}`);
            this.enhancedOutput.style.borderColor = '#f56565';
        } finally {
            this.setLoadingState(false);
        }
    }

    async callEnhancementAPI(input, mode, provider) {
        // For demo mode, use mock enhancement
        if (provider === 'mock') {
            return this.generateMockEnhancedPrompt(input, mode);
        }
        
        // Call real backend API
        const headers = {
            'Content-Type': 'application/json'
        };
        
        const response = await fetch(`${this.apiEndpoint}/enhance`, {
            method: 'POST',
            headers,
            body: JSON.stringify({
                input,
                mode,
                provider
            })
        });
        
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || `HTTP ${response.status}: ${response.statusText}`);
        }
        
        const data = await response.json();
        return data.enhancedPrompt;
    }

    updateUsageStats() {
        // Usage tracking removed for simplified UI
    }

    generateMockEnhancedPrompt(input, mode) {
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

        return templates[mode];
    }

    setLoadingState(loading) {
        if (loading) {
            this.enhanceBtn.classList.add('loading');
            this.enhanceBtn.querySelector('.text').textContent = 'Enhancing...';
            this.enhanceBtn.disabled = true;
        } else {
            this.enhanceBtn.classList.remove('loading');
            this.enhanceBtn.querySelector('.text').textContent = 'Enhance My Prompt';
            this.enhanceBtn.disabled = false;
        }
    }

    animateSuccess() {
        this.enhancedOutput.style.animation = 'none';
        setTimeout(() => {
            this.enhancedOutput.style.animation = 'slideUp 0.5s ease';
        }, 10);
    }

    copyToClipboard() {
        if (!this.enhancedOutput.value) {
            this.showMessage('No enhanced prompt to copy!');
            return;
        }

        navigator.clipboard.writeText(this.enhancedOutput.value).then(() => {
            this.showMessage('Prompt copied to clipboard!');
            this.copyBtn.textContent = '✅ Copied!';
            setTimeout(() => {
                this.copyBtn.textContent = '📋 Copy';
            }, 2000);
        }).catch(() => {
            this.showMessage('Failed to copy. Please try again.');
        });
    }

    emailPrompt() {
        if (!this.enhancedOutput.value) {
            this.showMessage('No enhanced prompt to email!');
            return;
        }

        const subject = encodeURIComponent('My Enhanced AI Prompt');
        const body = encodeURIComponent(this.enhancedOutput.value);
        window.open(`mailto:?subject=${subject}&body=${body}`);
    }

    showComparison() {
        if (!this.enhancedOutput.value) {
            this.showMessage('Please enhance a prompt first!');
            return;
        }

        const beforeText = this.generateGenericExample();
        const afterText = this.enhancedOutput.value;

        document.getElementById('beforeText').textContent = beforeText;
        document.getElementById('afterText').textContent = afterText;
        
        this.comparisonModal.classList.add('active');
    }

    hideComparison() {
        this.comparisonModal.classList.remove('active');
    }

    generateGenericExample() {
        const input = this.userInput.value.trim();
        return `Generic AI response to "${input}":

This would typically result in a basic, one-size-fits-all output that lacks specificity, professional context, or targeted messaging. The response would be generic, unfocused, and require significant manual editing to be useful.

• No clear structure or format
• Missing audience awareness  
• Lacks professional context
• No specific objectives
• Generic tone and voice
• Limited actionable insights`;
    }

    showMessage(message) {
        // Create a toast notification
        const toast = document.createElement('div');
        toast.className = 'toast-message';
        toast.textContent = message;
        toast.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: white;
            color: #2d3748;
            padding: 15px 20px;
            border-radius: 10px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
            z-index: 10000;
            animation: slideIn 0.3s ease;
            max-width: 300px;
        `;
        
        document.body.appendChild(toast);
        
        setTimeout(() => {
            toast.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => {
                document.body.removeChild(toast);
            }, 300);
        }, 3000);
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

// Add CSS animations for toast messages
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    new PromptEnhancer();
});
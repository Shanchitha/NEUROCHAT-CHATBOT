// NeuroChat (Mind Network Interface) - Advanced AI Chatbot with Unique Features
class NeuroChat {
    constructor() {
        this.apiKey = 'AIzaSyAB4YQ3gdF27M5Ziprh7wOpTOomiJuQ9RE';
        this.apiBase = 'https://generativelanguage.googleapis.com/v1beta/models';
        this.model = (window && window.NEUROCHAT_MODEL) ? window.NEUROCHAT_MODEL : 'gemini-1.5-flash';
        this.modelFallbacks = Array.from(new Set([
            this.model,
            'gemini-1.5-flash',
            'gemini-1.5-pro',
            'gemini-pro'
        ]));
        this.chatMessages = document.getElementById('chatMessages');
        this.messageInput = document.getElementById('messageInput');
        this.sendButton = document.getElementById('sendButton');
        this.voiceButton = document.getElementById('voiceButton');
        this.typingIndicator = document.getElementById('typingIndicator');
        this.moodIndicator = document.getElementById('moodIndicator');
        this.currentMood = document.getElementById('currentMood');
        this.moodEmoji = document.getElementById('moodEmoji');
        this.neuralNetwork = null;
        
        // Personality and mood system
        this.currentPersonality = 'friendly';
        this.moods = {
            curious: { emoji: '🤔', color: '#667eea' },
            excited: { emoji: '😊', color: '#ffd700' },
            thoughtful: { emoji: '🤓', color: '#764ba2' },
            creative: { emoji: '🎨', color: '#ff6b6b' },
            helpful: { emoji: '🤝', color: '#4ecdc4' },
            surprised: { emoji: '😮', color: '#ff9ff3' }
        };
        
        // Voice recognition
        this.recognition = null;
        this.isRecording = false;
        
        // Conversation history for context
        this.conversationHistory = [];
        
        this.initializeApp();
    }

    initializeApp() {
        this.initializeEventListeners();
        this.initializeVoiceRecognition();
        this.createNeuralNetwork();
        this.setRandomMood();
        this.scrollToBottom();
        
        // Add welcome message with personality
        this.addWelcomeMessage();
    }

    initializeEventListeners() {
        // Send message on button click
        this.sendButton.addEventListener('click', () => this.sendMessage());
        
        // Send message on Enter key press
        this.messageInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                this.sendMessage();
            }
        });

        // Voice button
        this.voiceButton.addEventListener('click', () => this.toggleVoiceRecording());

        // Personality buttons (robust: support icon clicks by resolving closest button)
        document.querySelectorAll('.personality-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const targetButton = e.currentTarget || e.target.closest('.personality-btn');
                const personality = targetButton && targetButton.dataset ? targetButton.dataset.personality : null;
                if (personality) {
                    this.changePersonality(personality);
                }
            });
        });

        // Auto-resize input on typing
        this.messageInput.addEventListener('input', () => {
            this.messageInput.style.height = 'auto';
            this.messageInput.style.height = this.messageInput.scrollHeight + 'px';
        });

        // Focus input on page load
        this.messageInput.focus();
    }

    initializeVoiceRecognition() {
        if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            this.recognition = new SpeechRecognition();
            this.recognition.continuous = false;
            this.recognition.interimResults = false;
            this.recognition.lang = 'en-US';

            this.recognition.onresult = (event) => {
                const transcript = event.results[0][0].transcript;
                this.messageInput.value = transcript;
                this.messageInput.style.height = 'auto';
                this.messageInput.style.height = this.messageInput.scrollHeight + 'px';
                this.stopVoiceRecording();
            };

            this.recognition.onerror = () => {
                this.stopVoiceRecording();
                this.addMessage('Sorry, I couldn\'t hear you clearly. Please try again.', 'bot');
            };
        } else {
            this.voiceButton.style.display = 'none';
        }
    }

    createNeuralNetwork() {
        const neuralNetwork = document.createElement('div');
        neuralNetwork.className = 'neural-network';
        document.body.appendChild(neuralNetwork);

        // Create neural nodes
        for (let i = 0; i < 20; i++) {
            const node = document.createElement('div');
            node.className = 'neural-node';
            node.style.left = Math.random() * 100 + '%';
            node.style.top = Math.random() * 100 + '%';
            node.style.animationDelay = Math.random() * 3 + 's';
            neuralNetwork.appendChild(node);
        }

        this.neuralNetwork = neuralNetwork;
    }

    changePersonality(personality) {
        this.currentPersonality = personality;
        
        // Update active button
        document.querySelectorAll('.personality-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-personality="${personality}"]`).classList.add('active');
        
        // Update mood based on personality
        this.setPersonalityMood(personality);
        
        // Add personality change message
        this.addMessage(`Switching to ${personality} mode! 🎭`, 'bot');
    }

    setPersonalityMood(personality) {
        const personalityMoods = {
            friendly: 'excited',
            professional: 'thoughtful',
            creative: 'creative'
        };
        
        this.updateMood(personalityMoods[personality] || 'curious');
    }

    setRandomMood() {
        const moodKeys = Object.keys(this.moods);
        const randomMood = moodKeys[Math.floor(Math.random() * moodKeys.length)];
        this.updateMood(randomMood);
    }

    updateMood(mood) {
        if (this.moods[mood]) {
            this.currentMood.textContent = mood.charAt(0).toUpperCase() + mood.slice(1);
            this.moodEmoji.textContent = this.moods[mood].emoji;
            this.moodIndicator.style.borderColor = this.moods[mood].color;
        }
    }

    async sendMessage() {
        const message = this.messageInput.value.trim();
        if (!message) return;

        // Disable input and button
        this.setInputState(false);
        
        // Add user message to chat
        this.addMessage(message, 'user');
        
        // Add to conversation history
        this.conversationHistory.push({ role: 'user', content: message });
        
        // Clear input
        this.messageInput.value = '';
        this.messageInput.style.height = 'auto';
        
        // Show typing indicator
        this.showTypingIndicator();
        
        // Update mood based on message content
        this.analyzeMessageMood(message);
        // Update sentiment glow based on user message
        this.updateSentimentFromMessage(message);
        
        try {
            // Get AI response
            const response = await this.getAIResponse(message);
            this.hideTypingIndicator();
            this.addMessage(response, 'bot');
            
            // Add to conversation history
            this.conversationHistory.push({ role: 'assistant', content: response });
            
            // Update mood after response
            this.setRandomMood();
            
        } catch (error) {
            this.hideTypingIndicator();
            const friendly = this.formatFriendlyError(error);
            // For 404 model not found, keep UI clean: don't show the technical message
            const isModel404 = error && error.message === 'HttpError' && error.status === 404;
            if (!isModel404) {
                this.addMessage(friendly.userMessage, 'bot');
            }
            // Always provide a friendly, sentiment-aware fallback reply
            const fallbackReply = this.generateFallbackReply(message);
            if (fallbackReply) {
                this.addMessage(fallbackReply, 'bot');
            }
            console.error('NeuroChat error detail:', friendly.detail || error);
        } finally {
            // Re-enable input and button
            this.setInputState(true);
            this.messageInput.focus();
        }
    }

    analyzeMessageMood(message) {
        const lowerMessage = message.toLowerCase();
        
        if (lowerMessage.includes('?') || lowerMessage.includes('how') || lowerMessage.includes('what')) {
            this.updateMood('curious');
        } else if (lowerMessage.includes('!') || lowerMessage.includes('amazing') || lowerMessage.includes('awesome')) {
            this.updateMood('excited');
        } else if (lowerMessage.includes('help') || lowerMessage.includes('please')) {
            this.updateMood('helpful');
        } else if (lowerMessage.includes('art') || lowerMessage.includes('creative') || lowerMessage.includes('design')) {
            this.updateMood('creative');
        } else {
            this.updateMood('thoughtful');
        }
    }

    updateSentimentFromMessage(message) {
        const sentiment = this.classifySentiment(message);
        this.updateSentimentGlow(sentiment);
    }

    classifySentiment(message) {
        const text = (message || '').toLowerCase();
        const positiveKeywords = [
            'love','amazing','great','awesome','helpful','good','nice','fantastic','excellent','perfect','cool','thanks','thank you','😊','😀','👍','❤️'
        ];
        const negativeKeywords = [
            'hate','bad','terrible','awful','slow','frustrated','frustrating','problem','issue','broken','does not work','angry','😡','😞','👎'
        ];
        const creativeKeywords = [
            'creative','artistic','beautiful','inspiring','imaginative','art','design','colorful','vibrant','stunning','gorgeous','wonderful','magical','dreamy','🎨','✨','🌟','💫','🌈'
        ];

        let score = 0;
        let creativeScore = 0;
        
        positiveKeywords.forEach(k => { if (text.includes(k)) score += 1; });
        negativeKeywords.forEach(k => { if (text.includes(k)) score -= 1; });
        creativeKeywords.forEach(k => { if (text.includes(k)) creativeScore += 1; });

        // If creative/emotional keywords are present, prioritize creative sentiment
        if (creativeScore > 0) return 'creative';
        if (score > 0) return 'positive';
        if (score < 0) return 'negative';
        return 'neutral';
    }

    updateSentimentGlow(sentiment) {
        if (!this.neuralNetwork) return;
        this.neuralNetwork.classList.remove('sentiment-positive','sentiment-neutral','sentiment-negative','sentiment-creative');
        const cls = sentiment === 'positive' ? 'sentiment-positive' : 
                   sentiment === 'negative' ? 'sentiment-negative' : 
                   sentiment === 'creative' ? 'sentiment-creative' : 'sentiment-neutral';
        this.neuralNetwork.classList.add(cls);
    }

    async getAIResponse(message) {
        // Create personality-based system prompt
        const systemPrompts = {
            friendly: "You are a friendly, warm, and enthusiastic AI assistant. Use emojis, be conversational, and show genuine interest in helping.",
            professional: "You are a professional, knowledgeable, and efficient AI assistant. Provide clear, accurate, and well-structured responses.",
            creative: "You are a creative, imaginative, and artistic AI assistant. Think outside the box, use metaphors, and inspire creativity."
        };

        const systemPrompt = systemPrompts[this.currentPersonality] || systemPrompts.friendly;
        
        // Build context from conversation history
        let contextPrompt = systemPrompt + "\n\nConversation context:\n";
        const recentHistory = this.conversationHistory.slice(-6); // Last 3 exchanges
        recentHistory.forEach(entry => {
            contextPrompt += `${entry.role}: ${entry.content}\n`;
        });
        contextPrompt += `\nCurrent user message: ${message}`;

        const requestBody = {
            contents: [{
                parts: [{
                    text: contextPrompt
                }]
            }],
            generationConfig: {
                temperature: this.currentPersonality === 'creative' ? 0.9 : 0.7,
                topK: 40,
                topP: 0.95,
                maxOutputTokens: 1024,
            },
            safetySettings: [
                {
                    category: "HARM_CATEGORY_HARASSMENT",
                    threshold: "BLOCK_MEDIUM_AND_ABOVE"
                },
                {
                    category: "HARM_CATEGORY_HATE_SPEECH",
                    threshold: "BLOCK_MEDIUM_AND_ABOVE"
                },
                {
                    category: "HARM_CATEGORY_SEXUALLY_EXPLICIT",
                    threshold: "BLOCK_MEDIUM_AND_ABOVE"
                },
                {
                    category: "HARM_CATEGORY_DANGEROUS_CONTENT",
                    threshold: "BLOCK_MEDIUM_AND_ABOVE"
                }
            ]
        };

        const apiKey = (window && window.NEUROCHAT_API_KEY) ? window.NEUROCHAT_API_KEY : this.apiKey;
        if (!apiKey || /^(?:AIza|sk-)?[A-Za-z0-9_-]{0,10}$/.test(apiKey)) {
            throw new Error('MissingOrInvalidApiKey');
        }
        // Try the configured model plus fallbacks to avoid 404s
        let lastError = null;
        for (const model of this.modelFallbacks) {
            try {
                const url = `${this.apiBase}/${encodeURIComponent(model)}:generateContent?key=${apiKey}`;
                const response = await fetch(url, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(requestBody)
                });

                if (!response.ok) {
                    const text = await response.text().catch(() => '');
                    let payload;
                    try { payload = text ? JSON.parse(text) : undefined; } catch {}
                    const err = new Error('HttpError');
                    err.status = response.status;
                    err.payload = payload || text;
                    // If 404 on this model, try the next fallback
                    if (err.status === 404) {
                        lastError = err;
                        continue;
                    }
                    throw err;
                }

                const data = await response.json();
                if (data.candidates && data.candidates[0] && data.candidates[0].content) {
                    return data.candidates[0].content.parts[0].text;
                } else {
                    throw new Error('Invalid response format');
                }
            } catch (e) {
                // For network or other issues, bail out immediately
                if (e && e.message === 'HttpError' && e.status === 404) {
                    lastError = e;
                    continue;
                }
                lastError = e;
                break;
            }
        }
        throw lastError || new Error('UnknownError');
    }

    formatFriendlyError(error) {
        // Provide clearer guidance for unknown or network errors
        const isNetworkLike = (err) => {
            // fetch network errors often have no status and TypeError name
            return err && (!err.status) && (err.name === 'TypeError' || /NetworkError|Failed to fetch|load failed/i.test(String(err)));
        };
        const unknown = {
            userMessage: isNetworkLike(error)
                ? 'Network error. Please check your internet connection or CORS settings, then try again.'
                : 'Unexpected error. Please try again, or check the console for details.',
            detail: error
        };
        if (!error || typeof error !== 'object') return unknown;
        if (error.message === 'MissingOrInvalidApiKey') {
            return {
                userMessage: 'API key is missing or invalid. Set window.NEUROCHAT_API_KEY and try again.',
                detail: 'MissingOrInvalidApiKey'
            };
        }
        if (error.message === 'Invalid response format') {
            return {
                userMessage: 'I could not understand the response. Please try again.',
                detail: error
            };
        }
        if (error.message === 'HttpError') {
            const status = error.status;
            if (status === 401 || status === 403) {
                return {
                    userMessage: 'Authorization failed. Please verify your API key/permissions.',
                    detail: error
                };
            }
            if (status === 429) {
                return {
                    userMessage: 'I am being rate-limited. Please wait a moment and try again.',
                    detail: error
                };
            }
            if (status === 404) {
                return {
                    userMessage: 'Model endpoint not found (404). Verify the model name (e.g., gemini-1.5-flash) and API base.',
                    detail: error
                };
            }
            if (status >= 500) {
                return {
                    userMessage: 'The AI service is temporarily unavailable. Please try again shortly.',
                    detail: error
                };
            }
            return {
                userMessage: `Request failed (status ${status}). Please try again.`,
                detail: error
            };
        }
        return unknown;
    }

    generateFallbackReply(message) {
        const sentiment = this.classifySentiment(message);
        const personality = this.currentPersonality;
        
        // Extract key topics from the message for more contextual responses
        const topics = this.extractTopics(message);
        
        // Multiple response options per personality and sentiment
        const responseOptions = {
            friendly: {
                positive: [
                    "Yay! I'm glad you liked that 😄",
                    "That's wonderful to hear! Thanks for the kind words! 😊",
                    "Awesome! Your feedback makes my day! 🌟",
                    "So happy you enjoyed it! Keep the good vibes coming! ✨"
                ],
                neutral: [
                    "Thanks for your honest feedback! I'll note your suggestion to improve response speed. 😊",
                    "Got it! I appreciate you sharing your thoughts with me.",
                    "Thanks for the input! I'll keep that in mind for next time.",
                    "I hear you! Thanks for taking the time to share your perspective."
                ],
                negative: [
                    "I'm really sorry that felt frustrating. I appreciate you telling me—let's make it better together.",
                    "Oh no! I hate that it didn't work well for you. Let's fix this!",
                    "I'm sorry you had a tough time. Your feedback helps me improve!",
                    "That sounds frustrating! I'm here to help make it better."
                ]
            },
            professional: {
                positive: [
                    "Appreciate the positive feedback. I'll continue delivering reliable results.",
                    "Thank you for the constructive input. I'll maintain this standard.",
                    "Grateful for your feedback. I'll ensure consistent performance.",
                    "Thank you for the endorsement. I'll continue to meet expectations."
                ],
                neutral: [
                    "Thank you for your feedback. I'll record that.",
                    "I appreciate your input. I'll document this for future reference.",
                    "Thank you for sharing. I'll take this into consideration.",
                    "I've noted your feedback. Thank you for the input."
                ],
                negative: [
                    "Thanks for the candid input. I'll prioritize improvements accordingly.",
                    "I appreciate your honest feedback. I'll address these concerns.",
                    "Thank you for bringing this to my attention. I'll work on improvements.",
                    "I value your feedback. I'll focus on resolving these issues."
                ]
            },
            creative: {
                positive: [
                    "Love that energy! 🌟 Your good vibes spark new ideas!",
                    "Your enthusiasm is contagious! Let's keep this creative flow going! ✨",
                    "Amazing! Your positive vibes are fueling my creative circuits! 🎨",
                    "Fantastic! Your energy is inspiring new possibilities! 🌈"
                ],
                neutral: [
                    "Noted! Let's refine the flow and keep the momentum. ✨",
                    "I see what you mean! Let's tune this creative frequency. 🎵",
                    "Got it! Let's adjust the creative wavelength. 🌊",
                    "I hear you! Let's recalibrate the artistic flow. 🎭"
                ],
                negative: [
                    "Your words light up my neural sky 🌌 Let's turn this into something better.",
                    "I feel the creative tension! Let's transform this into innovation! 🔥",
                    "Your feedback is like a storm—let's channel it into something beautiful! ⚡",
                    "I sense the creative friction! Let's use this energy to create something amazing! 🌪️"
                ]
            }
        };

        // Get response options for current personality and sentiment
        const options = responseOptions[personality] || responseOptions.friendly;
        const sentimentOptions = options[sentiment] || options.neutral;
        
        // Add topic-specific responses if we detect specific topics
        if (topics.length > 0) {
            const topicResponses = this.getTopicSpecificResponses(personality, sentiment, topics);
            if (topicResponses.length > 0) {
                sentimentOptions.push(...topicResponses);
            }
        }
        
        // Randomly select from available options
        const randomIndex = Math.floor(Math.random() * sentimentOptions.length);
        return sentimentOptions[randomIndex];
    }

    extractTopics(message) {
        const text = message.toLowerCase();
        const topics = [];
        
        if (text.includes('speed') || text.includes('slow') || text.includes('fast')) topics.push('speed');
        if (text.includes('interface') || text.includes('ui') || text.includes('design')) topics.push('interface');
        if (text.includes('response') || text.includes('reply') || text.includes('answer')) topics.push('response');
        if (text.includes('feature') || text.includes('function')) topics.push('feature');
        if (text.includes('bug') || text.includes('error') || text.includes('problem')) topics.push('bug');
        if (text.includes('help') || text.includes('support')) topics.push('help');
        
        return topics;
    }

    getTopicSpecificResponses(personality, sentiment, topics) {
        const responses = [];
        
        topics.forEach(topic => {
            switch(topic) {
                case 'speed':
                    if (personality === 'friendly') {
                        responses.push("I'll work on being faster for you! 🚀");
                    } else if (personality === 'professional') {
                        responses.push("I'll optimize response times accordingly.");
                    } else {
                        responses.push("Let's accelerate this creative process! ⚡");
                    }
                    break;
                case 'interface':
                    if (personality === 'friendly') {
                        responses.push("Thanks for the UI feedback! I'll make it more user-friendly! 🎨");
                    } else if (personality === 'professional') {
                        responses.push("I'll review the interface design based on your feedback.");
                    } else {
                        responses.push("Let's redesign this canvas together! 🖌️");
                    }
                    break;
                case 'response':
                    if (personality === 'friendly') {
                        responses.push("I'll work on giving you better responses! 💬");
                    } else if (personality === 'professional') {
                        responses.push("I'll enhance response quality based on your input.");
                    } else {
                        responses.push("Let's craft more creative responses! ✍️");
                    }
                    break;
            }
        });
        
        return responses;
    }

    addMessage(text, sender) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${sender}-message`;
        
        const avatar = document.createElement('div');
        avatar.className = 'message-avatar';
        avatar.innerHTML = sender === 'user' ? '<i class="fas fa-user"></i>' : '<i class="fas fa-robot"></i>';
        
        const content = document.createElement('div');
        content.className = 'message-content';
        
        const messageText = document.createElement('p');
        messageText.textContent = text;
        
        const time = document.createElement('span');
        time.className = 'message-time';
        time.textContent = this.getCurrentTime();
        
        content.appendChild(messageText);
        content.appendChild(time);
        
        // Add reactions for bot messages
        if (sender === 'bot') {
            const reactions = document.createElement('div');
            reactions.className = 'message-reactions';
            reactions.innerHTML = `
                <button class="reaction-btn" data-reaction="👍">👍</button>
                <button class="reaction-btn" data-reaction="❤️">❤️</button>
                <button class="reaction-btn" data-reaction="😂">😂</button>
                <button class="reaction-btn" data-reaction="🤔">🤔</button>
            `;
            
            // Add reaction event listeners
            reactions.querySelectorAll('.reaction-btn').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    e.target.classList.toggle('active');
                    this.addMessage(`Thanks for the ${e.target.dataset.reaction} reaction! 😊`, 'bot');
                });
            });
            
            content.appendChild(reactions);
        }
        
        messageDiv.appendChild(avatar);
        messageDiv.appendChild(content);
        
        this.chatMessages.appendChild(messageDiv);
        this.scrollToBottom();
    }

    addWelcomeMessage() {
        const welcomeMessages = {
            friendly: "Hey there! 👋 I'm NeuroChat, your friendly AI companion! I'm here to chat, help, and have some fun together. What's on your mind?",
            professional: "Good day! I'm NeuroChat, your professional AI assistant. I'm ready to provide accurate, efficient, and well-structured assistance. How may I help you today?",
            creative: "Hello, creative soul! 🎨 I'm NeuroChat, your imaginative AI partner. Let's explore ideas, think outside the box, and create something amazing together! What inspires you?"
        };
        
        setTimeout(() => {
            this.addMessage(welcomeMessages[this.currentPersonality], 'bot');
        }, 1000);
    }

    toggleVoiceRecording() {
        if (!this.recognition) return;
        
        if (this.isRecording) {
            this.stopVoiceRecording();
        } else {
            this.startVoiceRecording();
        }
    }

    startVoiceRecording() {
        this.isRecording = true;
        this.voiceButton.classList.add('recording');
        this.voiceButton.innerHTML = '<i class="fas fa-stop"></i>';
        this.recognition.start();
    }

    stopVoiceRecording() {
        this.isRecording = false;
        this.voiceButton.classList.remove('recording');
        this.voiceButton.innerHTML = '<i class="fas fa-microphone"></i>';
        if (this.recognition) {
            this.recognition.stop();
        }
    }

    showTypingIndicator() {
        this.typingIndicator.classList.add('show');
        this.scrollToBottom();
    }

    hideTypingIndicator() {
        this.typingIndicator.classList.remove('show');
    }

    setInputState(enabled) {
        this.messageInput.disabled = !enabled;
        this.sendButton.disabled = !enabled;
        this.voiceButton.disabled = !enabled;
        
        if (enabled) {
            this.sendButton.style.opacity = '1';
            this.sendButton.style.cursor = 'pointer';
            this.voiceButton.style.opacity = '1';
            this.voiceButton.style.cursor = 'pointer';
        } else {
            this.sendButton.style.opacity = '0.5';
            this.sendButton.style.cursor = 'not-allowed';
            this.voiceButton.style.opacity = '0.5';
            this.voiceButton.style.cursor = 'not-allowed';
        }
    }

    getCurrentTime() {
        const now = new Date();
        return now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }

    scrollToBottom() {
        setTimeout(() => {
            this.chatMessages.scrollTop = this.chatMessages.scrollHeight;
        }, 100);
    }
}

// Initialize NeuroChat when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new NeuroChat();
});

// Add some helpful keyboard shortcuts
document.addEventListener('keydown', (e) => {
    // Ctrl/Cmd + K to focus input
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        document.getElementById('messageInput').focus();
    }
    
    // Escape to clear input
    if (e.key === 'Escape') {
        const input = document.getElementById('messageInput');
        if (input === document.activeElement) {
            input.value = '';
            input.style.height = 'auto';
        }
    }
    
    // Space + V for voice input
    if (e.key === ' ' && e.ctrlKey) {
        e.preventDefault();
        document.getElementById('voiceButton').click();
    }
});

// Add smooth scrolling behavior
document.documentElement.style.scrollBehavior = 'smooth';

// Handle page visibility changes
document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
        // Page became visible, focus input
        setTimeout(() => {
            document.getElementById('messageInput').focus();
        }, 100);
    }
});

// Add some fun Easter eggs
let clickCount = 0;
document.querySelector('.brain-pulse').addEventListener('click', () => {
    clickCount++;
    if (clickCount === 5) {
        const chat = window.neuroChat;
        if (chat) {
            chat.addMessage('🧠 Brain mode activated! I feel extra smart now!', 'bot');
            chat.updateMood('excited');
        }
        clickCount = 0;
    }
});
// chatbot.component.ts
import { Component, OnInit } from '@angular/core';

// chatbot.module.ts (Add this to your app module or create a separate module)
/*
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ChatbotComponent } from './chatbot.component';

@NgModule({
  declarations: [ChatbotComponent],
  imports: [CommonModule, FormsModule],
  exports: [ChatbotComponent]
})
export class ChatbotModule { }
*/

interface Message {
  text: string;
  isUser: boolean;
  timestamp: Date;
}

interface KnowledgeBase {
  [key: string]: string[];
}

@Component({
  selector: 'app-chatbot',
  template: `
    <div class="chatbot-container" [class.minimized]="isMinimized">
      <!-- Chat Toggle Button -->
      <button 
        class="chat-toggle-btn" 
        (click)="toggleChat()"
        [class.pulsing]="!isMinimized && messages.length === 1">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="white">
          <path d="M12 2C6.48 2 2 6.48 2 12c0 1.54.36 3.04.97 4.41L1 23l6.59-1.97C9.96 21.64 11.46 22 13 22h7c1.1 0 2-.9 2-2V12c0-5.52-4.48-10-10-10z"/>
        </svg>
        <span class="notification-badge" *ngIf="hasUnreadMessage">!</span>
      </button>

      <!-- Chat Window -->
      <div class="chat-window" *ngIf="!isMinimized">
        <div class="chat-header">
          <div class="header-info">
            <h3>Bionic Soul Assistant</h3>
            <span class="status">Online • AI-Powered</span>
          </div>
          <button class="minimize-btn" (click)="toggleChat()">−</button>
        </div>

        <div class="chat-messages" #messagesContainer>
          <div *ngFor="let message of messages" 
               class="message" 
               [class.user-message]="message.isUser"
               [class.bot-message]="!message.isUser">
            <div class="message-content">
              <p [innerHTML]="message.text"></p>
              <span class="timestamp">{{formatTime(message.timestamp)}}</span>
            </div>
          </div>
          <div *ngIf="isTyping" class="message bot-message typing">
            <div class="typing-indicator">
              <span></span><span></span><span></span>
            </div>
          </div>
        </div>

        <div class="chat-input">
          <div class="input-group">
            <input 
              type="text" 
              [(ngModel)]="currentMessage" 
              (keyup.enter)="sendMessage()"
              placeholder="Ask about prosthetics, bionics, health..."
              [disabled]="isTyping"
              #messageInput>
            <button (click)="sendMessage()" [disabled]="!currentMessage.trim() || isTyping">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/>
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .chatbot-container {
      position: fixed;
      bottom: 20px;
      right: 20px;
      z-index: 1000;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    }

    .chat-toggle-btn {
      width: 60px;
      height: 60px;
      border-radius: 50%;
      background: linear-gradient(135deg, #1039efff 0%, #270b9fff 100%);
      border: none;
      color: white;
      cursor: pointer;
      box-shadow: 0 4px 20px rgba(0,0,0,0.15);
      display: flex;
      align-items: center;
      justify-content: center;
      position: relative;
      transition: all 0.3s ease;
    }

    .chat-toggle-btn:hover {
      transform: translateY(-2px);
      box-shadow: 0 6px 25px rgba(0,0,0,0.2);
    }

    .chat-toggle-btn.pulsing {
      animation: pulse 2s infinite;
    }

    @keyframes pulse {
      0% { box-shadow: 0 4px 20px rgba(0,0,0,0.15); }
      50% { box-shadow: 0 4px 20px rgba(102, 126, 234, 0.4); }
      100% { box-shadow: 0 4px 20px rgba(0,0,0,0.15); }
    }

    .notification-badge {
      position: absolute;
      top: -5px;
      right: -5px;
      background: #ff4757;
      color: white;
      border-radius: 50%;
      width: 20px;
      height: 20px;
      font-size: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .chat-window {
      position: absolute;
      bottom: 80px;
      right: 0;
      width: 350px;
      height: 500px;
      background: white;
      border-radius: 20px;
      box-shadow: 0 10px 40px rgba(0,0,0,0.15);
      display: flex;
      flex-direction: column;
      overflow: hidden;
      animation: slideUp 0.3s ease-out;
    }

    @keyframes slideUp {
      from {
        opacity: 0;
        transform: translateY(20px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    .chat-header {
      background: linear-gradient(135deg, #1a3bceff 0%, #311c8dff 100%);
      color: white;
      padding: 20px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .header-info h3 {
      margin: 0;
      font-size: 18px;
      font-weight: 600;
    }

    .status {
      font-size: 12px;
      opacity: 0.9;
    }

    .minimize-btn {
      background: none;
      border: none;
      color: white;
      font-size: 24px;
      cursor: pointer;
      width: 30px;
      height: 30px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .minimize-btn:hover {
      background: rgba(255,255,255,0.1);
    }

    .chat-messages {
      flex: 1;
      overflow-y: auto;
      padding: 20px;
      background: #f8f9fa;
    }

    .message {
      margin-bottom: 15px;
      display: flex;
    }

    .user-message {
      justify-content: flex-end;
    }

    .bot-message {
      justify-content: flex-start;
    }

    .message-content {
      max-width: 80%;
      padding: 12px 16px;
      border-radius: 18px;
      position: relative;
    }

    .user-message .message-content {
      background: linear-gradient(135deg, #1a3bceff 0%, #311c8dff 100%);
      color: white;
    }

    .bot-message .message-content {
      background: white;
      color: #333;
      border: 1px solid #e1e5e9;
    }

    .message-content p {
      margin: 0;
      line-height: 1.4;
    }

    .timestamp {
      font-size: 10px;
      opacity: 0.7;
      margin-top: 4px;
      display: block;
    }

    .typing-indicator {
      display: flex;
      align-items: center;
      padding: 12px 16px;
      background: white;
      border-radius: 18px;
      border: 1px solid #e1e5e9;
    }

    .typing-indicator span {
      height: 8px;
      width: 8px;
      border-radius: 50%;
      background: #999;
      margin: 0 2px;
      animation: typing 1.4s infinite;
    }

    .typing-indicator span:nth-child(2) {
      animation-delay: 0.2s;
    }

    .typing-indicator span:nth-child(3) {
      animation-delay: 0.4s;
    }

    @keyframes typing {
      0%, 60%, 100% { transform: translateY(0); }
      30% { transform: translateY(-10px); }
    }

    .chat-input {
      padding: 20px;
      background: white;
      border-top: 1px solid #e1e5e9;
    }

    .input-group {
      display: flex;
      align-items: center;
      background: #f1f3f4;
      border-radius: 25px;
      padding: 8px;
    }

    .input-group input {
      flex: 1;
      border: none;
      outline: none;
      padding: 8px 16px;
      background: transparent;
      font-size: 14px;
    }

    .input-group button {
      background: linear-gradient(135deg, #1a3bceff 0%, #311c8dff 100%);
      border: none;
      border-radius: 50%;
      width: 40px;
      height: 40px;
      color: white;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.2s ease;
    }

    .input-group button:hover:not(:disabled) {
      transform: scale(1.05);
    }

    .input-group button:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    @media (max-width: 768px) {
      .chat-window {
        width: 320px;
        height: 450px;
      }
    }
  `]
})
export class ChatbotComponent implements OnInit {
  messages: Message[] = [];
  currentMessage: string = '';
  isMinimized: boolean = true;
  isTyping: boolean = false;
  hasUnreadMessage: boolean = false;

  // AI-like knowledge base for prosthetics and bionics
  private knowledgeBase: KnowledgeBase = {
    prosthetic: [
      "Prosthetic limbs are artificial devices designed to replace missing body parts. Modern prosthetics use advanced materials like carbon fiber and titanium for durability and lightweight performance.",
      "There are several types of prosthetics: mechanical (body-powered), myoelectric (muscle-controlled), and advanced bionic limbs that respond to neural signals.",
      "The fitting process typically takes 3-6 months and involves multiple appointments with a prosthetist to ensure proper fit, comfort, and functionality."
    ],
    bionic: [
      "Bionic limbs represent cutting-edge technology that interfaces directly with the user's nervous system, allowing for more natural control and even sensory feedback.",
      "Advanced bionic arms can perform complex tasks like typing, playing piano, or even feeling texture through haptic feedback systems.",
      "The latest bionic legs incorporate adaptive learning algorithms that adjust to the user's walking pattern and terrain automatically."
    ],
    cost: [
      "Prosthetic costs vary widely: basic prosthetics ($5,000-$15,000), advanced myoelectric ($25,000-$75,000), and cutting-edge bionic limbs ($100,000+).",
      "Many insurance plans cover basic prosthetics, and there are grants and financing options available for advanced bionic devices.",
      "Consider the long-term value: while bionic limbs have higher upfront costs, they often provide better functionality and durability."
    ],
    recovery: [
      "Recovery and adaptation typically take 3-12 months depending on the type of amputation and prosthetic chosen.",
      "Physical therapy is crucial for learning to use your new prosthetic effectively and safely.",
      "Psychological support is equally important - many users find support groups and counseling helpful during the transition."
    ],
    maintenance: [
      "Regular maintenance is essential: daily cleaning, weekly inspections, and monthly professional check-ups.",
      "Battery life for bionic prosthetics typically ranges from 8-16 hours depending on usage patterns.",
      "Most manufacturers offer comprehensive warranties and 24/7 technical support for bionic devices."
    ],
    sports: [
      "Many prosthetic users excel in sports with specialized athletic prosthetics designed for running, swimming, cycling, and other activities.",
      "Paralympic athletes use advanced carbon fiber running blades and sport-specific prosthetics optimized for performance.",
      "Waterproof bionic limbs are available for swimming and water sports, with sealed electronics and corrosion-resistant materials."
    ],
    daily: [
      "Modern prosthetics are designed for daily activities: cooking, driving, typing, and personal care tasks.",
      "Smart prosthetics can remember frequently used grip patterns and automatically adjust for different activities.",
      "Many users report that after the adaptation period, using their prosthetic becomes second nature for most daily tasks."
    ],
    technology: [
      "Current bionic technology includes EMG sensors, machine learning algorithms, and even brain-computer interfaces for advanced control.",
      "Emerging technologies include 3D-printed custom prosthetics, AI-powered adaptive control, and regenerative medicine approaches.",
      "The future of prosthetics includes direct neural integration, advanced haptic feedback, and potentially biological limb regeneration."
    ]
  };

  ngOnInit() {
    this.addBotMessage("Hello! I'm your Bionic Soul assistant. I'm here to help you with questions about prosthetics, bionic limbs, and related health topics. How can I assist you today? 🦾");
  }

  toggleChat() {
    this.isMinimized = !this.isMinimized;
    if (!this.isMinimized) {
      this.hasUnreadMessage = false;
    }
  }

  sendMessage() {
    if (!this.currentMessage.trim()) return;

    this.addUserMessage(this.currentMessage);
    const userQuery = this.currentMessage.toLowerCase();
    this.currentMessage = '';

    this.isTyping = true;
    
    // Simulate AI processing delay
    setTimeout(() => {
      const response = this.generateAIResponse(userQuery);
      this.addBotMessage(response);
      this.isTyping = false;
      
      if (this.isMinimized) {
        this.hasUnreadMessage = true;
      }
    }, 1000 + Math.random() * 2000); // 1-3 second delay
  }

  private generateAIResponse(query: string): string {
    // Enhanced AI-like response generation
    const medicalDisclaimer = "<br><br><small><em>⚕️ This information is for educational purposes. Always consult healthcare professionals for personalized medical advice.</em></small>";
    
    // Check for greeting
    if (this.containsWords(query, ['hello', 'hi', 'hey', 'bonjour', 'salut'])) {
      return "Hello! I'm here to help you learn about prosthetics and bionic technology. What specific questions do you have?";
    }

    // Check for gratitude
    if (this.containsWords(query, ['thank', 'thanks', 'merci'])) {
      return "You're very welcome! I'm glad I could help. Feel free to ask any other questions about prosthetics or bionic technology. 😊";
    }

    // Medical emergency detection
    if (this.containsWords(query, ['emergency', 'urgent', 'pain', 'bleeding', 'infection'])) {
      return "🚨 If this is a medical emergency, please contact emergency services immediately or visit your nearest emergency room. For non-emergency medical concerns, please consult with your healthcare provider or prosthetist.";
    }

    // Category-based intelligent responses
    for (const [category, responses] of Object.entries(this.knowledgeBase)) {
      if (this.isQueryRelated(query, category)) {
        const baseResponse = this.selectBestResponse(responses, query);
        const enhancedResponse = this.addContextualInformation(baseResponse, category, query);
        return enhancedResponse + medicalDisclaimer;
      }
    }

    // Fuzzy matching for partial matches
    const partialMatch = this.findPartialMatch(query);
    if (partialMatch) {
      return partialMatch + medicalDisclaimer;
    }

    // Default intelligent response
    return `I understand you're asking about "${query}". While I specialize in prosthetics and bionic technology, I'd be happy to help if you can be more specific. You might ask about:
    <br>• Types of prosthetics or bionic limbs
    <br>• Costs and insurance coverage
    <br>• Daily life with prosthetics
    <br>• Recovery and rehabilitation
    <br>• Latest technology and innovations
    <br><br>What specific aspect interests you most?`;
  }

  private isQueryRelated(query: string, category: string): boolean {
    const categoryKeywords: { [key: string]: string[] } = {
      prosthetic: ['prosthetic', 'artificial', 'limb', 'amputation', 'amputee'],
      bionic: ['bionic', 'robotic', 'electronic', 'myoelectric', 'neural', 'cyborg'],
      cost: ['cost', 'price', 'expensive', 'cheap', 'insurance', 'coverage', 'afford', 'money', 'payment'],
      recovery: ['recovery', 'healing', 'rehabilitation', 'therapy', 'adapt', 'learning', 'training'],
      maintenance: ['maintenance', 'care', 'cleaning', 'repair', 'battery', 'charging', 'service'],
      sports: ['sport', 'athletic', 'running', 'swimming', 'exercise', 'paralympic', 'competition'],
      daily: ['daily', 'everyday', 'routine', 'work', 'cooking', 'driving', 'activities'],
      technology: ['technology', 'tech', 'innovation', 'future', 'ai', 'smart', 'advanced', 'research']
    };

    const keywords = categoryKeywords[category] || [];
    return keywords.some(keyword => query.includes(keyword));
  }

  private selectBestResponse(responses: string[], query: string): string {
    // Simple scoring system to select most relevant response
    let bestResponse = responses[0];
    let bestScore = 0;

    responses.forEach(response => {
      let score = 0;
      const responseWords = response.toLowerCase().split(' ');
      const queryWords = query.split(' ');

      queryWords.forEach(word => {
        if (responseWords.some(responseWord => responseWord.includes(word) || word.includes(responseWord))) {
          score++;
        }
      });

      if (score > bestScore) {
        bestScore = score;
        bestResponse = response;
      }
    });

    return bestResponse;
  }

  private addContextualInformation(response: string, category: string, query: string): string {
    // Add contextual follow-up questions or information
    const contextualAdditions: { [key: string]: string } = {
      prosthetic: "<br><br>💡 Would you like to know more about specific types of prosthetics or the fitting process?",
      bionic: "<br><br>🤖 Interested in learning about the latest bionic technology or how neural control works?",
      cost: "<br><br>💰 I can also provide information about financing options or insurance coverage specifics.",
      recovery: "<br><br>🏥 Would you like tips for rehabilitation or information about support resources?",
      maintenance: "<br><br>🔧 Need specific maintenance schedules or troubleshooting help?",
      sports: "<br><br>🏃‍♀️ Curious about specific sports prosthetics or training programs?",
      daily: "<br><br>🏠 Want to know about specific daily activities or adaptive techniques?",
      technology: "<br><br>🔬 Interested in emerging technologies or research developments?"
    };

    return response + (contextualAdditions[category] || "");
  }

  private findPartialMatch(query: string): string | null {
    const commonTerms = [
      { terms: ['arm', 'hand', 'finger'], response: "Upper limb prosthetics include arms, hands, and partial hand prosthetics. Modern options range from mechanical hooks to advanced bionic hands with individual finger control." },
      { terms: ['leg', 'foot', 'knee'], response: "Lower limb prosthetics include legs, feet, and knee units. Advanced options feature microprocessor-controlled knees and energy-return feet for natural walking." },
      { terms: ['insurance', 'coverage'], response: "Most insurance plans cover basic prosthetics. Coverage for advanced bionic limbs varies, but many providers are expanding coverage as these devices become more mainstream." },
      { terms: ['children', 'pediatric', 'kids'], response: "Pediatric prosthetics require special consideration for growth and development. Many companies offer growing prosthetics and colorful, fun designs for children." }
    ];

    for (const item of commonTerms) {
      if (item.terms.some(term => query.includes(term))) {
        return item.response;
      }
    }

    return null;
  }

  private containsWords(text: string, words: string[]): boolean {
    return words.some(word => text.includes(word));
  }

  private addUserMessage(message: string) {
    this.messages.push({
      text: message,
      isUser: true,
      timestamp: new Date()
    });
    this.scrollToBottom();
  }

  private addBotMessage(message: string) {
    this.messages.push({
      text: message,
      isUser: false,
      timestamp: new Date()
    });
    this.scrollToBottom();
  }

  private scrollToBottom() {
    setTimeout(() => {
      const messagesContainer = document.querySelector('.chat-messages');
      if (messagesContainer) {
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
      }
    }, 100);
  }

  formatTime(date: Date): string {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }
}
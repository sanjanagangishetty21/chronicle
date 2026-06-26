document.addEventListener('DOMContentLoaded', () => {
  // --- DOM Elements ---
  const subscribeForm = document.getElementById('subscribe-form');
  const subName = document.getElementById('sub-name');
  const subEmail = document.getElementById('sub-email');
  const interestCheckboxes = document.querySelectorAll('.checkbox-input');
  
  const formWrap = document.getElementById('subscription-form-wrap');
  const successWrap = document.getElementById('subscription-success');
  const successUserName = document.getElementById('success-user-name');
  const subResetBtn = document.getElementById('sub-reset-btn');

  const chatMessages = document.getElementById('chat-messages');
  const chatInputForm = document.getElementById('chat-input-form');
  const chatInput = document.getElementById('chat-input');

  // --- Initialize ---
  function init() {
    setupEventListeners();
  }

  // --- Event Listeners ---
  function setupEventListeners() {
    // Newsletter Submit
    if (subscribeForm) {
      subscribeForm.addEventListener('submit', handleSubscription);
    }

    // Newsletter Reset/Reset Form
    if (subResetBtn) {
      subResetBtn.addEventListener('click', resetSubscriptionForm);
    }

    // Chat Form Submit
    if (chatInputForm) {
      chatInputForm.addEventListener('submit', handleChatSubmit);
    }

    // Remove input error borders on change/input
    const inputs = [subName, subEmail];
    inputs.forEach(input => {
      if (input) {
        input.addEventListener('input', () => {
          input.style.borderColor = '';
        });
      }
    });
  }

  // --- Newsletter Subscription Actions ---
  function handleSubscription(e) {
    e.preventDefault();

    const name = subName.value.trim();
    const email = subEmail.value.trim();
    
    // Check Interests
    const selectedInterests = [];
    interestCheckboxes.forEach(cb => {
      if (cb.checked) {
        selectedInterests.push(cb.value);
      }
    });

    // Validation checks
    let isValid = true;

    if (!name) {
      subName.style.borderColor = 'var(--danger)';
      isValid = false;
    }

    // Email regex check
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email)) {
      subEmail.style.borderColor = 'var(--danger)';
      isValid = false;
    }

    if (selectedInterests.length === 0) {
      isValid = false;
      showToast('❌ Select at least one topic of interest.');
      return;
    }

    if (!isValid) {
      showToast('❌ Please fill in the highlighted fields correctly.');
      return;
    }

    // Save to localStorage
    try {
      const subscriber = {
        name,
        email,
        interests: selectedInterests,
        date: new Date().toISOString()
      };
      
      localStorage.setItem('chronicle_subscriber', JSON.stringify(subscriber));
      
      // Update UI
      if (successUserName) {
        successUserName.textContent = name;
      }
      
      if (formWrap) formWrap.style.display = 'none';
      if (successWrap) successWrap.style.display = 'flex';
      
      showToast('🎉 Newsletter subscription telemetry verified!');
    } catch (err) {
      console.error('Failed to save subscriber details:', err);
      showToast('❌ Local registry write failed.');
    }
  }

  function resetSubscriptionForm() {
    if (subscribeForm) {
      subscribeForm.reset();
      
      // Keep checkboxes checked by default on reset
      interestCheckboxes.forEach(cb => {
        cb.checked = true;
      });
    }
    
    if (formWrap) formWrap.style.display = 'block';
    if (successWrap) successWrap.style.display = 'none';
    
    if (subName) subName.style.borderColor = '';
    if (subEmail) subEmail.style.borderColor = '';
  }

  // --- Chatbot Support Actions ---
  function handleChatSubmit(e) {
    e.preventDefault();

    const userMessage = chatInput.value.trim();
    if (!userMessage) return;

    // 1. Append User Message
    appendMessage(userMessage, 'user');
    chatInput.value = '';
    
    // Auto-scroll
    scrollToBottom();

    // 2. Show Typing Indicator
    const typingIndicator = showTypingIndicator();
    scrollToBottom();

    // 3. Process Response after delay
    setTimeout(() => {
      // Remove typing indicator
      typingIndicator.remove();

      // Formulate response
      const botResponse = generateBotResponse(userMessage);
      appendMessage(botResponse, 'bot');
      scrollToBottom();
    }, 1200); // 1.2s simulated delay
  }

  function appendMessage(text, sender) {
    if (!chatMessages) return;

    const bubble = document.createElement('div');
    bubble.className = `message-bubble ${sender}`;
    // Use HTML inside to allow strong tags in response, but escape user messages
    if (sender === 'user') {
      bubble.textContent = text;
    } else {
      bubble.innerHTML = text;
    }

    chatMessages.appendChild(bubble);
  }

  function showTypingIndicator() {
    const bubble = document.createElement('div');
    bubble.className = 'message-bubble bot typing-indicator';
    bubble.innerHTML = `
      <div class="typing-dot"></div>
      <div class="typing-dot"></div>
      <div class="typing-dot"></div>
    `;
    chatMessages.appendChild(bubble);
    return bubble;
  }

  function scrollToBottom() {
    if (chatMessages) {
      chatMessages.scrollTop = chatMessages.scrollHeight;
    }
  }

  function generateBotResponse(message) {
    const query = message.toLowerCase().trim();

    if (query.includes('schedule') || query.includes('cadence') || query.includes('when') || query.includes('publish') || query.includes('post') || query.includes('time')) {
      return `Chronicle releases new content updates <strong>weekly on Thursday mornings at 08:00 UTC</strong>. Subscribers to our Dispatch receive an early curated edition in their inbox on Wednesday evenings.`;
    }
    
    if (query.includes('sponsor') || query.includes('ads') || query.includes('advertise') || query.includes('partner') || query.includes('media')) {
      return `We offer premium sponsorship tiers including newsletter header ads, inline article highlights, and dedicated sponsored editorial posts. Reach out with your business coordinates to <strong>partner@chronicle.editorial</strong> to access our media kit.`;
    }
    
    if (query.includes('code') || query.includes('guides') || query.includes('guide') || query.includes('github') || query.includes('source')) {
      return `All our technical guides, including the volumetric alignment algorithm and direct neural benchmark samples, have open-source repositories available. You can view developer resources at <strong>github.com/chronicle-platform</strong>.`;
    }
    
    if (query.includes('guest') || query.includes('write') || query.includes('submit') || query.includes('author') || query.includes('contribute')) {
      return `We welcome contributions from fellow tech operators! Guest articles must align with our core themes: neural networks, design systems, and future logistics. Send a 300-word draft abstract to <strong>submit@chronicle.editorial</strong>.`;
    }
    
    if (query.includes('hello') || query.includes('hi') || query.includes('hey') || query.includes('welcome')) {
      return `Hello, Operator. How can I assist you with your editorial exploration today? Feel free to ask about our writing schedules or sponsorships.`;
    }

    if (query.includes('thanks') || query.includes('thank you') || query.includes('thank')) {
      return `You are welcome, Operator. Happy writing and reading! Let me know if there's anything else.`;
    }

    // Default Fallback
    return `That query lies outside my active database index. I have routed it to our senior editorial board. In the meantime, subscribing to our dispatch above ensures you stay updated on all platform announcements.`;
  }

  // --- Toast helper ---
  function showToast(message) {
    let toast = document.getElementById('purchase-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'purchase-toast';
      toast.className = 'toast-notification';
      toast.innerHTML = `
        <span class="toast-icon">✓</span>
        <span class="toast-message"></span>
      `;
      document.body.appendChild(toast);
    }
    
    toast.querySelector('.toast-message').textContent = message;
    toast.classList.add('show');
    
    setTimeout(() => {
      toast.classList.remove('show');
    }, 4000);
  }

  init();
});

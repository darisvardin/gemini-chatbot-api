const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');
const toggleBtn = document.getElementById('toggle-btn');
const mainContainer = document.getElementById('main-container');

/**
 * Appends a new message to the chat box.
 * @param {string} sender - The sender of the message, either 'user' or 'bot'.
 * @param {string} text - The content of the message.
 * @returns {HTMLElement} The message element that was appended to the chat box.
 */
function appendMessage(sender, text) {
  const msg = document.createElement('div');
  msg.classList.add('message', sender);

  if (sender === 'bot') {
    // Use marked.js to parse Markdown content for bot messages
    msg.innerHTML = marked.parse(text, { sanitize: true });
  } else {
    msg.textContent = text;
  }

  chatBox.appendChild(msg);
  // Scroll to the bottom of the chat box to see the latest message
  chatBox.scrollTop = chatBox.scrollHeight;
  return msg;
}

async function handleFormSubmit() {
  const userMessage = input.value.trim();
  if (!userMessage) {
    return;
  }

  // Add user's message to the chat and clear the input
  appendMessage('user', userMessage);
  input.value = '';
  input.style.height = 'auto'; // Reset height
  input.focus();

  // Show a temporary "Thinking..." message from the bot
  const thinkingMsg = appendMessage('bot', 'Thinking...');

  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      // The body must match the backend's expected format
      body: JSON.stringify({
        messages: [{ role: 'user', content: userMessage }],
      }),
    });

    if (!response.ok) {
      throw new Error(`Server responded with status ${response.status}`);
    }

    const data = await response.json();

    // Update the "Thinking..." message with the AI's response or a fallback
    thinkingMsg.innerHTML = marked.parse(data.result || 'Sorry, no response received.', { sanitize: true });

  } catch (error) {
    console.error('Error fetching chat response:', error);
    // If any error occurs, update the bot message to inform the user
    thinkingMsg.textContent = 'Failed to get response from server.';
  }
}

form.addEventListener('submit', async function (e) {
  e.preventDefault();
  handleFormSubmit();
});

input.addEventListener('keydown', function (e) {
  if (e.key === 'Enter' && (e.shiftKey || e.ctrlKey)) {
    e.preventDefault();
    const start = this.selectionStart;
    const end = this.selectionEnd;
    this.value = this.value.substring(0, start) + "\n" + this.value.substring(end);
    this.selectionStart = this.selectionEnd = start + 1;
    // Manually trigger input event for auto-resizing
    this.dispatchEvent(new Event('input', { bubbles: true }));
  } else if (e.key === 'Enter') {
    e.preventDefault();
    handleFormSubmit();
  }
});

input.addEventListener('input', function () {
  this.style.height = 'auto';
  this.style.height = (this.scrollHeight) + 'px';
});

toggleBtn.addEventListener('click', function () {
  mainContainer.classList.toggle('info-panel-closed');
  toggleBtn.classList.toggle('open');
});

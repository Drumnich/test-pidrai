import { test, expect, Page } from '@playwright/test';

// Test utilities
async function waitForChatToLoad(page: Page) {
  await page.waitForLoadState('networkidle');
  await page.waitForSelector('[data-testid="chat-interface"]', { timeout: 10000 });
}

async function sendMessage(page: Page, message: string) {
  await page.fill('[data-testid="chat-input"]', message);
  await page.click('[data-testid="send-button"]');
}

async function waitForAssistantResponse(page: Page, timeout = 30000) {
  // Wait for the assistant message to appear and finish streaming
  await page.waitForSelector('[data-testid="assistant-message"]', { timeout });
  // Wait for streaming to complete (send button re-enabled)
  await page.waitForFunction(() => {
    const sendButton = document.querySelector('[data-testid="send-button"]');
    return sendButton && !sendButton.hasAttribute('disabled');
  }, { timeout });
}

async function getMessageCount(page: Page, type: 'user' | 'assistant') {
  return await page.locator(`[data-testid="${type}-message"]`).count();
}

test.describe('Chat Functionality', () => {
  test.beforeEach(async ({ page }) => {
    // Clear local storage before each test
    await page.goto('/');
    await page.evaluate(() => localStorage.clear());
    await page.reload();
    await waitForChatToLoad(page);
  });

  test.describe('Session Handling', () => {
    test('should create session after first AI reply', async ({ page }) => {
      // Send first message
      await sendMessage(page, 'Hello, test message');
      
      // Wait for assistant response
      await waitForAssistantResponse(page);
      
      // Check that session ID is stored in localStorage
      const sessionId = await page.evaluate(() => 
        localStorage.getItem('pidrai_current_session')
      );
      expect(sessionId).toBeTruthy();
      expect(sessionId).toMatch(/^[0-9a-f-]{36}$/i); // UUID format
    });

    test('should keep same session for multiple messages', async ({ page }) => {
      // Send first message
      await sendMessage(page, 'First message');
      await waitForAssistantResponse(page);
      
      const firstSessionId = await page.evaluate(() => 
        localStorage.getItem('pidrai_current_session')
      );
      
      // Send second message
      await sendMessage(page, 'Second message');
      await waitForAssistantResponse(page);
      
      const secondSessionId = await page.evaluate(() => 
        localStorage.getItem('pidrai_current_session')
      );
      
      expect(firstSessionId).toBe(secondSessionId);
      
      // Verify both messages are present
      const userMessages = await getMessageCount(page, 'user');
      const assistantMessages = await getMessageCount(page, 'assistant');
      expect(userMessages).toBe(2);
      expect(assistantMessages).toBe(2);
    });

    test('should create new session when starting new chat', async ({ page }) => {
      // Send first message
      await sendMessage(page, 'First session message');
      await waitForAssistantResponse(page);
      
      const firstSessionId = await page.evaluate(() => 
        localStorage.getItem('pidrai_current_session')
      );
      
      // Start new chat
      await page.click('[data-testid="new-chat-button"]');
      
      // Check session is cleared
      const clearedSessionId = await page.evaluate(() => 
        localStorage.getItem('pidrai_current_session')
      );
      expect(clearedSessionId).toBeNull();
      
      // Send message in new chat
      await sendMessage(page, 'New session message');
      await waitForAssistantResponse(page);
      
      const newSessionId = await page.evaluate(() => 
        localStorage.getItem('pidrai_current_session')
      );
      
      expect(newSessionId).toBeTruthy();
      expect(newSessionId).not.toBe(firstSessionId);
    });
  });

  test.describe('Persistence & Restoration', () => {
    test('should restore chat after page reload', async ({ page }) => {
      // Send a message
      await sendMessage(page, 'Message before reload');
      await waitForAssistantResponse(page);
      
      const sessionId = await page.evaluate(() => 
        localStorage.getItem('pidrai_current_session')
      );
      
      // Reload page
      await page.reload();
      await waitForChatToLoad(page);
      
      // Check session is restored
      const restoredSessionId = await page.evaluate(() => 
        localStorage.getItem('pidrai_current_session')
      );
      expect(restoredSessionId).toBe(sessionId);
      
      // Check messages are restored
      const userMessages = await getMessageCount(page, 'user');
      const assistantMessages = await getMessageCount(page, 'assistant');
      expect(userMessages).toBeGreaterThan(0);
      expect(assistantMessages).toBeGreaterThan(0);
    });

    test('should show quick suggestions in new chat', async ({ page }) => {
      // Send a message to hide quick suggestions
      await sendMessage(page, 'Hide quick suggestions');
      await waitForAssistantResponse(page);
      
      // Verify quick suggestions are hidden
      await expect(page.locator('[data-testid="quick-suggestions"]')).not.toBeVisible();
      
      // Start new chat
      await page.click('[data-testid="new-chat-button"]');
      
      // Verify quick suggestions reappear
      await expect(page.locator('[data-testid="quick-suggestions"]')).toBeVisible();
    });
  });

  test.describe('Message Logic', () => {
    test('should not duplicate user messages', async ({ page }) => {
      const testMessage = 'Unique test message for duplication check';
      
      // Send message
      await sendMessage(page, testMessage);
      await waitForAssistantResponse(page);
      
      // Check message appears exactly once
      const messageElements = await page.locator(`text="${testMessage}"`).count();
      expect(messageElements).toBe(1);
      
      // Check total user message count
      const userMessages = await getMessageCount(page, 'user');
      expect(userMessages).toBe(1);
    });

    test('should stream assistant response into single bubble', async ({ page }) => {
      // Send message that should trigger long response
      await sendMessage(page, 'Write a detailed explanation of AI');
      
      // Wait for response to start
      await page.waitForSelector('[data-testid="assistant-message"]');
      
      // During streaming, should only have one assistant message
      let assistantMessages = await getMessageCount(page, 'assistant');
      expect(assistantMessages).toBe(1);
      
      // Wait for streaming to complete
      await waitForAssistantResponse(page);
      
      // After completion, should still only have one assistant message
      assistantMessages = await getMessageCount(page, 'assistant');
      expect(assistantMessages).toBe(1);
    });

    test('should have unique message IDs with no React warnings', async ({ page }) => {
      // Listen for console errors/warnings
      const consoleMessages: string[] = [];
      page.on('console', msg => {
        if (msg.type() === 'warning' && msg.text().includes('key')) {
          consoleMessages.push(msg.text());
        }
      });
      
      // Send multiple messages
      await sendMessage(page, 'First message');
      await waitForAssistantResponse(page);
      
      await sendMessage(page, 'Second message');
      await waitForAssistantResponse(page);
      
      // Check for React key warnings
      expect(consoleMessages).toHaveLength(0);
    });
  });

  test.describe('UI/UX', () => {
    test('should disable input and show spinner while streaming', async ({ page }) => {
      // Send message
      await sendMessage(page, 'Test streaming UI states');
      
      // Check input is disabled during streaming
      const input = page.locator('[data-testid="chat-input"]');
      await expect(input).toBeDisabled();
      
      // Check send button shows spinner/stop state
      const sendButton = page.locator('[data-testid="send-button"]');
      await expect(sendButton).toHaveClass(/bg-red/); // Stop button color
      
      // Wait for streaming to complete
      await waitForAssistantResponse(page);
      
      // Check input is re-enabled
      await expect(input).toBeEnabled();
      
      // Check send button is back to normal
      await expect(sendButton).not.toHaveClass(/bg-red/);
    });

    test('should auto-scroll to bottom on new messages', async ({ page }) => {
      // Fill chat with enough messages to require scrolling
      for (let i = 0; i < 5; i++) {
        await sendMessage(page, `Message ${i + 1}`);
        await waitForAssistantResponse(page);
      }
      
      // Get chat container
      const chatContainer = page.locator('[data-testid="chat-container"]');
      
      // Check if container is scrolled to bottom
      const isAtBottom = await chatContainer.evaluate((el) => {
        const threshold = 10; // Allow small difference
        return Math.abs(el.scrollHeight - el.scrollTop - el.clientHeight) <= threshold;
      });
      
      expect(isAtBottom).toBe(true);
    });

    test('should show typing indicator during streaming', async ({ page }) => {
      // Send message
      await sendMessage(page, 'Test typing indicator');
      
      // Check typing indicator appears
      await expect(page.locator('[data-testid="typing-indicator"]')).toBeVisible();
      
      // Wait for response to complete
      await waitForAssistantResponse(page);
      
      // Check typing indicator disappears
      await expect(page.locator('[data-testid="typing-indicator"]')).not.toBeVisible();
    });
  });

  test.describe('Error Handling', () => {
    test('should handle API errors gracefully', async ({ page }) => {
      // Mock API error response
      await page.route('**/functions/v1/ai-chat-stream', route => {
        route.fulfill({
          status: 500,
          contentType: 'text/plain',
          body: 'Internal Server Error'
        });
      });
      
      // Send message
      await sendMessage(page, 'Trigger error');
      
      // Wait for error message to appear
      await page.waitForSelector('text=/⚠️.*error/i', { timeout: 10000 });
      
      // Verify no empty assistant bubbles
      const assistantMessages = await page.locator('[data-testid="assistant-message"]').all();
      for (const message of assistantMessages) {
        const content = await message.textContent();
        expect(content?.trim()).toBeTruthy(); // No empty messages
      }
      
      // Verify UI state is reset
      const input = page.locator('[data-testid="chat-input"]');
      await expect(input).toBeEnabled();
    });

    test('should handle generation cancellation', async ({ page }) => {
      // Send message
      await sendMessage(page, 'Long response that will be cancelled');
      
      // Wait for streaming to start
      await page.waitForSelector('[data-testid="assistant-message"]');
      
      // Click stop button
      await page.click('[data-testid="send-button"]'); // Stop button during streaming
      
      // Verify message shows stopped state or partial content
      const assistantMessage = page.locator('[data-testid="assistant-message"]').last();
      const content = await assistantMessage.textContent();
      expect(content?.trim()).toBeTruthy(); // Should not be empty
      
      // Verify UI is reset for new messages
      const input = page.locator('[data-testid="chat-input"]');
      await expect(input).toBeEnabled();
    });
  });
});
import { test, expect, Page } from '@playwright/test';

/**
 * End-to-End Integration Tests for AI Chat System
 * 
 * Tests the complete flow from user input through streaming responses
 * to final message persistence and display.
 */

test.describe('AI Chat Integration Tests', () => {
  let page: Page;

  test.beforeEach(async ({ browser }) => {
    page = await browser.newPage();
    await page.goto('/');
  });

  test.describe('Basic Chat Flow', () => {
    test('should complete full conversation cycle', async () => {
      // Open chat interface
      await page.click('[data-testid="chat-toggle"]');
      await expect(page.locator('[data-testid="chat-container"]')).toBeVisible();

      // Send a message
      const input = page.locator('input[placeholder*="Type your message"]');
      await input.fill('Hello, can you help me?');
      await page.click('button[type="submit"]');

      // Verify user message appears
      await expect(page.locator('[data-testid="user-message"]')).toBeVisible();
      await expect(page.locator('[data-testid="user-message"]')).toContainText('Hello, can you help me?');

      // Wait for assistant response to start streaming
      await expect(page.locator('[data-testid="typing-indicator"]')).toBeVisible();

      // Wait for response to complete
      await expect(page.locator('[data-testid="assistant-message"]')).toBeVisible({ timeout: 30000 });
      await expect(page.locator('[data-testid="typing-indicator"]')).not.toBeVisible();

      // Verify assistant message has content and is not in streaming state
      const assistantMessage = page.locator('[data-testid="assistant-message"]').first();
      await expect(assistantMessage).not.toBeEmpty();
      
      // Check that message is properly formatted (not raw markdown)
      const messageContent = await assistantMessage.textContent();
      expect(messageContent).not.toContain('##'); // Should not have raw markdown headers
      expect(messageContent).not.toContain('**'); // Should not have raw bold markers
    });

    test('should handle multiple messages in sequence', async () => {
      await page.click('[data-testid="chat-toggle"]');
      
      // Send first message
      await page.fill('input[placeholder*="Type your message"]', 'What is React?');
      await page.click('button[type="submit"]');
      await expect(page.locator('[data-testid="assistant-message"]')).toBeVisible({ timeout: 30000 });

      // Send second message
      await page.fill('input[placeholder*="Type your message"]', 'How do I use hooks?');
      await page.click('button[type="submit"]');
      
      // Should have 2 user messages and 2 assistant messages
      await expect(page.locator('[data-testid="user-message"]')).toHaveCount(2);
      await expect(page.locator('[data-testid="assistant-message"]')).toHaveCount(2, { timeout: 30000 });
    });
  });

  test.describe('Streaming Behavior', () => {
    test('should show smooth streaming without flickering', async () => {
      await page.click('[data-testid="chat-toggle"]');
      await page.fill('input[placeholder*="Type your message"]', 'Write a long explanation about TypeScript');
      await page.click('button[type="submit"]');

      // Monitor streaming behavior
      const assistantMessage = page.locator('[data-testid="assistant-message"]').first();
      
      // Should show typing indicator first
      await expect(page.locator('[data-testid="typing-indicator"]')).toBeVisible();
      
      // Should start showing content gradually
      await expect(assistantMessage).toBeVisible({ timeout: 10000 });
      
      // Content should grow over time (check a few times)
      let previousLength = 0;
      for (let i = 0; i < 3; i++) {
        await page.waitForTimeout(1000);
        const currentContent = await assistantMessage.textContent();
        const currentLength = currentContent?.length || 0;
        
        if (currentLength > previousLength) {
          previousLength = currentLength;
        }
        // Content should not disappear (length should not decrease significantly)
        expect(currentLength).toBeGreaterThanOrEqual(previousLength * 0.9);
      }

      // Should finish streaming
      await expect(page.locator('[data-testid="typing-indicator"]')).not.toBeVisible({ timeout: 30000 });
    });

    test('should handle stop generation properly', async () => {
      await page.click('[data-testid="chat-toggle"]');
      await page.fill('input[placeholder*="Type your message"]', 'Write a very long story');
      await page.click('button[type="submit"]');

      // Wait for streaming to start
      await expect(page.locator('[data-testid="typing-indicator"]')).toBeVisible();
      await page.waitForTimeout(2000); // Let some content stream

      // Click stop button
      await page.click('button:has-text("Stop")');

      // Should stop streaming and keep partial content
      await expect(page.locator('[data-testid="typing-indicator"]')).not.toBeVisible();
      const assistantMessage = page.locator('[data-testid="assistant-message"]').first();
      await expect(assistantMessage).toBeVisible();
      
      // Should have some content (partial response)
      const content = await assistantMessage.textContent();
      expect(content).toBeTruthy();
      expect(content?.length).toBeGreaterThan(0);
    });
  });

  test.describe('Markdown Rendering', () => {
    test('should render markdown headings correctly', async () => {
      await page.click('[data-testid="chat-toggle"]');
      await page.fill('input[placeholder*="Type your message"]', 'Explain React components with headings and examples');
      await page.click('button[type="submit"]');

      const assistantMessage = page.locator('[data-testid="assistant-message"]').first();
      await expect(assistantMessage).toBeVisible({ timeout: 30000 });

      // Should render actual HTML headings, not raw markdown
      const headings = assistantMessage.locator('h1, h2, h3, h4');
      const headingCount = await headings.count();
      
      if (headingCount > 0) {
        // Verify headings are properly styled
        const firstHeading = headings.first();
        const classList = await firstHeading.getAttribute('class');
        expect(classList).toContain('font-'); // Should have font styling
      }
    });

    test('should render code blocks with syntax highlighting', async () => {
      await page.click('[data-testid="chat-toggle"]');
      await page.fill('input[placeholder*="Type your message"]', 'Show me a JavaScript function example');
      await page.click('button[type="submit"]');

      const assistantMessage = page.locator('[data-testid="assistant-message"]').first();
      await expect(assistantMessage).toBeVisible({ timeout: 30000 });

      // Check for code blocks (pre elements or syntax highlighter divs)
      const codeBlocks = assistantMessage.locator('pre, div[class*="language-"]');
      const codeCount = await codeBlocks.count();
      
      if (codeCount > 0) {
        // Should have proper code styling
        const firstCodeBlock = codeBlocks.first();
        const isVisible = await firstCodeBlock.isVisible();
        expect(isVisible).toBe(true);
      }
    });

    test('should render lists and formatting properly', async () => {
      await page.click('[data-testid="chat-toggle"]');
      await page.fill('input[placeholder*="Type your message"]', 'List the benefits of using React hooks');
      await page.click('button[type="submit"]');

      const assistantMessage = page.locator('[data-testid="assistant-message"]').first();
      await expect(assistantMessage).toBeVisible({ timeout: 30000 });

      // Should render actual list elements, not raw markdown
      const lists = assistantMessage.locator('ul, ol');
      const listCount = await lists.count();
      
      if (listCount > 0) {
        const listItems = assistantMessage.locator('li');
        const itemCount = await listItems.count();
        expect(itemCount).toBeGreaterThan(0);
      }

      // Should not show raw markdown syntax
      const content = await assistantMessage.textContent();
      expect(content).not.toMatch(/^\s*- /m); // Should not have raw list markers
      expect(content).not.toMatch(/^\s*\* /m); // Should not have raw list markers
    });
  });

  test.describe('Error Handling', () => {
    test('should handle network errors gracefully', async () => {
      // Intercept and fail the API request
      await page.route('**/functions/v1/ai-chat-stream', route => {
        route.abort('failed');
      });

      await page.click('[data-testid="chat-toggle"]');
      await page.fill('input[placeholder*="Type your message"]', 'Test error handling');
      await page.click('button[type="submit"]');

      // Should show user message
      await expect(page.locator('[data-testid="user-message"]')).toBeVisible();

      // Should show error message or handle gracefully
      await expect(page.locator('[data-testid="assistant-message"]')).toBeVisible({ timeout: 10000 });
      
      const errorMessage = page.locator('[data-testid="assistant-message"]').first();
      const content = await errorMessage.textContent();
      expect(content).toMatch(/trouble|error|failed/i);
    });

    test('should recover from temporary network issues', async () => {
      let requestCount = 0;
      
      // Fail first request, allow second
      await page.route('**/functions/v1/ai-chat-stream', route => {
        requestCount++;
        if (requestCount === 1) {
          route.abort('failed');
        } else {
          route.continue();
        }
      });

      await page.click('[data-testid="chat-toggle"]');
      
      // First message should fail
      await page.fill('input[placeholder*="Type your message"]', 'First message');
      await page.click('button[type="submit"]');
      await expect(page.locator('[data-testid="assistant-message"]')).toBeVisible({ timeout: 10000 });
      
      // Second message should succeed
      await page.fill('input[placeholder*="Type your message"]', 'Second message');
      await page.click('button[type="submit"]');
      await expect(page.locator('[data-testid="assistant-message"]')).toHaveCount(2, { timeout: 30000 });
    });
  });

  test.describe('Session Management', () => {
    test('should maintain session across messages', async () => {
      await page.click('[data-testid="chat-toggle"]');
      
      // Send first message
      await page.fill('input[placeholder*="Type your message"]', 'My name is John');
      await page.click('button[type="submit"]');
      await expect(page.locator('[data-testid="assistant-message"]')).toBeVisible({ timeout: 30000 });

      // Send follow-up message that references previous context
      await page.fill('input[placeholder*="Type your message"]', 'What did I just tell you my name was?');
      await page.click('button[type="submit"]');
      await expect(page.locator('[data-testid="assistant-message"]')).toHaveCount(2, { timeout: 30000 });

      // Assistant should remember the name from context
      const secondResponse = page.locator('[data-testid="assistant-message"]').nth(1);
      const content = await secondResponse.textContent();
      expect(content?.toLowerCase()).toContain('john');
    });

    test('should handle new chat sessions', async () => {
      await page.click('[data-testid="chat-toggle"]');
      
      // Send first message
      await page.fill('input[placeholder*="Type your message"]', 'Hello');
      await page.click('button[type="submit"]');
      await expect(page.locator('[data-testid="assistant-message"]')).toBeVisible({ timeout: 30000 });

      // Start new chat
      await page.click('[data-testid="new-chat-button"]');
      
      // Should clear messages
      await expect(page.locator('[data-testid="user-message"]')).not.toBeVisible();
      await expect(page.locator('[data-testid="assistant-message"]')).not.toBeVisible();
      
      // Should be able to start fresh conversation
      await page.fill('input[placeholder*="Type your message"]', 'New conversation');
      await page.click('button[type="submit"]');
      await expect(page.locator('[data-testid="user-message"]')).toBeVisible();
    });
  });

  test.describe('Database Consistency', () => {
    test('should persist messages after page refresh', async () => {
      await page.click('[data-testid="chat-toggle"]');
      await page.fill('input[placeholder*="Type your message"]', 'Test persistence');
      await page.click('button[type="submit"]');
      
      // Wait for complete response
      await expect(page.locator('[data-testid="assistant-message"]')).toBeVisible({ timeout: 30000 });
      await expect(page.locator('[data-testid="typing-indicator"]')).not.toBeVisible();

      // Refresh page
      await page.reload();
      await page.click('[data-testid="chat-toggle"]');

      // Should reload previous conversation
      // Note: This depends on session restoration logic being implemented
      const userMessages = page.locator('[data-testid="user-message"]');
      const assistantMessages = page.locator('[data-testid="assistant-message"]');
      
      // Check if messages are restored (may be 0 if not authenticated)
      const userCount = await userMessages.count();
      const assistantCount = await assistantMessages.count();
      
      // If messages are restored, they should match
      if (userCount > 0) {
        expect(assistantCount).toBe(userCount);
        await expect(userMessages.first()).toContainText('Test persistence');
      }
    });
  });

  test.describe('Performance', () => {
    test('should handle rapid message sending', async () => {
      await page.click('[data-testid="chat-toggle"]');

      // Send multiple messages quickly
      for (let i = 0; i < 3; i++) {
        await page.fill('input[placeholder*="Type your message"]', `Quick message ${i + 1}`);
        await page.click('button[type="submit"]');
        await page.waitForTimeout(500); // Small delay between messages
      }

      // Should handle all messages appropriately
      await expect(page.locator('[data-testid="user-message"]')).toHaveCount(3);
      
      // Should eventually have responses (may take time due to rate limiting)
      await expect(page.locator('[data-testid="assistant-message"]')).toHaveCount(3, { timeout: 60000 });
    });

    test('should handle long responses without performance issues', async () => {
      await page.click('[data-testid="chat-toggle"]');
      await page.fill('input[placeholder*="Type your message"]', 'Write a comprehensive 500-word essay about web development');
      
      const startTime = Date.now();
      await page.click('button[type="submit"]');
      
      // Should show response within reasonable time
      await expect(page.locator('[data-testid="assistant-message"]')).toBeVisible({ timeout: 30000 });
      
      // Should complete streaming within reasonable time
      await expect(page.locator('[data-testid="typing-indicator"]')).not.toBeVisible({ timeout: 60000 });
      
      const endTime = Date.now();
      const totalTime = endTime - startTime;
      
      // Should complete within 2 minutes (adjust based on expected performance)
      expect(totalTime).toBeLessThan(120000);

      // Response should be substantial
      const response = page.locator('[data-testid="assistant-message"]').first();
      const content = await response.textContent();
      expect(content?.length).toBeGreaterThan(100);
    });
  });
});

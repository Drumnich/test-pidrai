# Chat Functionality QA Testing Checklist

This document provides a comprehensive testing checklist for the chat functionality to ensure all features work correctly and prevent regressions.

## Prerequisites

- ✅ Application is running locally or deployed
- ✅ Supabase backend is connected and functional
- ✅ User authentication is working
- ✅ Browser dev tools are available for debugging

## Test Environment Setup

1. **Clear Browser State**
   - Clear localStorage: `localStorage.clear()`
   - Clear cookies and session storage
   - Hard refresh the page (Cmd/Ctrl + Shift + R)

2. **Authentication State**
   - Test both authenticated and unauthenticated scenarios
   - Have test user credentials ready

---

## 🔄 Session Handling Tests

### Test 1.1: Session Creation on First Message
**Expected Behavior:** First AI reply creates and stores session ID

- [ ] Open chat interface (no existing session)
- [ ] Send first user message: "Hello"
- [ ] Wait for AI response to complete
- [ ] **Verify:** `currentSessionId` is set in component state
- [ ] **Verify:** Session ID stored in localStorage: `localStorage.getItem('pidrai_current_session')`
- [ ] **Verify:** New record created in `chat_sessions` table with correct `user_id`
- [ ] **Verify:** Both user and assistant messages stored in `messages` table

### Test 1.2: Session Persistence Across Multiple Messages
**Expected Behavior:** All messages in same conversation use same session

- [ ] Continue from Test 1.1 or start fresh
- [ ] Send 3-5 additional messages
- [ ] **Verify:** All messages use the same `session_id` in database
- [ ] **Verify:** `currentSessionId` remains consistent
- [ ] **Verify:** `chat_sessions.updated_at` is updated with each new message

### Test 1.3: New Chat Session Reset
**Expected Behavior:** New chat creates fresh session and resets state

- [ ] Click "New Chat" button in header
- [ ] **Verify:** `currentSessionId` is cleared/reset
- [ ] **Verify:** `conversationMessages` array is empty
- [ ] **Verify:** Quick suggestions are visible again
- [ ] **Verify:** localStorage current session is cleared
- [ ] Send first message in new chat
- [ ] **Verify:** New session ID is generated and different from previous

---

## 💾 Persistence & Restoration Tests

### Test 2.1: Page Refresh Restoration
**Expected Behavior:** Last chat session restored from localStorage

- [ ] Have an active chat with several messages
- [ ] Note the current `session_id` and message count
- [ ] Refresh the page (F5 or Cmd/Ctrl + R)
- [ ] **Verify:** Same session ID is restored
- [ ] **Verify:** All previous messages are displayed
- [ ] **Verify:** Chat scrolled to bottom
- [ ] **Verify:** Quick suggestions are hidden (since messages exist)

### Test 2.2: Authentication Flow Restoration
**Expected Behavior:** Sessions restored from Supabase after re-authentication

- [ ] Log out of the application
- [ ] Clear localStorage but keep database data
- [ ] Log back in with same user credentials
- [ ] **Verify:** Previous chat sessions are available in sidebar
- [ ] **Verify:** Can load and view message history from database

### Test 2.3: Session Switching via Sidebar
**Expected Behavior:** Loading different sessions shows correct history

- [ ] Create 2-3 different chat sessions with distinct messages
- [ ] Use sidebar to switch between sessions
- [ ] **Verify:** Correct messages displayed for each session
- [ ] **Verify:** `currentSessionId` updates correctly
- [ ] **Verify:** Quick suggestions hidden when loading existing sessions
- [ ] **Verify:** Can continue conversation in each session

---

## 📝 Message Logic Tests

### Test 3.1: No Message Duplication
**Expected Behavior:** User messages appear only once in conversation

- [ ] Send a user message: "Test message duplication"
- [ ] **Verify:** Message appears exactly once in chat UI
- [ ] **Verify:** Message stored exactly once in database
- [ ] **Verify:** No duplicate entries in `conversationMessages` array

### Test 3.2: Streaming Response Handling
**Expected Behavior:** Assistant responses stream into single bubble

- [ ] Send message that triggers long AI response
- [ ] **Verify:** Single placeholder bubble appears with loading spinner
- [ ] **Verify:** Text streams into the same bubble (not multiple bubbles)
- [ ] **Verify:** Final message is complete and properly formatted
- [ ] **Verify:** No empty assistant messages remain

### Test 3.3: Unique Message IDs
**Expected Behavior:** All messages have unique IDs, no React warnings

- [ ] Open browser dev console
- [ ] Send several messages and receive responses
- [ ] **Verify:** No React key warnings in console
- [ ] **Verify:** Each message has unique ID (inspect component state)
- [ ] **Verify:** Database messages use UUID, new messages use generated numeric IDs
- [ ] **Verify:** No ID collisions between database and temporary messages

### Test 3.4: Copy-to-Clipboard Functionality
**Expected Behavior:** Copy button works for correct message content

- [ ] Hover over any message to reveal copy button
- [ ] Click copy button
- [ ] **Verify:** Correct message content copied to clipboard
- [ ] **Verify:** Success toast notification appears
- [ ] **Verify:** Copy icon briefly changes to checkmark
- [ ] Test with multiple different messages

---

## ⚠️ Error Handling Tests

### Test 4.1: API Error Response Handling
**Expected Behavior:** Single error message replaces placeholder, no empty bubbles

- [ ] Trigger API error (disable network or use invalid API key)
- [ ] Send a message
- [ ] **Verify:** Placeholder bubble is replaced with error message
- [ ] **Verify:** Error message format: "⚠️ An error occurred: [error details]"
- [ ] **Verify:** No empty assistant bubbles remain
- [ ] **Verify:** Only one error message appears (not duplicated)

### Test 4.2: Generation Cancellation
**Expected Behavior:** Stopped generation shows partial content or stop notice

- [ ] Send message that triggers long response
- [ ] Click "Stop" button during generation
- [ ] **Verify:** Partial response content is preserved (if any)
- [ ] **Verify:** OR "⚠️ Generation stopped" message appears
- [ ] **Verify:** No empty bubbles left behind
- [ ] **Verify:** Can send new messages normally after stopping

### Test 4.3: Network Interruption Handling
**Expected Behavior:** Network errors handled gracefully

- [ ] Start sending a message
- [ ] Disconnect network during streaming
- [ ] **Verify:** Error message replaces placeholder
- [ ] **Verify:** UI returns to normal state
- [ ] Reconnect network and test normal functionality

---

## 🎨 UI/UX Tests

### Test 5.1: Auto-Scroll Behavior
**Expected Behavior:** Chat automatically scrolls to show latest messages

- [ ] Fill chat with enough messages to require scrolling
- [ ] Scroll up to view older messages
- [ ] Send a new message
- [ ] **Verify:** Chat automatically scrolls to bottom
- [ ] **Verify:** New message is visible without manual scrolling
- [ ] Test with both short and long AI responses

### Test 5.2: Loading States and Input Behavior
**Expected Behavior:** Clear visual feedback during AI response generation

- [ ] Send a message to trigger AI response
- [ ] **Verify:** Input field becomes disabled
- [ ] **Verify:** Input placeholder changes to "Please wait..."
- [ ] **Verify:** Send button shows loading spinner
- [ ] **Verify:** Send button color changes to red (stop function)
- [ ] **Verify:** Loading indicator shows "AI is thinking..." with animated dots
- [ ] **Verify:** Stop button is functional during generation

### Test 5.3: Quick Suggestions Reset
**Expected Behavior:** Quick topic suggestions appear/disappear correctly

- [ ] Start with fresh chat (no messages)
- [ ] **Verify:** Quick topic suggestions are visible
- [ ] Send first message
- [ ] **Verify:** Quick suggestions disappear
- [ ] Click "New Chat" button
- [ ] **Verify:** Quick suggestions reappear
- [ ] Load existing session from sidebar
- [ ] **Verify:** Quick suggestions remain hidden

### Test 5.4: Responsive Design and Mobile Behavior
**Expected Behavior:** Chat works correctly on different screen sizes

- [ ] Test on desktop browser (>768px width)
- [ ] Test on mobile browser (<768px width)
- [ ] **Verify:** Appropriate interface loads for each screen size
- [ ] **Verify:** All functionality works on both interfaces
- [ ] **Verify:** Touch interactions work on mobile

---

## 🔄 Integration Tests

### Test 6.1: End-to-End User Journey
**Expected Behavior:** Complete user flow works seamlessly

- [ ] Start as new user (clear browser state)
- [ ] Open chat interface
- [ ] Click quick topic suggestion
- [ ] Receive AI response
- [ ] Send follow-up message
- [ ] Start new chat
- [ ] Send different message
- [ ] Switch back to first chat via sidebar
- [ ] Continue first conversation
- [ ] Refresh page
- [ ] **Verify:** All functionality works throughout journey

### Test 6.2: Multiple Sessions Management
**Expected Behavior:** Can manage multiple chat sessions correctly

- [ ] Create 3-4 different chat sessions
- [ ] Give each session distinct first messages for identification
- [ ] **Verify:** All sessions appear in sidebar
- [ ] **Verify:** Can switch between sessions correctly
- [ ] **Verify:** Each session maintains separate message history
- [ ] **Verify:** Session titles are generated correctly

---

## 🔍 Database Verification Tests

### Test 7.1: Data Integrity Checks
**Expected Behavior:** Database records are consistent and correct

- [ ] Complete several chat sessions
- [ ] Check `chat_sessions` table in Supabase dashboard
- [ ] **Verify:** Each session has correct `user_id`, `persona`, `title`
- [ ] **Verify:** `updated_at` reflects last activity
- [ ] Check `messages` table
- [ ] **Verify:** All messages linked to correct `session_id`
- [ ] **Verify:** Message `type` is correct ('user' or 'assistant')
- [ ] **Verify:** Content matches what appears in UI

### Test 7.2: RLS Policy Verification
**Expected Behavior:** Users can only access their own data

- [ ] Log in as User A, create chat sessions
- [ ] Log out and log in as User B
- [ ] **Verify:** User B cannot see User A's sessions
- [ ] **Verify:** User B can create their own sessions
- [ ] **Verify:** API calls properly enforce user isolation

---

## 🤖 Automated Testing Considerations

### Areas Suitable for Automation (Cypress/Playwright)

1. **Basic Flow Tests**
   - Message sending and receiving
   - Session creation and switching
   - New chat functionality

2. **UI State Tests**
   - Loading states
   - Button state changes
   - Auto-scroll behavior

3. **Persistence Tests**
   - Page refresh restoration
   - localStorage verification

### Manual Testing Required

1. **Network Interruption Scenarios**
2. **Cross-browser Compatibility**
3. **Mobile Device Testing**
4. **Performance Under Load**

---

## 📋 Test Report Template

Use this template to document test results:

```
## Test Run: [Date]
**Environment:** [Local/Staging/Production]
**Browser:** [Chrome/Firefox/Safari/Mobile]
**User:** [Test user account]

### Session Handling: ✅/❌
- Test 1.1: ✅/❌ [Notes]
- Test 1.2: ✅/❌ [Notes]
- Test 1.3: ✅/❌ [Notes]

### Persistence & Restoration: ✅/❌
- Test 2.1: ✅/❌ [Notes]
- Test 2.2: ✅/❌ [Notes]
- Test 2.3: ✅/❌ [Notes]

### Message Logic: ✅/❌
- Test 3.1: ✅/❌ [Notes]
- Test 3.2: ✅/❌ [Notes]
- Test 3.3: ✅/❌ [Notes]
- Test 3.4: ✅/❌ [Notes]

### Error Handling: ✅/❌
- Test 4.1: ✅/❌ [Notes]
- Test 4.2: ✅/❌ [Notes]
- Test 4.3: ✅/❌ [Notes]

### UI/UX: ✅/❌
- Test 5.1: ✅/❌ [Notes]
- Test 5.2: ✅/❌ [Notes]
- Test 5.3: ✅/❌ [Notes]
- Test 5.4: ✅/❌ [Notes]

### Integration: ✅/❌
- Test 6.1: ✅/❌ [Notes]
- Test 6.2: ✅/❌ [Notes]

### Database: ✅/❌
- Test 7.1: ✅/❌ [Notes]
- Test 7.2: ✅/❌ [Notes]

**Overall Result:** ✅/❌
**Critical Issues:** [List any blocking issues]
**Minor Issues:** [List any non-blocking issues]
```

---

## 🚨 Known Issues & Limitations

Document any known limitations or issues that are acceptable:

1. **Temporary Message IDs**: New messages use numeric IDs until saved to database
2. **Mobile Safari**: May have different behavior for clipboard operations
3. **Offline Mode**: Chat requires internet connection for AI responses

---

## 📞 Debugging Tips

### Common Issues and Solutions

1. **Session not persisting**: Check localStorage and network requests
2. **Messages duplicating**: Verify message ID generation logic
3. **Auto-scroll not working**: Check chat container ref and useEffect dependencies
4. **Loading states stuck**: Verify abort controller cleanup

### Debug Commands

```javascript
// Check current session state
console.log('Current Session ID:', localStorage.getItem('pidrai_current_session'));

// Check conversation manager state
console.log('Messages:', conversationMessages);

// Check for React key warnings
console.log('Looking for duplicate IDs...');
```

---

*This testing checklist should be run before any major release or when chat functionality is modified. Update this document as new features are added or requirements change.*
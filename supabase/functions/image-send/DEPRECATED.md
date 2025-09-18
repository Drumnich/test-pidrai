# DEPRECATED: image-send Function

This function has been **deprecated** as of the provider abstraction refactor.

## Migration
All image generation functionality has been unified into the `ai-chat-stream` function.

### Before
```javascript
const response = await supabase.functions.invoke('image-send', {
  body: { prompt, requestId }
});
```

### After  
```javascript
const response = await supabase.functions.invoke('ai-chat-stream', {
  body: { 
    message: prompt, 
    modelId: 'dall-e-3',
    requestId 
  }
});
```

## Benefits of Migration
- ✅ Unified provider handling
- ✅ Better error handling and logging
- ✅ Consistent authentication flow
- ✅ Easier maintenance and future provider additions
- ✅ Reduced code duplication

## Timeline
This function will be removed in a future release. Please migrate to using `ai-chat-stream` with `modelId: 'dall-e-3'`.
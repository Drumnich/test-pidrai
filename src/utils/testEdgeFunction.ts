import { supabase } from '@/integrations/supabase/client';

export async function testEdgeFunction() {
  console.log('🧪 Testing edge function connectivity...');
  
  try {
    // Test authentication first
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    console.log('🔐 Auth test:', {
      hasUser: !!user,
      userId: user?.id,
      authError: authError?.message
    });

    if (!user) {
      throw new Error('No authenticated user - please log in first');
    }

    // Test the simple test function
    console.log('📡 Calling test-function...');
    const { data, error } = await supabase.functions.invoke('test-function', {
      body: { 
        test: true, 
        timestamp: new Date().toISOString(),
        userId: user.id 
      },
    });

    console.log('📨 Test function response:', {
      hasData: !!data,
      data,
      error: error ? {
        message: error.message,
        details: error.details,
        hint: error.hint,
        code: error.code
      } : null
    });

    if (error) {
      throw new Error(`Test function failed: ${error.message}`);
    }

    return {
      success: true,
      message: 'Edge function connectivity test passed!',
      data
    };
  } catch (err) {
    console.error('💥 Edge function test failed:', err);
    return {
      success: false,
      error: err instanceof Error ? err.message : String(err)
    };
  }
}
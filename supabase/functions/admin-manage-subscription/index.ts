import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const ADMIN_EMAILS = [
  'admin@pidrai.com',
  // Add more admin emails as needed
];

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log('[ADMIN-MANAGE-SUBSCRIPTION] Function started');

    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // Get the authorization header
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      throw new Error('No authorization header');
    }

    // Verify the user's JWT token
    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error: authError } = await supabaseClient.auth.getUser(token);
    
    if (authError || !user) {
      console.error('[ADMIN-MANAGE-SUBSCRIPTION] Authentication failed:', authError);
      throw new Error('Authentication failed');
    }

    // Check if user is admin
    if (!ADMIN_EMAILS.includes(user.email || '')) {
      console.error('[ADMIN-MANAGE-SUBSCRIPTION] User not admin:', user.email);
      throw new Error('Access denied - admin privileges required');
    }

    console.log('[ADMIN-MANAGE-SUBSCRIPTION] Admin authenticated:', user.email);

    const { action, email, updates } = await req.json();

    switch (action) {
      case 'getStats':
        const { data: statsData, error: statsError } = await supabaseClient
          .from('subscribers')
          .select('subscription_tier, manual_override, subscribed');
        
        if (statsError) throw statsError;

        const stats = {
          totalSubscribers: statsData.length,
          manualOverrides: statsData.filter(s => s.manual_override).length,
          paidSubscriptions: statsData.filter(s => s.subscribed && !s.manual_override).length
        };

        return new Response(JSON.stringify(stats), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });

      case 'searchUser':
        if (!email) throw new Error('Email is required for search');

        const { data: searchData, error: searchError } = await supabaseClient
          .from('subscribers')
          .select('*')
          .ilike('email', `%${email}%`)
          .limit(10);
        
        if (searchError) throw searchError;

        return new Response(JSON.stringify(searchData), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });

      case 'updateSubscription':
        if (!email || !updates) throw new Error('Email and updates are required');

        // First, try to find existing subscriber
        const { data: existingData, error: findError } = await supabaseClient
          .from('subscribers')
          .select('*')
          .eq('email', email)
          .single();

        let result;
        if (findError && findError.code === 'PGRST116') {
          // Subscriber doesn't exist, create new one
          const newSubscriber = {
            email,
            subscription_tier: updates.subscription_tier || 'free',
            subscribed: updates.subscribed || false,
            manual_override: updates.manual_override || false,
            chat_usage_limit: updates.chat_usage_limit || 0,
            chat_usage_count: 0,
            blocked: updates.blocked || false
          };

          const { data: insertData, error: insertError } = await supabaseClient
            .from('subscribers')
            .insert(newSubscriber)
            .select()
            .single();

          if (insertError) throw insertError;
          result = insertData;
        } else if (findError) {
          throw findError;
        } else {
          // Update existing subscriber
          const { data: updateData, error: updateError } = await supabaseClient
            .from('subscribers')
            .update(updates)
            .eq('email', email)
            .select()
            .single();

          if (updateError) throw updateError;
          result = updateData;
        }

        console.log('[ADMIN-MANAGE-SUBSCRIPTION] Subscription updated:', email, updates);

        return new Response(JSON.stringify(result), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });

      default:
        throw new Error('Invalid action');
    }

  } catch (error) {
    console.error('[ADMIN-MANAGE-SUBSCRIPTION] Error:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  }
});
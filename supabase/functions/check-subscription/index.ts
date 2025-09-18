import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@14.21.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[CHECK-SUBSCRIPTION] ${step}${detailsStr}`);
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  // Use service role client for all operations to avoid auth issues
  const supabaseClient = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    { auth: { persistSession: false } }
  );

  try {
    logStep("Function started");

    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    if (!stripeKey) throw new Error("STRIPE_SECRET_KEY is not set");

    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new Error("No authorization header provided");

    const token = authHeader.replace("Bearer ", "");
    
    // Try to get user with service role client
    let user;
    try {
      const { data: userData, error: userError } = await supabaseClient.auth.getUser(token);
      if (userError || !userData.user?.email) {
        logStep("Auth token validation failed", { error: userError?.message });
        throw new Error("Invalid or expired session");
      }
      user = userData.user;
      logStep("User authenticated", { userId: user.id, email: user.email });
    } catch (authError) {
      logStep("Authentication failed, returning free tier", { error: authError.message });
      
      // Return default free tier response for failed auth
      return new Response(JSON.stringify({
        subscribed: false,
        subscription_tier: "free",
        subscription_end: null,
        chat_usage_limit: 0,
        chat_usage_count: 0,
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      });
    }

    // Honor manual override if present to bypass Stripe checks
    const { data: overrideRow, error: overrideErr } = await supabaseClient
      .from("subscribers")
      .select("subscribed, subscription_tier, subscription_end, chat_usage_limit, chat_usage_count, manual_override")
      .eq("email", user.email)
      .maybeSingle();

    if (overrideErr) {
      logStep("Manual override lookup error", { message: overrideErr.message });
    }

    if (overrideRow?.manual_override) {
      logStep("Manual override in effect; bypassing Stripe", {
        email: user.email,
        subscription_tier: overrideRow.subscription_tier,
        chat_usage_limit: overrideRow.chat_usage_limit,
      });
      return new Response(JSON.stringify({
        subscribed: overrideRow.subscribed ?? false,
        subscription_tier: overrideRow.subscription_tier ?? "free",
        subscription_end: overrideRow.subscription_end ?? null,
        chat_usage_limit: overrideRow.chat_usage_limit ?? 0,
        chat_usage_count: overrideRow.chat_usage_count ?? 0,
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      });
    }

    const stripe = new Stripe(stripeKey, { apiVersion: "2023-10-16" });
    const customers = await stripe.customers.list({ email: user.email, limit: 1 });
    
    if (customers.data.length === 0) {
      logStep("No customer found, setting up free tier");
      await supabaseClient.from("subscribers").upsert({
        email: user.email,
        user_id: user.id,
        stripe_customer_id: null,
        subscribed: false,
        subscription_tier: "free",
        subscription_end: null,
        chat_usage_limit: 0,
        chat_usage_count: 0,
        updated_at: new Date().toISOString(),
      }, { onConflict: 'email' });
      
      return new Response(JSON.stringify({ 
        subscribed: false, 
        subscription_tier: "free",
        subscription_end: null,
        chat_usage_limit: 0,
        chat_usage_count: 0
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      });
    }

    const customerId = customers.data[0].id;
    logStep("Found Stripe customer", { customerId });

    const subscriptions = await stripe.subscriptions.list({
      customer: customerId,
      status: "active",
      limit: 1,
    });
    
    const hasActiveSub = subscriptions.data.length > 0;
    let subscriptionTier = "free";
    let subscriptionEnd = null;
    let chatUsageLimit = 0;

    if (hasActiveSub) {
      const subscription = subscriptions.data[0];
      subscriptionEnd = new Date(subscription.current_period_end * 1000).toISOString();
      const priceId = subscription.items.data[0].price.id;
      const price = await stripe.prices.retrieve(priceId);
      const amount = price.unit_amount || 0;
      
      if (amount === 2500) { // $25
        subscriptionTier = "pidra-ai";
        chatUsageLimit = 200;
      } else if (amount === 3500) { // $35
        subscriptionTier = "all-pidrai";
        chatUsageLimit = 1000;
      }
      
      logStep("Active subscription found", { subscriptionTier, amount, chatUsageLimit });
    } else {
      logStep("No active subscription, setting free tier");
    }

    await supabaseClient.from("subscribers").upsert({
      email: user.email,
      user_id: user.id,
      stripe_customer_id: customerId,
      subscribed: hasActiveSub,
      subscription_tier: subscriptionTier,
      subscription_end: subscriptionEnd,
      chat_usage_limit: chatUsageLimit,
      updated_at: new Date().toISOString(),
    }, { onConflict: 'email' });

    // Get current usage count
    const { data: subData } = await supabaseClient
      .from("subscribers")
      .select("chat_usage_count")
      .eq("email", user.email)
      .single();

    logStep("Updated database", { subscribed: hasActiveSub, subscriptionTier, chatUsageLimit });
    
    return new Response(JSON.stringify({
      subscribed: hasActiveSub,
      subscription_tier: subscriptionTier,
      subscription_end: subscriptionEnd,
      chat_usage_limit: chatUsageLimit,
      chat_usage_count: subData?.chat_usage_count || 0
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logStep("ERROR", { message: errorMessage });
    return new Response(JSON.stringify({ error: errorMessage }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});
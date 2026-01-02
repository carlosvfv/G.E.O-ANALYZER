import { createClient } from 'npm:@supabase/supabase-js@2.39.0';
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { Resend } from "npm:resend@2.0.0";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY') || '';
const resend = new Resend(RESEND_API_KEY);

// Initialize Supabase client with error handling
const supabaseUrl = Deno.env.get('SUPABASE_URL');
const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

if (!supabaseUrl || !supabaseKey) {
  throw new Error('Missing Supabase environment variables');
}

const supabaseClient = createClient(supabaseUrl, supabaseKey);

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { email } = await req.json();

    if (!email) {
      return new Response(
        JSON.stringify({ error: 'Email is required' }),
        { 
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }

    // Check if email already exists
    const { data: existingSubscription, error: selectError } = await supabaseClient
      .from('newsletter_subscriptions')
      .select('id, status')
      .eq('email', email)
      .single();

    if (selectError && selectError.code !== 'PGRST116') { // PGRST116 means no rows found
      console.error('Database select error:', selectError);
      throw new Error('Error checking subscription status');
    }

    if (existingSubscription) {
      if (existingSubscription.status === 'active') {
        return new Response(
          JSON.stringify({ error: 'Este correo electrónico ya está suscrito' }),
          { 
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
          }
        );
      }

      // Reactivate subscription if it was inactive
      const { error: updateError } = await supabaseClient
        .from('newsletter_subscriptions')
        .update({ status: 'active', subscribed_at: new Date().toISOString() })
        .eq('id', existingSubscription.id);

      if (updateError) {
        console.error('Database update error:', updateError);
        throw new Error('Error al reactivar la suscripción');
      }
    } else {
      // Create new subscription
      const { error: insertError } = await supabaseClient
        .from('newsletter_subscriptions')
        .insert([
          { 
            email,
            subscribed_at: new Date().toISOString(),
            status: 'active'
          }
        ]);

      if (insertError) {
        console.error('Database insert error:', insertError);
        if (insertError.code === '23505') { // Unique violation
          return new Response(
            JSON.stringify({ error: 'Este correo electrónico ya está registrado' }),
            { 
              status: 400,
              headers: { ...corsHeaders, 'Content-Type': 'application/json' }
            }
          );
        }
        throw new Error('Error al guardar la suscripción');
      }
    }

    try {
      // Send notification email to admin
      await resend.emails.send({
        from: 'notifications@yourdomain.com',
        to: 'carlos_vfv@live.com',
        subject: 'New Newsletter Subscription',
        html: `
          <h2>New Newsletter Subscription</h2>
          <p>A new user has subscribed to the newsletter:</p>
          <p><strong>Email:</strong> ${email}</p>
          <p>Date: ${new Date().toLocaleString()}</p>
        `
      });

      // Send confirmation email to subscriber
      await resend.emails.send({
        from: 'welcome@yourdomain.com',
        to: email,
        subject: 'Welcome to Our Newsletter!',
        html: `
          <h2>Welcome to Our Newsletter!</h2>
          <p>Thank you for subscribing to our pregnancy and ultrasound analysis updates.</p>
          <p>You'll receive regular updates about:</p>
          <ul>
            <li>Pregnancy health tips</li>
            <li>New features in our analysis system</li>
            <li>Important pregnancy milestones</li>
          </ul>
          <p>Best regards,<br>Your Ultrasound Analysis Team</p>
        `
      });
    } catch (emailError) {
      console.error('Email sending error:', emailError);
      // Continue execution even if email sending fails
    }

    return new Response(
      JSON.stringify({ success: true }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  } catch (error) {
    console.error('Error:', error);
    return new Response(
      JSON.stringify({ 
        error: error instanceof Error ? error.message : 'Error al procesar la suscripción'
      }),
      { 
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  }
});
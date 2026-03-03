import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
};

const MAX_PROMPT_LENGTH = 2000;
const MAX_PARAM_LENGTH = 100;

function validateString(value: unknown, name: string, maxLen: number): string | null {
  if (value === undefined || value === null) return null;
  if (typeof value !== 'string') return null;
  return value.slice(0, maxLen).trim();
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const body = await req.json();
    const prompt = validateString(body.prompt, 'prompt', MAX_PROMPT_LENGTH);
    const style = validateString(body.style, 'style', MAX_PARAM_LENGTH);
    const colorPalette = validateString(body.colorPalette, 'colorPalette', MAX_PARAM_LENGTH);
    const lighting = validateString(body.lighting, 'lighting', MAX_PARAM_LENGTH);
    const resolution = validateString(body.resolution, 'resolution', MAX_PARAM_LENGTH);

    if (!prompt || prompt.length === 0) {
      return new Response(
        JSON.stringify({ error: 'Please provide a description for the image' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    if (!LOVABLE_API_KEY) {
      throw new Error('LOVABLE_API_KEY is not configured');
    }

    let enhancedPrompt = prompt;
    if (style) enhancedPrompt += `. Art style: ${style}`;
    if (colorPalette) enhancedPrompt += `. Color palette: ${colorPalette}`;
    if (lighting) enhancedPrompt += `. Lighting: ${lighting}`;
    if (resolution) enhancedPrompt += `. High resolution, detailed, ${resolution}`;
    enhancedPrompt += ". Ultra high quality, professional, visually stunning.";

    console.log('Generating image with prompt length:', enhancedPrompt.length);

    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash-image-preview',
        messages: [{ role: 'user', content: enhancedPrompt }],
        modalities: ['image', 'text']
      }),
    });

    if (!response.ok) {
      console.error('AI Gateway error:', response.status);
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: 'Service is busy. Please try again shortly.' }),
          { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: 'Service temporarily unavailable.' }),
          { status: 402, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      throw new Error('Image generation failed');
    }

    const data = await response.json();
    const imageUrl = data.choices?.[0]?.message?.images?.[0]?.image_url?.url;

    if (!imageUrl) {
      throw new Error('No image was generated. Please try a different prompt.');
    }

    return new Response(
      JSON.stringify({ imageUrl }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error in generate-image function:', error);
    return new Response(
      JSON.stringify({ error: 'Failed to generate image. Please try again.' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});

import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
};

const MAX_TITLE = 200;
const MAX_QUOTE = 500;
const MAX_EVENT = 300;
const MAX_DETAILS = 500;

function sanitize(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.slice(0, maxLen).trim();
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const body = await req.json();
    const titleText = sanitize(body.titleText, MAX_TITLE);
    const quoteText = sanitize(body.quoteText, MAX_QUOTE);
    const eventText = sanitize(body.eventText, MAX_EVENT);
    const detailsText = sanitize(body.detailsText, MAX_DETAILS);

    if (!titleText) {
      return new Response(
        JSON.stringify({ error: 'Title is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const prompt = `Create a professional academic event poster for P.E.S. College of Engineering, Mandya following this EXACT layout:

HEADER (Top section - Light green gradient background #E8F5E9 with subtle circuit pattern):
- Left: PESCE official logo (circular emblem)
- Center (in dark text):
  * "P.E.S. College of Engineering, Mandya"
  * "(An Autonomous Institution Aided by Government of Karnataka, Affiliated to VTU, Belagavi)"
  * "Rank Band 201–300 in NIRF 2024"
- Right: PESCE crest logo matching left logo size

MAIN TITLE (Navy blue #1A237E background):
- White bold text: "Department of Computer Science and Engineering (Data Science)"

EVENT TITLE BAR (Navy blue #1A237E horizontal bar):
- Large white bold text: "${titleText}"

QUOTE SECTION (White background):
- Center-aligned elegant quote in teal: "${quoteText}"

ILLUSTRATION AREA:
- Three pastel flat-style vector illustrations in a row showing:
  * Students studying with laptops
  * Person presenting/teaching
  * Mentoring/collaboration scene
- Use soft colors: pastel blue, mint green, peach

MAIN EVENT TEXT (Center, bold):
- "${eventText}"

DETAILS BOX (Navy blue #1A237E rounded rectangle at bottom center):
- White text with details: "${detailsText}"

FOOTER (Dark blue #0D47A1 bar):
- Icons and text in white:
  * Globe icon: "https://www.pesce.ac.in/"
  * Facebook icon: "/pesce1962"
  * Instagram icon: "/pesmandya"

DESIGN REQUIREMENTS:
- Use PESCE color palette: Navy blue (#1A237E, #0D47A1), white, mint green (#B2DFDB), soft beige
- Professional academic layout with clear hierarchy
- Premium college aesthetic
- Perfect readability and balance
- Modern flat design style
- High quality, print-ready (300 DPI equivalent)
- Aspect ratio: 8.5:11 (portrait poster)`;

    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    if (!LOVABLE_API_KEY) {
      throw new Error('LOVABLE_API_KEY is not configured');
    }

    console.log('Generating poster, title length:', titleText.length);

    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash-image-preview',
        messages: [{ role: 'user', content: prompt }],
        modalities: ['image', 'text']
      }),
    });

    if (!response.ok) {
      console.error('AI Gateway error:', response.status);
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: 'Service is busy. Please try again later.' }),
          { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: 'Service temporarily unavailable.' }),
          { status: 402, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      throw new Error('Poster generation failed');
    }

    const data = await response.json();
    const imageUrl = data.choices?.[0]?.message?.images?.[0]?.image_url?.url;

    if (!imageUrl) {
      throw new Error('No image generated');
    }

    return new Response(
      JSON.stringify({ imageUrl }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error in generate-poster function:', error);
    return new Response(
      JSON.stringify({ error: 'Failed to generate poster. Please try again.' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});

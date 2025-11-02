import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const DATA_GOV_API_KEY = '579b464db66ec23bdd0000012ae8f56d6834426c6d27db5f65ba9a6d';
const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');

const DATA_SOURCES = {
  rainfall: {
    url: `https://api.data.gov.in/resource/6c05cd1b-ed59-40c2-bc31-e314f39c6971?api-key=${DATA_GOV_API_KEY}&format=json`,
    name: 'India Meteorological Department - Rainfall Data'
  },
  crops: {
    url: `https://api.data.gov.in/resource/35be999b-0208-4354-b557-f6ca9a5355de?api-key=${DATA_GOV_API_KEY}&format=json`,
    name: 'Ministry of Agriculture - Crops Data'
  },
  soil: {
    url: `https://api.data.gov.in/resource/4554a3c8-74e3-4f93-8727-8fd92161e345?api-key=${DATA_GOV_API_KEY}&format=json`,
    name: 'Ministry of Agriculture - Soil Data'
  }
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { question } = await req.json();
    console.log('Processing question:', question);

    // Step 1: Use AI to determine which data sources to query
    const analysisResponse = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [{
          role: 'system',
          content: `You are an intelligent data query analyzer for Indian agricultural data. 
          
Available data sources:
1. rainfall - Contains rainfall data from the India Meteorological Department
2. crops - Contains crop production and statistics from the Ministry of Agriculture & Farmers Welfare
3. soil - Contains soil composition and characteristics data from the Ministry of Agriculture

Your task: Analyze the user's question and determine which data source(s) are most relevant.
Respond with a JSON array of data source names: ["rainfall"], ["crops"], ["soil"], or combinations like ["rainfall", "crops"].
Only return the JSON array, nothing else.`
        }, {
          role: 'user',
          content: question
        }],
        temperature: 0.3
      }),
    });

    const analysisData = await analysisResponse.json();
    console.log('AI analysis response:', analysisData);
    
    let selectedSources: string[];
    try {
      const content = analysisData.choices[0].message.content;
      selectedSources = JSON.parse(content);
    } catch (e) {
      console.error('Failed to parse AI response, using all sources:', e);
      selectedSources = ['rainfall', 'crops', 'soil'];
    }

    console.log('Selected data sources:', selectedSources);

    // Step 2: Fetch data from selected sources
    const dataPromises = selectedSources.map(async (source) => {
      try {
        const response = await fetch(DATA_SOURCES[source as keyof typeof DATA_SOURCES].url, {
          headers: { 'Accept': 'application/json' }
        });
        const data = await response.json();
        return {
          source: source,
          sourceName: DATA_SOURCES[source as keyof typeof DATA_SOURCES].name,
          data: data,
          success: true
        };
      } catch (error) {
        console.error(`Error fetching ${source}:`, error);
        return {
          source: source,
          sourceName: DATA_SOURCES[source as keyof typeof DATA_SOURCES].name,
          error: error instanceof Error ? error.message : 'Unknown error',
          success: false
        };
      }
    });

    const fetchedData = await Promise.all(dataPromises);
    console.log('Fetched data from sources:', fetchedData.map(d => ({ source: d.source, success: d.success })));

    // Step 3: Use AI to synthesize the answer
    const synthesisResponse = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [{
          role: 'system',
          content: `You are an expert agricultural data analyst. Your task is to answer questions using data from Indian government sources.

CRITICAL REQUIREMENTS:
1. Provide accurate, data-driven answers based on the provided datasets
2. For EVERY data point or claim, cite the specific source using this format: [Source: {sourceName}]
3. If data is insufficient, clearly state what's missing
4. Organize your response clearly with proper formatting
5. Be precise with numbers and statistics from the data

The data provided comes from official Indian government sources and may have different structures. Analyze it carefully.`
        }, {
          role: 'user',
          content: `Question: ${question}

Available Data Sources:
${fetchedData.map(item => `
Source: ${item.sourceName}
Status: ${item.success ? 'Success' : 'Failed'}
${item.success ? `Data: ${JSON.stringify(item.data).substring(0, 5000)}` : `Error: ${item.error}`}
`).join('\n')}

Please provide a comprehensive answer with proper source citations.`
        }],
        temperature: 0.5,
        max_tokens: 2000
      }),
    });

    const synthesisData = await synthesisResponse.json();
    const answer = synthesisData.choices[0].message.content;

    console.log('Generated answer successfully');

    return new Response(JSON.stringify({
      answer,
      sources: fetchedData.map(d => ({
        name: d.sourceName,
        source: d.source,
        success: d.success
      })),
      rawData: fetchedData.map(d => ({
        source: d.source,
        sourceName: d.sourceName,
        success: d.success,
        data: d.success ? d.data : null
      })),
      question
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Error in intelligent-query function:', error);
    return new Response(JSON.stringify({ 
      error: error instanceof Error ? error.message : 'Unknown error',
      details: 'Failed to process query. Please try again.'
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});

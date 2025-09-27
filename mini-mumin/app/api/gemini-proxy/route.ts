import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  const { query, language } = await req.json();

  try {
    let prompt = `Write about ${query}`;

    if (language === 'ur') {
      prompt = `Write a detailed Urdu story about ${query} (150 words)`;
    } else if (language === 'ar') {
      prompt = `Write a detailed Arabic story about ${query} (150 words)`;
    }

    const geminiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          contents: [{
            parts: [{ text: prompt }]
          }],
          generationConfig: {
            maxOutputTokens: 300,
            temperature: 0.7
          }
        })
      }
    );

    if (!geminiRes.ok) {
      const errorData = await geminiRes.json();
      console.error('Gemini API Error:', errorData);
      return NextResponse.json({ error: "Gemini API request failed" }, { status: geminiRes.status });
    }

    const data = await geminiRes.json();
    
    if (!data.candidates || !data.candidates[0]?.content?.parts[0]?.text) {
      console.error('Unexpected Gemini response structure:', data);
      return NextResponse.json({ error: "Unexpected response from Gemini API" }, { status: 500 });
    }

    return NextResponse.json({ 
      story: data.candidates[0].content.parts[0].text 
    });
  } catch (error) {
    console.error('Proxy Error:', error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
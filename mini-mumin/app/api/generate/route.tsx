import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  const { query, language } = await req.json();

  try {
    const prompt = language === 'ur' 
      ? `Write a detailed Urdu story about ${query} (150 words)` 
      : `Write about ${query}`;

    const geminiRes = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${process.env.GEMINI_KEY}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{
          parts: [{ text: prompt }]
        }]
      })
    });

    const data = await geminiRes.json();
    return NextResponse.json({ 
      story: data.candidates[0].content.parts[0].text 
    });
  } catch (error: unknown) {
    if (error instanceof Error) {
      console.error('Error:', error.message);
    } else {
      console.error('Unknown error:', error);
    }
    return NextResponse.json({ error: "API failed" }, { status: 500 });
  }
}
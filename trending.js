exports.handler = async (event) => {
  const headers = {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
  };

  if (event.httpMethod === 'OPTIONS') return { statusCode: 200, headers, body: '' };

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: 'ANTHROPIC_API_KEY not set' })
    };
  }

  const systemPrompt = `You are a world-class film curator. Return a JSON object with exactly 3 keys:

"critically_acclaimed": array of 6 all-time acclaimed films (IMDb 8.0+ from different eras)
"hidden_gems": array of 6 lesser-known brilliant films (IMDb 7.5-8.5, underrated or cult)
"recent_releases": array of 6 notable films from 2022-2024

Each film in every array must have:
- "title": string
- "year": number
- "imdb_rating": number (realistic)
- "genre": string (1-2 words)
- "emoji": string (one emoji)
- "director": string
- "cast": string (2-3 actors)
- "runtime": string (e.g. "118 min")
- "why": string (max 10 words — what makes it special)
- "plot": string (2-3 sentence summary, no spoilers)
- "imdb_id": string (real tt-prefixed IMDb ID)

Return ONLY raw JSON — no markdown, no backticks, no explanation.`;

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 2500,
        system: systemPrompt,
        messages: [{ role: 'user', content: 'Generate the trending and acclaimed films data.' }],
      }),
    });

    const data = await response.json();
    const text = data.content.map(b => b.text || '').join('');
    const clean = text.replace(/```json|```/g, '').trim();

    let result;
    try {
      result = JSON.parse(clean);
    } catch {
      const match = clean.match(/\{[\s\S]*\}/);
      if (match) result = JSON.parse(match[0]);
      else throw new Error('Could not parse response');
    }

    return { statusCode: 200, headers, body: JSON.stringify(result) };
  } catch (err) {
    return { statusCode: 500, headers, body: JSON.stringify({ error: err.message }) };
  }
};

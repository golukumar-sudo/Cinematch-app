exports.handler = async (event) => {
  const headers = {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
  };

  if (event.httpMethod === 'OPTIONS') return { statusCode: 200, headers, body: '' };
  if (event.httpMethod !== 'POST') return { statusCode: 405, headers, body: 'Method Not Allowed' };

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: 'ANTHROPIC_API_KEY not set in environment variables' })
    };
  }

  let query, genres;
  try {
    ({ query, genres } = JSON.parse(event.body || '{}'));
  } catch {
    return { statusCode: 400, headers, body: 'Invalid JSON body' };
  }

  if (!query) return { statusCode: 400, headers, body: 'Missing query' };

  const genreHint = genres && genres.length > 0
    ? ` Prioritize these genres: ${genres.join(', ')}.`
    : '';

  const systemPrompt = `You are a world-class film curator and critic with encyclopedic knowledge of cinema from all eras and countries.

When given a user's movie preference, mood, or description, recommend exactly 6 films.${genreHint}

Return a JSON array with exactly 6 objects. Each object must have these exact fields:
- "title": string (exact film title)
- "year": number (release year as integer)
- "imdb_rating": number (realistic IMDb rating as decimal, e.g. 8.4)
- "genre": string (primary genre, 1-2 words max)
- "emoji": string (one emoji that captures the film's mood/vibe)
- "director": string (full name of director)
- "cast": string (2-3 main actors, comma-separated)
- "runtime": string (e.g. "142 min")
- "why": string (max 12 words explaining why this fits the request perfectly)
- "plot": string (2-3 engaging sentences summarizing without major spoilers)
- "imdb_id": string (real IMDb ID starting with "tt", e.g. "tt0816692")

Rules:
- Include diverse films: mix eras, countries, styles
- Vary the IMDb ratings (don't make all 9.0+)
- Make the "why" field feel genuinely personal to the query
- Return ONLY the raw JSON array — no markdown, no backticks, no explanation`;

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
        max_tokens: 1500,
        system: systemPrompt,
        messages: [{ role: 'user', content: `Recommend films for: ${query}` }],
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      return { statusCode: response.status, headers, body: errText };
    }

    const data = await response.json();
    const text = data.content.map(b => b.text || '').join('');
    const clean = text.replace(/```json|```/g, '').trim();

    let movies;
    try {
      movies = JSON.parse(clean);
    } catch {
      const match = clean.match(/\[[\s\S]*\]/);
      if (match) movies = JSON.parse(match[0]);
      else throw new Error('Could not parse response as JSON');
    }

    return { statusCode: 200, headers, body: JSON.stringify(movies) };
  } catch (err) {
    return { statusCode: 500, headers, body: JSON.stringify({ error: err.message }) };
  }
};

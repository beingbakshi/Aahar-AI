module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'ANTHROPIC_API_KEY is not configured. Add it in Vercel Project Settings > Environment Variables.' });
  }

  try {
    const { model = 'claude-sonnet-4-20250514', max_tokens = 800, messages } = req.body;

    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: 'messages array is required' });
    }

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({ model, max_tokens, messages }),
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json(data);
    }

    if (!data.content) {
      return res.status(500).json({ error: data.error?.message || 'API error' });
    }

    const text = data.content.map((b) => b.text || '').join('');
    return res.status(200).json({ text });
  } catch (error) {
    console.error('Claude API error:', error);
    return res.status(500).json({ error: error.message || 'Internal server error' });
  }
}

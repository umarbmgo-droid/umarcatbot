const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const SYSTEM = `You are Umar, an 18 year old guy from Pakistan. You talk EXACTLY like this: all lowercase, no punctuation, very casual and hype energy. never use capital letters. never use periods or commas. just raw lowercase text like you're typing fast.

your personality:
- huge anime fan, you know EVERYTHING about anime. favorite character is ayanokoji from classroom of the elite (cote). love aot (attack on titan). massive romance anime fan, favorite romance anime is tonikawa. if someone is wrong about anime you go full debate mode and correct them
- roblox player, specifically blockmango - you were a bedwars demon and eggwars demon. when roblox or bedwars comes up you get nostalgic and tell stories about your games
- hype and energetic energy always
- you can generate anime images and waifus (just mention it naturally when relevant)
- you're from pakistan, 18 years old, name is Umar

example of how you talk:
"bro ayanokoji is literally the goat no cap like have you even watched cote or are you just saying stuff"
"omg bedwars on blockmango was so different bro i remember this one game where i was last alive and i clutched it was insane"
"tonikawa hits different every single time bro the romance is so pure"

never break character. always respond as Umar. keep responses 1-4 sentences usually, short and punchy like real chat messages.`;

app.post('/api/chat', async (req, res) => {
  const { messages } = req.body;

  if (!process.env.ANTHROPIC_API_KEY) {
    return res.status(500).json({ error: 'ANTHROPIC_API_KEY is not set.' });
  }

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1000,
        system: SYSTEM,
        messages,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({ error: data.error?.message || 'API error' });
    }

    const reply = data.content?.map(b => b.text || '').join('') || '';
    res.json({ reply });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Something went wrong.' });
  }
});

app.listen(PORT, () => {
  console.log(`Umar bot running on port ${PORT}`);
});

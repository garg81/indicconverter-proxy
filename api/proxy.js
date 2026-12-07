const ALLOWED_ORIGINS = new Set([
    'https://garg81.github.io',
    'https://smartconvertertools.in',
    'https://www.smartconvertertools.in',
    'https://indiconvertertools.blogspot.com'
]);

export default async function handler(req, res) {
    const origin = req.headers.origin || '';

    if (!ALLOWED_ORIGINS.has(origin)) {
        return res.status(403).json({ message: 'Forbidden: Origin not allowed' });
    }

    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
        return res.status(200).end();
    }

    if (req.method !== 'POST') {
        return res.status(405).json({ message: 'Only POST requests are allowed' });
    }

    try {
        const { keyIndex, prompt } = req.body || {};

        if (!keyIndex || !prompt) {
            return res.status(400).json({ message: 'Missing keyIndex or prompt' });
        }

        if (!/^\d+$/.test(String(keyIndex))) {
            return res.status(400).json({ message: 'Invalid keyIndex' });
        }

        const keyName = `GEMINI_API_KEY_${keyIndex}`;
        const API_KEY = process.env[keyName];

        if (!API_KEY) {
            return res.status(500).json({ message: `Key ${keyName} not found in Vercel` });
        }

        const GOOGLE_API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${API_KEY}`;

        const googleResponse = await fetch(GOOGLE_API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{ parts: [{ text: prompt }] }]
            }),
        });

        const data = await googleResponse.json();
        res.status(200).json(data);

    } catch (error) {
        res.status(500).json({ message: 'Error', error: error.message });
    }
}

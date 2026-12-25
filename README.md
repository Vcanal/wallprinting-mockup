# Wall Printer Digital Mockup Studio

Mobile-friendly sales and lead-magnet app for a commercial wall-printing business. Snap or upload a blank wall, preview a mural, and request a free quote / in-person measurement.

## Modes

- **Interactive Preview Mode** (default): no API key required. The studio paints one of eight procedural mural styles onto the wall photo with lighting blend, placement controls, before/after compare, and PNG download.
- **Live AI Mode**: set `OPENAI_API_KEY` and the server calls OpenAI `POST /v1/images/edits` to paint the mural onto the uploaded wall while preserving the room.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Quote requests are stored in `data/leads.db` and listed at [http://localhost:3000/leads](http://localhost:3000/leads).

Optional Live AI:

```bash
export OPENAI_API_KEY=your_key_here
# optional. Defaults to gpt-image-2.6-sunburst, then falls back through
# gpt-image-2.6-flare and other current GPT Image edit models.
export OPENAI_IMAGE_MODEL=gpt-image-2.6-sunburst
```

## What you can do

1. Upload a wall photo or tap a sample interior.
2. Choose a business type, name, tagline, palette, and optional logo.
3. Pick one of eight mural styles.
4. Generate mockups, compare before/after, download a PNG, and request a quote.

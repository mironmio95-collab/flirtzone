# FlirtZone

A mobile-friendly fictional character chat demo with three personalities, mood settings, chat history saved in the browser, typing indicator, quick prompts and chat export.

## GitHub Pages demo

The `index.html` file works on GitHub Pages without a backend. It uses built-in local demo replies until the AI backend is connected. Conversation history is stored in the current browser using localStorage.

## Enable AI replies

GitHub Pages only hosts static files. To enable generated AI replies, deploy the Node backend in this repository to a Node hosting service.

1. Create a Node web service from this GitHub repository.
2. Set the start command to `npm start`.
3. Add environment variables to the backend service:
   - `OPENAI_API_KEY`: your API key. Keep it secret.
   - `OPENAI_MODEL`: optional model name; defaults to `gpt-4.1-mini`.
   - `FRONTEND_ORIGIN`: `https://mironmio95-collab.github.io`.
4. Once deployed, edit `index.html` and set this line near the start of the script:
   `window.FLIRTZONE_API_URL = "https://YOUR-BACKEND-DOMAIN/chat";`
   Replace the example with your actual backend URL.
5. Commit the change and reload the GitHub Pages site.

Never put your API key in `index.html`, browser JavaScript, or a public GitHub file. AI usage may cost money; use provider spending limits. The backend has a basic per-IP rate limit and an age-appropriate, non-sexual character prompt.

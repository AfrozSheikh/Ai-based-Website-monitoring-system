# **App Name**: WebWatch

## Core Features:

- Base URL Input: Allow the user to input a base URL for a website.
- Route Discovery: Discover all the routes of the given website by crawling.
- Route Monitoring: Periodically check if the discovered routes return a 200 status code. Detect and report server errors (5xx), and client errors (4xx).
- Error reporting with AI summarization: Uses an LLM to decide, from a list of page features such as DOM elements, HTML and Javascript code blocks, which are most important to include in the detailed error report tool.
- Real-Time Dashboard: Display a real-time dashboard indicating monitored routes and error reports.

## Style Guidelines:

- Primary color: Deep blue (#3F51B5) to convey trust and reliability.
- Background color: Light gray (#F5F5F5) to provide a clean and neutral backdrop.
- Accent color: Vibrant orange (#FF9800) for alerts and important CTAs.
- Font: 'Inter', a grotesque-style sans-serif with a modern look; suitable for both headlines and body text.
- Use simple, clear icons to represent different error types and statuses.
- Dashboard should have a clear and concise layout with easy navigation.
- Use subtle animations to indicate loading states and real-time updates.
# Sapienza Systems

Thomas Sapienza's portfolio and one-page resume: [sapienzasystems.com](https://www.sapienzasystems.com)

The site is one static page in `public/`, with no build step of its own:

- `index.html`: the front page, the research view (`#research`) and the resume (`#resume`, also at `/resume`). Printing any view prints the resume.
- `style.css`: all styles, including the printed resume.
- `page.js`: contact form, project list and resume button.
- `city.js`, `projects.js`: the city where a visitor types an idea.
- `fight.js`, `fights/`: recorded matches of the trained VALTARA bot.
- `net.js`: the netcode demo.

Next.js only serves the page, sends old addresses to the right place (`next.config.ts`) and handles missing pages.

```bash
npm install
npm run dev
```

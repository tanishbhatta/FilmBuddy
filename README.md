# 🎬 FilmBuddy

> A cinematic movie-discovery web app — search films, browse curated rows, and pull live data straight from the TMDB API. Vanilla HTML, CSS, and JavaScript, no framework.

[![Live Demo](https://img.shields.io/badge/Live_Demo-filmbuddy--mu.vercel.app-6EE7F7?style=for-the-badge&logo=vercel&logoColor=black)](https://filmbuddy-mu.vercel.app)
&nbsp;
![HTML](https://img.shields.io/badge/HTML5-6EE7F7?style=flat-square&logo=html5&logoColor=black)
![CSS](https://img.shields.io/badge/CSS3-6EE7F7?style=flat-square&logo=css3&logoColor=black)
![JS](https://img.shields.io/badge/JavaScript-6EE7F7?style=flat-square&logo=javascript&logoColor=black)
![TMDB](https://img.shields.io/badge/TMDB_API-6EE7F7?style=flat-square&logo=themoviedatabase&logoColor=black)

## What it does & why

I wanted something that feels like *browsing* movies, not filling in a search box. FilmBuddy leans into that: a cinematic landing page, background video/image effects, page transitions, and horizontally scrollable result rows.

- **Search** any movie and get dynamic result cards (poster, rating, quick info)
- **Browse curated rows** on the menu page — Trending, Now Playing, Top Rated, Upcoming, Popular, plus TV (Trending, Top Rated, Airing Today, and more)
- **Ratings & basic info** pulled live from TMDB, with a "View details" link out
- **Cinematic UI** — background media, transitions, and animations
- **Responsive** across desktop and mobile
- Respects `prefers-reduced-motion` for accessibility

## Tech stack

`HTML5` · `CSS3` · `Vanilla JavaScript (ES + Fetch API)` · `TMDB REST API` · deployed on `Vercel`

## How it works

```
Search
  ↓
JavaScript sends a request
  ↓
TMDB API returns movie data
  ↓
JavaScript processes the response
  ↓
Movie cards are created and displayed
```

## Setup

FilmBuddy is a static site — no build step, no `npm install`.

```bash
# 1 · Clone
git clone https://github.com/tanishbhatta/FilmBuddy.git
cd FilmBuddy

# 2 · Use your OWN free TMDB v3 API key
#     Get one at: https://www.themoviedb.org/settings/api
#     Then replace the TMDB_KEY value in BOTH files:
#       • script.js   →  const TMDB_KEY = 'your_key_here';
#       • menu.js     →  const TMDB_KEY = 'your_key_here';

# 3 · Serve locally (any static server works; a server avoids file:// fetch quirks)
python -m http.server 5500
#     → open http://localhost:5500
```

> **Note:** the repo currently ships with a shared TMDB key hardcoded in `script.js`/`menu.js`. It's a public read-only key, but for your own copy please swap in your own so you're not sharing rate limits.

## Usage

- **Landing page** — type a title into the search box; results render as scrollable cards with poster, rating, and a link to the full TMDB entry.
- **Menu page (`menu.html`)** — no typing needed; scroll through the curated rows (🔥 Trending, 🎬 Now Playing, ⭐ Top Rated, 🕐 Upcoming, 📺 TV, …).

## Project structure

```
FilmBuddy/
├── index.html      # cinematic landing + search
├── script.js       # search flow, TMDB calls, card rendering
├── style.css       # landing/search styles + animations
├── menu.html       # browse page (curated rows)
├── menu.js         # builds Trending / Top Rated / TV rows
├── menu.css        # browse page styles
├── Images/         # UI + background images
└── Videos/         # background video(s)
```

## Screenshot / demo
> ```markdown
> ![FilmBuddy screenshot](Images/screenshot.png)
> ```

## License

No license yet, so standard copyright applies by default. If you'd like others to freely use, learn from, or build on FilmBuddy, add one — [MIT](https://choosealicense.com/licenses/mit/) is the common choice for projects like this.

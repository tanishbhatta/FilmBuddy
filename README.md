# FilmBuddy

FilmBuddy is a simple movie discovery website I built using HTML, CSS, and JavaScript.

The idea was to make something that feels more like a movie browsing experience than a typical search page. You can search for movies, view their information, and browse the results through horizontally scrollable movie cards.

## What it does

FilmBuddy uses the TMDB API to get movie information and display it on the site.

The project currently includes:

- Movie search
- Dynamic movie result cards
- Ratings and basic movie information
- Horizontally scrollable result rows
- A cinematic landing page
- Background video and image effects
- Page transitions and animations
- A separate menu page
- Responsive layouts for desktop and mobile

## How it works

The main flow is pretty straightforward:

```text
Search
  ↓
JavaScript sends a request
  ↓
TMDB API returns movie data
  ↓
JavaScript processes the response
  ↓
Movie cards are created and displayed
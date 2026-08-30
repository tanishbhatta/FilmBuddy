const searchInp = document.getElementById('search-input');
const form = document.getElementById('search-form');
const backLink = document.getElementById('back-link');
const toMain = document.getElementById('menu-to-main');
const searchBg = document.querySelector('.after-search');

requestAnimationFrame(() => {
    backLink.classList.add('run');
});

let isNavigating = false;

function hyperlink(){
    if (isNavigating){
        return;
    }
    isNavigating = true;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if(reduceMotion){
        window.location.href = 'index.html';
        return;
    }

    const timeline = gsap.timeline({
        onComplete: () => {
            window.location.href = 'index.html';
        }
    });

    timeline
        .set(cutTransition, {display:'block'})
        .set(topPanel, {yPercent:-105})
        .set(bottomPanel, {yPercent:105})
        .set(cutFlash, {opacity: 0})
        .to(cutFlash, {
            opacity: 1,
            duration: 0.08
        })
        .to(cutFlash, {
            opacity:0,
            duration: 0.045
        })
        .to(topPanel, {
            yPercent: 0,
            duration: 0.16,
            ease: 'power4.in'
        })
        .to(bottomPanel,{
            yPercent: 100,
            duration: 0.16,
            ease: "power4.in"
        }, '<')
        .to({}, {duration: 0.06});
}

toMain.addEventListener('click', hyperlink)

async function getJson(url){
    const response = await fetch(url);
    
    if (!response.ok){
        throw new Error(`TMDB request failed: ${response.status}`);
    }

    return response.json()
}

function goHome(){
    window.location.href = 'menu.html';
};

backLink.addEventListener('click', goHome);

form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const asking = searchInp.value.trim();
    if (!asking) return;

    searchBg.classList.remove('hidden');

    const rowsContainer = document.getElementById('rows-container');
    rowsContainer.innerHTML = '';

    try {
        const countData = await getJson(
            `https://api.themoviedb.org/3/search/movie?query=${encodeURIComponent(asking)}&api_key=${TMDB_KEY}`
        );
        const totalResults = countData.total_results;

        await buildRow(
            `${totalResults} Search Results for "${asking}".`,
            `https://api.themoviedb.org/3/search/movie?query=${encodeURIComponent(asking)}`
        );
    }catch(error){
        console.error(error);

        rowsContainer.innerHTML = `<p class="no-results">Could not load movies. Please try again.</p>`;
    }
});

const TMDB_KEY = 'de8cfcea7aa389d6a35465507ab180b4';

async function buildRow(title, apiURL, pagesToFetch = 3){
    const rowDiv = document.createElement('div');
    rowDiv.classList.add('movie-row');
    rowDiv.innerHTML = `
        <h2>${title}</h2>
        <div class="row-track-wrapper">
            <button class="scroll left"><</button>
            <div class="row-track"></div>
            <button class="scroll right">></button>
        </div>
    `;

    document.getElementById('rows-container').appendChild(rowDiv);

    const track = rowDiv.querySelector('.row-track');
    const leftBtn = rowDiv.querySelector('.scroll.left');
    const rightBtn = rowDiv.querySelector('.scroll.right');

    const joiner = apiURL.includes('?') ? '&' : '?';

    const firstRes = await fetch(`${apiURL}${joiner}api_key=${TMDB_KEY}&page=1`);
    const firstData = await firstRes.json();

    if (!firstData.results || firstData.results.length === 0){
        track.innerHTML = `<p class="no-results">No results found.</p>`;
        return;
    }

    let allResults = firstData.results;
    const totalPages = Math.min(firstData.total_pages, pagesToFetch);

    const pagePromises = [];
    for (let page = 2; page <= totalPages; page++){
        pagePromises.push(
            fetch(`${apiURL}${joiner}api_key=${TMDB_KEY}&page=${page}`).then(res => res.json())
        );
    }

    const remainingPages = await Promise.all(pagePromises);
    remainingPages.forEach(data => {
        if (data.results) allResults = allResults.concat(data.results);
    });

    allResults.forEach(movie => {
        const posterUrl = movie.poster_path ? `https://image.tmdb.org/t/p/w500${movie.poster_path}` : 'https://placehold.co/300x445?text=No+Poster';
        const displayTitle = movie.title || movie.name;
        const rawDate = movie.release_date || movie.first_air_date;
        const year = rawDate ? rawDate.slice(0,4) : '';
        const mediaType = movie.title ? 'movie' : 'tv';

        const card = document.createElement('div');
        card.classList.add('movie-card');
        card.innerHTML = `
            <img src ="${posterUrl}" alt="${displayTitle}" onerror="this.onerror=null; this.src='https://placehold.co/300x445?text=No+Poster';">
            <div class="info">
                <h3>${displayTitle}</h3>
                <div class="meta-row">
                    <span class="rating">★ ${
                        Number.isFinite(movie.vote_average) ? movie.vote_average.toFixed(1) : 'N/A'
                    }</span>
                    <span>${year}</span>
                </div>
                <a class="view-more" href="https://www.themoviedb.org/${mediaType}/${movie.id}" target="_blank" rel="noopener noreferrer">View Details</a>
            </div>
        `;
        updateThisRow();
        track.appendChild(card)
    })

    function updateThisRow(){
        const atStart = track.scrollLeft === 0;
        const atEnd = track.scrollLeft >= (track.scrollWidth - track.clientWidth);
        console.log('atStart:', atStart, 'atEnd:', atEnd)
        leftBtn.disabled = atStart;
        rightBtn.disabled = atEnd;
    }

    track.addEventListener('scroll', updateThisRow);

    leftBtn.addEventListener('click', () => {
        track.scrollBy({
            left: -900,
            behavior: 'smooth'

        });
    });

    rightBtn.addEventListener('click', () => {
        track.scrollBy({
            left: 900,
            behavior: 'smooth'
        });
    });
    updateThisRow();
};

buildRow('🔥 Trending Now', 'https://api.themoviedb.org/3/trending/movie/week');
buildRow('🎬 Now Playing', 'https://api.themoviedb.org/3/movie/now_playing');
buildRow('⭐ Top Rated', 'https://api.themoviedb.org/3/movie/top_rated');
buildRow('🕐 Upcoming', 'https://api.themoviedb.org/3/movie/upcoming');
buildRow('🚀 Popular Movies', 'https://api.themoviedb.org/3/movie/popular');
buildRow('📺 Trending TV Shows', 'https://api.themoviedb.org/3/trending/tv/week');
buildRow('🏆 Top Rated TV Shows', 'https://api.themoviedb.org/3/tv/top_rated');
buildRow('📡 Airing Today', 'https://api.themoviedb.org/3/tv/airing_today');
buildRow('🔴 Currently Airing', 'https://api.themoviedb.org/3/tv/on_the_air');
buildRow('🎭 Popular TV Shows', 'https://api.themoviedb.org/3/tv/popular');

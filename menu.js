const searchInp = document.getElementById('search-input');
const form = document.getElementById('search-form');
const searchResult = document.getElementById('search-results');
const backLink = document.getElementById('back-link');

async function getJson(url){
    const response = await fetch(url);
    
    if (!response.ok){
        throw new Error(`TMDB request failed: ${response.status}`);
    }

    return response.json()
}

function goHome(){
    window.location.href = 'index.html';
};

backLink.addEventListener('click', goHome);

function searchCount(value){
    if (isNaN(value)){
        searchResult.textContent = '';
    } else {
        searchResult.textContent = `${value} results found for '${searchInp.value.trim()}'.`;
    }
}

form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const asking = searchInp.value.trim();
    if (!asking) return;

    document.getElementById('rows-container').innerHTML = '';

    const countRes = await fetch(`https://api.themoviedb.org/3/search/movie?query=${asking}&api_key=${TMDB_KEY}`);
    const countData = await countRes.json();
    console.log('countData: ', countData);
    const totalResults = countData.total_results;

    await buildRow(`${totalResults} Search Results for "${asking}".`, `https://api.themoviedb.org/3/search/movie?query=${asking}`);
})

const TMDB_KEY = 'de8cfcea7aa389d6a35465507ab180b4';

async function fetchAllResults(query) {
    const firstRes = await fetch(`https://api.themoviedb.org/3/search/movie?api_key=${TMDB_KEY}&query=${query}&page=1`);
    const firstData = await firstRes.json();

    let allMovies = firstData.results;
    const totalPages = firstData.total_pages;
    const totalResults = firstData.total_results;

    const pagePromises = [];
    for (let page = 2; page <= totalPages; page++){
        pagePromises.push(
            fetch(`https://api.themoviedb.org/3/search/movie?api_key=${TMDB_KEY}&query=${query}&page=${page}`).then(res => res.json())
        );
    };
    const remainingPages = await Promise.all(pagePromises);
    remainingPages.forEach(data => {
        allMovies = allMovies.concat(data.results);
    });
    searchCount(totalResults);
    return allMovies;
};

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
                    <span class="rating">★ ${movie.vote_average.toFixed(1)}</span>
                    <span>${year}</span>
                </div>
                <a class="view-more" href="https://www.themoviedb.org/${mediaType}/${movie.id}" target="_blank">View Details</a>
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
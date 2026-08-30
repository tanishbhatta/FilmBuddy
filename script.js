const headline = document.querySelector('.start');
const titleText = document.querySelector('.title h1');
const searchBox = document.querySelector('.search-box');
const frontText = document.querySelector('.front-text');
const bottomText = document.querySelector('.bottom-text');
const backgroundImg = document.querySelector('.bgImg');
const searchInp = document.getElementById('search-input');
const form = document.getElementById('search-form');
const results = document.getElementById('results');
const wrapper = document.querySelector('.wrapper');
const scrollRightBtn = document.getElementById('scroll-right');
const scrollLeftBtn = document.getElementById('scroll-left');
const searchStatus = document.getElementById('search-status');
const menuBtn = document.getElementById('menu-call');
const cutTransition = document.getElementById('cut-transition');
const topPanel = document.querySelector('.cut-panel-top');
const bottomPanel = document.querySelector('.cut-panel.bottom');
const cutFlash = document.querySelector('.cut-flash');
const searchBg = document.querySelector('.after-search');

async function getJson(url){
    const response = await fetch(url);
    
    if (!response.ok){
        throw new Error(`TMDB request failed: ${response.status}`);
    }

    return response.json()
}

let isNavigating = false;

function hyperlink(){
    if (isNavigating){
        return;
    }
    isNavigating = true;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if(reduceMotion){
        window.location.href = 'menu.html';
        return;
    }

    const timeline = gsap.timeline({
        onComplete: () => {
            window.location.href = 'menu.html';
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

titleText.addEventListener('click', hyperlink);
menuBtn.addEventListener('click', hyperlink);

function showMain(){
    headline.style.display = 'none';
    titleText.classList.add('run');
    searchBox.classList.add('run');
    frontText.classList.add('run');
    bottomText.classList.add('run');
    backgroundImg.classList.add('animBg');
};

const hasSeenIntro = localStorage.getItem('introPlayed');

if (hasSeenIntro){
    showMain();
}else{
    headline.addEventListener('animationend', () => {
        showMain();
        localStorage.setItem('introPlayed', 'true')
    })
}

function intoPoition(){
    searchBox.style.top = '12%';
    frontText.classList.add('hide');
    bottomText.classList.add('hide');
    searchBg.classList.remove('hidden');
};

function searchCount(value){
    if (isNaN(value)){
        searchStatus.textContent = '';
    }else{
        searchStatus.textContent = `${value} Search Results for "${searchInp.value.trim()}".`
    }
}

form.addEventListener('submit', async (e) => {
    console.log('form submitted');
    e.preventDefault();

    const asking = searchInp.value.trim();
    console.log('searching for:', asking); 
    if (!asking) return;

    intoPoition()

    try {
        const movies = await fetchAllResults(asking);
        displayResults(movies);
    }catch(error){
        console.error(error);

        wrapper.style.display = 'flex';
        results.innerHTML = '<p>Could not load movies. Please try again.</p>';
        scrollLeftBtn.disabled = true;
        scrollRightBtn.disabled = true;
    }
});

function displayResults(movies){
    wrapper.style.display = 'flex';
    results.innerHTML = '';

    if (!Array.isArray(movies) || movies.length === 0){
        results.innerHTML = '<p>No Results found.</p>';
        scrollLeftBtn.disabled = true;
        scrollRightBtn.disabled = true;
        return;
    }

    movies.forEach(movie => {
        const title = movie.title || 'Untitled movie';

        const rating = Number.isFinite(movie.vote_average) ? movie.vote_average.toFixed(1) : 'N/A';

        const posterUrl = movie.poster_path !== 'N/A' ? `https://image.tmdb.org/t/p/w500${movie.poster_path}` : 'https://placehold.co/300x445?text=No+Poster';

        const card = document.createElement('div');

        const year = movie.release_date ? movie.release_date.slice(0,4) : 'Year unknown';

        card.classList.add('movie-card');
        card.innerHTML = `
            <img src ="${posterUrl}" alt="${title}" onerror="this.onerror=null; this.src='https://placehold.co/300x445?text=No+Poster';">
            <div class="info">
                <h3>${title}</h3>
                <div class="meta-row">
                    <span class="rating">★ ${rating}</span>
                    <span>${year}</span>
                </div>
                <a class="view-more" href="https://www.themoviedb.org/movie/${movie.id}" target="_blank" rel="noopener noreferrer">View on IMDB</a>
            </div>
        `;
        results.appendChild(card)
    })
    updateScrollButtons();
}

const TMDB_KEY = 'de8cfcea7aa389d6a35465507ab180b4';

async function fetchAllResults(query) {
    const params = new URLSearchParams({
        api_key: TMDB_KEY,
        query,
        page: '1'
    });

    const firstData = await getJson(`https://api.themoviedb.org/3/search/movie?${params}`);

    searchCount(firstData.total_results);

    const totalPages = Math.min(firstData.total_pages || 1,3);
    let allMovies = firstData.results || [];

    const remainingRequests = [];

    for (let page = 2; page <= totalPages; page++){
        const pageParams = new URLSearchParams({
            api_key: TMDB_KEY,
            query,
            page: String(page)
        });

        remainingRequests.push(getJson(`https://api.themoviedb.org/3/search/movie?${pageParams}`));
    };

    const remainingPages = await Promise.all(remainingRequests);

    remainingPages.forEach((pageData) => {
        allMovies = allMovies.concat(pageData.results || []);
    });

    return allMovies;
}

function updateScrollButtons(){
    const atStart = results.scrollLeft === 0;
    const atEnd = results.scrollLeft >= (results.scrollWidth - results.clientWidth);
    console.log('atStart:', atStart, 'atEnd:', atEnd)
    scrollLeftBtn.disabled = atStart;
    scrollRightBtn.disabled = atEnd;
}

results.addEventListener('scroll', updateScrollButtons);

scrollRightBtn.addEventListener('click', () => {
    console.log('right button clicked');
    results.scrollBy({
        left: 900,
        behavior: 'smooth'
    })
})

scrollLeftBtn.addEventListener('click', () => {
    console.log('left button clicked');
    results.scrollBy({
        left: -900,
        behavior: 'smooth'
    })
})

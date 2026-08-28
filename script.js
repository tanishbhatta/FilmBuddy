const headline = document.querySelector('.start');
const titleText = document.querySelector('.title h1');
const searchBox = document.querySelector('.search-box');
const frontText = document.querySelector('.front-text');
const bottomText = document.querySelector('.bottom-text');
const backgroundImg = document.querySelector('.bgImg');
const searchInp = document.getElementById('search-input');
const form = document.getElementById('search-form');
const results = document.getElementById('results');

headline.addEventListener('animationend', () => {
    headline.style.display = 'none';
    titleText.classList.add('run');
    searchBox.classList.add('run');
    frontText.classList.add('run');
    bottomText.classList.add('run');
    backgroundImg.classList.add('animBg');
})

function intoPoition(){
    searchBox.style.top = '12%';
    frontText.classList.add('hide');
    bottomText.classList.add('hide');
}

form.addEventListener('submit', async (e) => {
    console.log('form submitted');
    e.preventDefault();
    intoPoition()

    const asking = searchInp.value.trim();
    console.log('searching for:', asking); 
    if (!asking) return;

    const res = await fetch(`https://www.omdbapi.com/?apikey=a9e6ae91&s=${asking}`);
    const data = await res.json();
    console.log('API response:', data);

    const movies = await fetchAllResults(asking);
    displayResults(movies);
})

function displayResults(movies){
    results.classList.remove('hidden');
    results.innerHTML = '';

    if (!movies){
        results.innerHTML = '<p>No Results found.</p>';
        return;
    }

    movies.forEach(movie => {
        const card = document.createElement('div');
        card.classList.add('movie-card');
        card.innerHTML = `
            <img src ="${movie.Poster}" alt="${movie.Title}">
            <h3>${movie.Title}</h3>
            <p>${movie.Year}</p>
        `;
        results.appendChild(card)
    })
}

async function fetchAllResults(asking) {
    let allMovies = [];
    let page = 1;
    let totalResults = Infinity;

    while (allMovies.length < totalResults) {
        const res = await fetch(`https://www.omdbapi.com/?apikey=a9e6ae91&s=${asking}&page=${page}`);
        const data = await res.json();

        if (data.Response === 'False') break;
        allMovies = allMovies.concat(data.Search);

        totalResults = parseInt(data.totalResults);
        page++;
        
    }
    return allMovies
}
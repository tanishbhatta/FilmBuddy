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
    document.body.classList.add('result-ground');
    backgroundImg.classList.add('bgEnd');
}

form.addEventListener('submit', async (e) => {
    console.log('form submitted');
    e.preventDefault();
    intoPoition()

    const asking = searchInp.value.trim();
    console.log('searching for:', asking); 
    if (!asking) return;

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
        const posterUrl = movie.Poster !== 'N/A' ? movie.Poster : 'https://placehold.co/300x445?text=No+Poster';
        const card = document.createElement('div');
        card.classList.add('movie-card');
        card.innerHTML = `
            <img src ="${posterUrl}" alt="${movie.Title}" onerror="this.onerror=null; this.src='https://placehold.co/300x445?text=No+Poster';">
            <h3>${movie.Title}</h3>
            <p>${movie.Year}</p>
        `;
        results.appendChild(card)
    })
}

async function fetchAllResults(query) {
    const firstRes = await fetch(`https://www.omdbapi.com/?apikey=a9e6ae91&s=${query}&page=1`);
    const firstData = await firstRes.json();

    let allMovies = firstData.Search;

    const totalResults = parseInt(firstData.totalResults);
    const totalPages = Math.ceil(totalResults / 10);

    const pagePromises = [];
    for (let page = 2; page <= totalPages; page++){
        pagePromises.push(
            fetch(`https://www.omdbapi.com/?apikey=a9e6ae91&s=${query}&page=${page}`).then(res => res.json())
        );
    };
    const remainingPages = await Promise.all(pagePromises);
    remainingPages.forEach(data => {
        if (data.Response !== 'False'){
            allMovies = allMovies.concat(data.Search);
        }
    });
    return allMovies;
}
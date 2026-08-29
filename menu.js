const searchInp = document.getElementById('search-input');
const form = document.getElementById('search-form');
const searchResult = document.getElementById('search-results');
const backLink = document.getElementById('back-link');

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

    const movies = await fetchAllResults(asking);
    displayResults(movies);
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
const headline = document.querySelector('.start');
const titleText = document.querySelector('.title h1');
const searchBox = document.querySelector('.search-box');

headline.addEventListener('animationend', () => {
    headline.style.display = 'none';
    titleText.classList.add('run');
    searchBox.classList.add('run');
})
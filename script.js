const API_KEY = '5b8edad118bea8230b69570041b6e579';
const BASE_URL = 'https://api.themoviedb.org/3';
const IMG_BASE = 'https://image.tmdb.org/t/p/w500';
const IMG_PLACEHOLDER = 'https://upload.wikimedia.org/wikipedia/commons/a/a3/Image-not-found.png?utm_source=commons.wikimedia.org&utm_campaign=index&utm_content=original';

const container = document.querySelector('.movies-grid')
const form = document.querySelector('.search')
const input = document.querySelector('.search-input')
const title = document.querySelector('.seaction-title')
const toggleBtn = document.querySelector('.btn-watchlist-toggle')
const counter = document.querySelector('.counter')

let watchlist = JSON.parse(localStorage.getItem('watchlist')) || []
let currentMovies = []
let currentMode = 'browse' 

function saveWatchlist() {
    localStorage.setItem('watchlist', JSON.stringify(watchlist))
}

function isInWatchlist(movieId) {
    return watchlist.some((movie) => movie.id == movieId)
}

function toggleWatchlist(movie) {
    if (isInWatchlist(movie.id)) {
        watchlist = watchlist.filter((m) => {
            return m.id !== movie.id
        })
    } else {
        watchlist.push(movie)
    }
    saveWatchlist()
    updateCounter()
}

function updateCounter() {
    counter.innerHTML = watchlist.length
}



async function fetchMovies(url) {
    const response = await fetch(url)
    if (!response.ok) {
        throw new Error(`Помилка сервера: ${response.status}`)
    }
    const data = await response.json()
    return data.results

}

function showLoading() {
    container.innerHTML = '<p class="status">Завантаження</p>'
}
function showEmpty() {
    container.innerHTML = '<p class="status">За вашим запитом нічого не знайдено</p>'
}
function showError(message) {
    container.innerHTML = `<p class="status status--error">${message}</p>`
} 

function renderMovies(movies) {
    currentMovies = movies
    if (movies.length == 0) {
        if (currentMode == 'watchlist') {
            container.innerHTML = 'Ваш список порожній'
        } else[
            showEmpty()
        ]
        return
    }
    let tags = movies.map((movie) => {
        const year = movie.release_date ? movie.release_date.slice(0, 4) : 'Рік невідомий'
        const poster = movie.poster_path ?  `${IMG_BASE}${movie.poster_path}` : IMG_PLACEHOLDER
        const rating = movie.vote_average ? movie.vote_average.toFixed(1) : '--'
        return `<div class="movie-card" data-id="${movie.id}">
                    <img class="movie-card__poster" src="${poster}">
                    <h3 class="movie-card__title">${movie.title}</h3>
                    <p class="movie-card__year">${year}</p>
                    <p class="movie-card__rating">${rating}</p>
                    <button class="btn-watchlist ${isInWatchlist(movie.id) ? 'btn-watchlist--active' : ''}">${isInWatchlist(movie.id) ? 'У списку' : 'Хочу подивитись'}</button>
                </div>`
    })
    container.innerHTML = tags.join('')
}

async function getPopular() {
    showLoading()
    try {
        let link = `${BASE_URL}/movie/popular?api_key=${API_KEY}&language=uk-UA`
        let films = await fetchMovies(link)
        renderMovies(films)
    } catch (error) {
        showError('Не вдалося завантажити фільми')
    }
}

async function searchMovies(name) {
    title.innerHTML = `Результат пошуку: ${name}`
    showLoading()
    try {
        let link = `${BASE_URL}/search/movie?api_key=${API_KEY}&query=${encodeURIComponent(name)}&language=uk-UA&page=1`
        let films = await fetchMovies(link)
        renderMovies(films)
    } catch (error) {
       showError('Помилка під час пошуку') 
    }
}

form.addEventListener('submit', (event) => {
    event.preventDefault()
    if (!input.value.trim()) {
        return
    }
    searchMovies(input.value.trim())
    
})

container.addEventListener('click', (e) => {
    const btn = e.target.closest('.btn-watchlist')
    if (!btn) return

    const card = btn.closest('.movie-card')
    const movieId = +card.dataset.id
    const movie = currentMovies.find((m) => m.id === movieId) || watchlist.find((m) => m.id === movieId)
    if (!movie) return

    toggleWatchlist(movie)
    updateCounter()

    if (currentMode == 'watchlist') {
        renderMovies(watchlist)
    } else {
        renderMovies(currentMovies)
    }
})

toggleBtn.addEventListener('click', () => {
    if (currentMode == 'watchlist') {
        currentMode = 'browse'
        toggleBtn.innerHTML = `Мій список <span class="counter">${watchlist.length}</span>`
        toggleBtn.classList.remove('btn-watchlit-toggle-active')
        title.innerHTML = 'Популярні фільми'
        getPopular()
    } else {
        currentMode = 'watchlist'
        toggleBtn.innerHTML = 'Популярні'
        toggleBtn.classList.add('btn-watchlit-toggle-active')
        title.innerHTML = `Мій список <span class="counter">${watchlist.length}</span>`
        renderMovies(watchlist)
    }
})
getPopular()
updateCounter()
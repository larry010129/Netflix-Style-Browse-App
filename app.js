// grab the elements we need from the page
const hero = document.getElementById("hero");
const searchInput = document.getElementById("search");
const genreSelect = document.getElementById("genreSelect");
const genreRows = document.getElementById("genreRows");
const myListRow = document.getElementById("myListRow");
const myListCards = document.getElementById("myListCards");
const noResults = document.getElementById("noResults");
const popUp = document.getElementById("pop");
const view = document.getElementById("view");

let movies = [];      // filled in after fetch
let genres = [];      // built from the data, not typed in
let current = null;   // the movie that is open in the modal

// make sure My List exists in localStorage (same idea as the Week 12 cart)
if (!localStorage.getItem("myList")) {
    localStorage.setItem("myList", "[]");
}

//1. load the JSON with fetch
async function getMovies() {
    const response = await fetch("movies-1.json");

    if (!response.ok) {
        console.log("It Broke");
        return [];
    }

    const data = await response.json();
    return data.movies;
}

// same helper we used in Week 11 for searching
function convertString(str) {
    return str.toLowerCase().replaceAll(" ", "");
}

//build one title card
function renderCard(movie) {
    const ele = document.createElement("div");
    ele.className = "card";

    const img = document.createElement("img");
    img.src = movie.poster;
    img.alt = movie.title;

    const name = document.createElement("p");
    name.innerHTML = movie.title;

    ele.appendChild(img);
    ele.appendChild(name);

    ele.addEventListener("click", () => popAppear(movie));

    return ele;
}

//2. genre rows (genres come from the data)
function getGenres(list) {
    const found = [];
    list.forEach(movie => {
        if (!found.includes(movie.genre)) {
            found.push(movie.genre);
        }
    });
    return found;
}

function fillGenreSelect() {
    genres.forEach(genre => {
        const option = document.createElement("option");
        option.value = genre;
        option.innerHTML = genre;
        genreSelect.appendChild(option);
    });
}

function renderRows(list) {
    genreRows.innerHTML = "";
    let rowsShown = 0;

    genres.forEach(genre => {
        const genreMovies = list.filter(movie => movie.genre === genre);

        // 4. hide rows that have no matches
        if (genreMovies.length === 0) {
            return;
        }

        const row = document.createElement("section");

        const title = document.createElement("h3");
        title.innerHTML = genre;

        const cards = document.createElement("div");
        cards.className = "cards";

        genreMovies.forEach(movie => {
            cards.appendChild(renderCard(movie));
        });

        row.appendChild(title);
        row.appendChild(cards);
        genreRows.appendChild(row);
        rowsShown = rowsShown + 1;
    });

    // 5. message when nothing matches
    if (rowsShown === 0) {
        noResults.style.display = "block";
    } else {
        noResults.style.display = "none";
    }
}

//4 + 5. search and genre filter working together
function applyFilters() {
    const searchValue = convertString(searchInput.value);
    const genre = genreSelect.value;

    const results = movies.filter(movie => {
        const matchesSearch = convertString(movie.title).includes(searchValue);
        const matchesGenre = genre === "all" || movie.genre === genre;
        return matchesSearch && matchesGenre;
    });

    renderRows(results);
}

searchInput.addEventListener("input", applyFilters);
genreSelect.addEventListener("change", applyFilters);

//3. one reusable details modal
function popAppear(movie) {
    current = movie;
    popUp.style.display = "flex";
    view.innerHTML = "";

    const closeButton = document.createElement("button");
    closeButton.id = "closeButton";
    closeButton.innerHTML = "X";

    const poster = document.createElement("img");
    poster.id = "popPoster";
    poster.src = movie.poster;
    poster.alt = movie.title;

    const info = document.createElement("div");

    const title = document.createElement("h2");
    title.innerHTML = movie.title;

    const meta = document.createElement("p");
    meta.innerHTML = movie.year + " &bull; " + movie.genre;

    const desc = document.createElement("p");
    desc.innerHTML = movie.description;

    let castText = "";
    movie.cast.forEach((actor, idx) => {
        if (idx > 0) {
            castText = castText + ", ";
        }
        castText = castText + actor;
    });

    const cast = document.createElement("p");
    cast.innerHTML = "Cast: " + castText;

    const listButton = document.createElement("button");
    listButton.id = "listButton";
    listButton.addEventListener("click", toggleMyList);

    info.appendChild(title);
    info.appendChild(meta);
    info.appendChild(desc);
    info.appendChild(cast);
    info.appendChild(listButton);

    view.appendChild(closeButton);
    view.appendChild(poster);
    view.appendChild(info);

    updateListButton();
}

function popClose() {
    popUp.style.display = "none";
    current = null;
}

// close only when clicking the dark background or the X button
popUp.addEventListener("click", (event) => {
    if (event.target.id === "pop" || event.target.id === "closeButton") {
        popClose();
    }
});

//6. My List saved in localStorage
function getMyList() {
    return JSON.parse(localStorage.getItem("myList"));
}

function isSaved(movie) {
    return getMyList().includes(movie.title);
}

function updateListButton() {
    const listButton = document.getElementById("listButton");
    if (isSaved(current)) {
        listButton.innerHTML = "Remove from My List";
    } else {
        listButton.innerHTML = "Add to My List";
    }
}

function toggleMyList() {
    const myList = getMyList();

    if (isSaved(current)) {
        myList.splice(myList.indexOf(current.title), 1);
    } else {
        myList.push(current.title);
    }

    localStorage.setItem("myList", JSON.stringify(myList));
    updateListButton();
    renderMyList();
}

function renderMyList() {
    myListCards.innerHTML = "";
    const myList = getMyList();

    // hide the row when the list is empty
    if (myList.length === 0) {
        myListRow.style.display = "none";
        return;
    }

    myListRow.style.display = "block";

    const saved = movies.filter(movie => myList.includes(movie.title));
    saved.forEach(movie => {
        myListCards.appendChild(renderCard(movie));
    });
}

//7. hero banner
function renderHero(movie) {
    hero.innerHTML = "";

    const info = document.createElement("div");
    info.id = "heroInfo";

    const tag = document.createElement("p");
    tag.id = "heroTag";
    tag.innerHTML = "Featured";

    const title = document.createElement("h2");
    title.id = "heroTitle";
    title.innerHTML = movie.title;

    const meta = document.createElement("p");
    meta.innerHTML = movie.year + " &bull; " + movie.genre;

    const desc = document.createElement("p");
    desc.innerHTML = movie.description;

    const button = document.createElement("button");
    button.id = "heroButton";
    button.innerHTML = "More info";
    button.addEventListener("click", () => popAppear(movie));

    info.appendChild(tag);
    info.appendChild(title);
    info.appendChild(meta);
    info.appendChild(desc);
    info.appendChild(button);

    const poster = document.createElement("img");
    poster.id = "heroPoster";
    poster.src = movie.poster;
    poster.alt = movie.title;

    hero.appendChild(info);
    hero.appendChild(poster);
}

//start the app
getMovies().then((data) => {
    movies = data;
    genres = getGenres(movies);

    fillGenreSelect();
    if (movies.length > 0) {
        renderHero(movies[0]);
    }
    renderMyList();
    renderRows(movies);
});

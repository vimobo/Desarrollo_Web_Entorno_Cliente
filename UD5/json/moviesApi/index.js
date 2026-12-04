import { apiKey } from "./apiKey.js";


let content = "";
let pageCount = 2;
let isFull = false;
let filter = "";
let favorites = JSON.parse(localStorage.getItem("favorites") || "[]");
localStorage.setItem("favorites", JSON.stringify(favorites));


let moviesDiv = document.getElementById("movies");

function deleteMovies() {
    moviesDiv.innerHTML = "";
}

function printMovies(movies) {

    movies['Search'].forEach(movie => {

        printMovie(movie);
    });
}

function printMovie(movie) {
    let card = document.createElement("div");
    card.classList.add("card");

    let movieImg = document.createElement("img");
    movieImg.src = movie.Poster;
    movieImg.className = "poster";

    movieImg.onerror = () => {

        movieImg.src = "./notfound.svg";
        let noImgTitle = document.createElement("p");
        noImgTitle.textContent = movie.Title;
        noImgTitle.className = "noImgTitle";
        card.appendChild(noImgTitle);
    }

    let favButton = document.createElement("img");
    favButton.className = "favButton";
    favButton.src = "https://images.icon-icons.com/1380/PNG/512/emblemfavorite_93504.png";

    card.appendChild(favButton)

    card.appendChild(movieImg)
    card.id = movie.Title;
    moviesDiv.appendChild(card);

    if (favorites.indexOf(movie.Title) != -1)
        invertFavColor(favButton);
        
    console.log(favorites.indexOf(movie.Title))
    console.log(favorites);
    console.log(movie.Title);

}

function serachMovies() {
    content = document.getElementById("search").value;
    pageCount = 2;
    isFull = false;
    searching = true;

    if(content.length < 3)
        return;


    showPreload();
    fetch("https://www.omdbapi.com/?i=tt3896198&s=" + content + "=&apikey=" + apiKey + filter)
        .then(data => data.json())
        .then(data => {

            deleteMovies();
            hidePreload();

            document.getElementById("totalResultsP").textContent = data.totalResults + " Results";

            printMovies(data);
        })
        .finally(() => {
            searching = false;
        });
}

function searchMoreInfo(omdbId) {
    fetch("https://www.omdbapi.com/?i=tt3896198&s=" + content + "=&apikey=" + apiKey + filter)
        .then(data => data.json())
        .then(data => {
            deleteMovies();
            printMovies(data);
        });
}


function printDetails(data) {
    document.getElementById("titleMoreInfo").textContent = data.Title;
    document.getElementById("yearMoreInfo").textContent = data.Year;
    document.getElementById("ratedMoreInfo").textContent = data.Rated;
    document.getElementById("actorsMoreInfo").textContent = data.Actors;
    document.getElementById("AwardsMoreInfo").textContent = data.Awards;
    document.getElementById("metascoreMoreInfo").textContent = data.Metascore;
    document.getElementById("plotMoreInfo").textContent = data.Plot;

    document.getElementById("moreInfo").style.display = "block";
}

document.getElementById("submit").addEventListener("click", () => {
    serachMovies();
})

document.getElementById("movies").addEventListener("click", (event) => {

    if (event.target.className == "poster") {

        let target = event.target;
        let card = target.closest(".card");

        fetch("https://www.omdbapi.com/?i=tt3896198&t=" + card.id + "=&apikey=" + apiKey + filter)
            .then(data => data.json())
            .then(data => {
                printDetails(data);
            });
    }
})

document.getElementById("closeInfo").addEventListener("click", () => {
    document.getElementById("moreInfo").style.display = "none";
})


const preload = document.getElementById("preload");

function showPreload() {
    preload.style.display = "block";
}

function hidePreload() {
    preload.style.display = "none";
}

let searching = false;

window.addEventListener("scroll", () => {

    const scrollTop = window.scrollY;
    const windowHeight = window.innerHeight;
    const documentHeight = document.documentElement.scrollHeight;

    if (scrollTop + windowHeight >= documentHeight - 50 
        && !searching && !isFull 
        && document.getElementById("favoritesFilter").style.backgroundColor != "green") {
        searching = true;
        showPreload();
        fetch("https://www.omdbapi.com/?i=tt3896198&s=" + content + "=&apikey=" + apiKey + "&page=" + pageCount + filter)
            .then(data => data.json())
            .then(data => {
                if (data.Search) {
                    pageCount++;
                    printMovies(data);
                } else {
                    isFull = true;
                }
            })
            .finally(() => {
                hidePreload();
                searching = false;
            })
    }
});


function applyFilters(target) {

    if (filter.indexOf(target.textContent) != -1) {

        changeColorWhite(target);
        filter = "";
        serachMovies();
        return;
    }

    filter = "&type=";
    filter += document.getElementById(target.id).textContent;

    changeColorGreen(target)
    serachMovies();
}

function changeColorGreen(target) {
    target.style.backgroundColor = "green";
}

function changeColorWhite(target) {
    target.style.backgroundColor = "";
}

document.getElementById("filterDiv").addEventListener("click", (e) => {

    let childs = document.getElementById("filterDiv").children;


    if (e.target.id == "favoritesFilter" && e.target.style.backgroundColor == "green") {
        serachMovies();
        changeColorWhite(e.target);
        return;
    }
    else if (e.target.id == "favoritesFilter") {
        printFavorites();
        changeColorGreen(e.target);
        return;
       
    }

    Array.from(childs).forEach(child => changeColorWhite(child));


    if (e.target.id != "filterDiv")
        applyFilters(e.target);
});

document.getElementById("search").addEventListener("keyup", (e) => {

    if (e.target.value.length > 3) {
        serachMovies();
    }
});


function saveFavorite(id) {

    //onsole.log(favorites);
    let jsonId = id;
    favorites = JSON.parse(localStorage.getItem("favorites"));
    
    if (favorites.indexOf(jsonId) == -1) {
        favorites.push(jsonId);
    }
    else {
        favorites.splice(favorites.indexOf(jsonId), 1);
    }


    localStorage.setItem("favorites", JSON.stringify(favorites));
}


document.getElementById("movies").addEventListener("click", (e) => {

    if (e.target.className == "favButton") {
        invertFavColor(e.target)
        let card = e.target.closest(".card");
        saveFavorite(card.id);
    }
})

function printFavorites() {

    deleteMovies();
    favorites = JSON.parse(localStorage.getItem("favorites"));
    console.log(favorites)
    favorites.forEach(fav => {

        fetch("https://www.omdbapi.com/?i=tt3896198" + "=&apikey=" + apiKey + "&t=" + fav)
            .then(data => data.json())
            .then(data => {
                console.log(data);
                printMovie(data);
            });
    })

    document.getElementById("totalResultsP").textContent = favorites.length + " Results"
    
}


function invertFavColor(target) {
    if (target.style.filter != "invert(100%)")
        target.style.filter = "invert(100%)"
    else
        target.style.filter = "invert(0%)"
}
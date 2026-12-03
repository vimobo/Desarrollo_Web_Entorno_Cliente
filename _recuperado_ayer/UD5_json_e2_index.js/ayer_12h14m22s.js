import { apiKey } from "./apiKey.js";


let content = "";
let pageCount = 2;
let isFull = false;
let filter = "";

let moviesDiv = document.getElementById("movies");

function deleteMovies() {
    moviesDiv.innerHTML = "";
}

function printMovies(movies) {

    movies['Search'].forEach(movie => {
        let card = document.createElement("div");
        card.classList.add("card");

        let movieImg = document.createElement("img");
        movieImg.src = movie.Poster;
        movieImg.onerror = () => {

            movieImg.src = "https://i.pinimg.com/736x/f3/0f/0c/f30f0cabd564ed9cb848c9b416fd9c07.jpg";
            noImgTitle = document.createElement("p").textContent;
            noImgTitle = movie.title;
            noImgTitle.className = "noImgTitle";
            card.appendChild(noImgTitle);
        }
        

        card.appendChild(movieImg);

        let description = document.createElement("div");

        let title = document.createElement("p");
        description.appendChild(title);

        card.id = movie.Title;
        card.appendChild(description);

        moviesDiv.appendChild(card);
    });
}


function serachMovies() {
    content = document.getElementById("search").value;

    

    showPreload();
    fetch("https://www.omdbapi.com/?i=tt3896198&s=" + content + "=&apikey=" + apiKey + filter)
        .then(data => data.json())
        .then(data => {
            deleteMovies();
            hidePreload();
            printMovies(data);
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
    let target = event.target;
    let card = target.closest(".card");

    fetch("https://www.omdbapi.com/?i=tt3896198&t=" + card.id + "=&apikey=" + apiKey + filter)
        .then(data => data.json())
        .then(data => {
            printDetails(data);
        });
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

    if (scrollTop + windowHeight >= documentHeight - 200 && !searching) {
        searching = true;
        fetch("https://www.omdbapi.com/?i=tt3896198&s=" + content + "=&apikey=" + apiKey + "&page=" + pageCount +  filter)
            .then(showPreload())
            .then(data => data.json())
            .then(data => {
                pageCount++;
                printMovies(data);
                hidePreload();
                searching = false;
            })
    }
});


function applyFilters(target) {

    if(filter.indexOf(target.textContent) != -1){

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
    target.style.backgroundColor = "white";
}

document.getElementById("filterDiv").addEventListener("click", (e) => {

    let childs = document.getElementById("filterDiv").children;

    Array.from(childs).forEach(child => changeColorWhite(child));

    if(e.target.id != "filterDiv" )
        applyFilters(e.target);
});

document.getElementById("search").addEventListener("keyup", (e) => {

    if(e.target.value.length > 3){
        serachMovies();
    }
});
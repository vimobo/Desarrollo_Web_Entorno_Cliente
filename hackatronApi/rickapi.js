//puto el que lo lee
let search = "";
let rickList = document.getElementById("rickList");
let searchButton = document.getElementById("searchButton");
let searchBar = document.getElementById("searchBar");
let results = document.getElementById("results");
let episodes = document.getElementById("episodes");
let nombreDetalle = document.getElementById("nombreDetalle");
let detalle = document.getElementById("detalle");

function createCard(card) {


    let div = document.createElement("div");
    div.className = "card";
    div.id = card.id;

    img = document.createElement("img");
    img.className = "cardImg";

    img.src = card.image

    h3 = document.createElement("h3");
    h3.textContent = card.name;

    span = document.createElement("span");
    span.textContet = card.status;
    span.className = card.status

    p1 = document.createElement("p");
    p1.textContent = "Gender: " + card.gender;

    p2 = document.createElement("p");
    p2.textContent = "Gender: " + card.species;

    div.appendChild(img);
    div.appendChild(h3);
    div.appendChild(span);
    div.appendChild(p1);
    div.appendChild(p2);


    rickList.appendChild(div);
}

function searchFn() {


    search = document.getElementById("searchBar").value;
    rickList.innerHTML = "";

    if (search.length > 3) {


        fetch("https://rickandmortyapi.com/api/character/?name=" + search)
            .then(data => data.json())
            .then(data => {

                results.textContent = data["info"].count + " RickResults";

                data['results'].forEach(card => {
                    createCard(card);
                });
            })
    }
}

function imprimirDetalle(id) {


    fetch("https://rickandmortyapi.com/api/character/" + id)
        .then(data => data.json())
        .then(data => {
            document.getElementById("speciesD").textContent =
                nombreDetalle.textContent = data.name;
            let episodesArray = data.episode;
            episodesArray.forEach(episode => {
                let p = document.createElement("p");
                p.textContent = episode;
                episodes.appendChild(p);
            });
        })


}

searchButton.addEventListener("click", (e) => {
    searchFn();
})

searchBar.addEventListener("keyup", (e) => {
    if (searchBar.value.length > 3)
        searchFn();
})

rickList.addEventListener("click", (e) => {
    if (e.target == rickList)
        return

    if (detalle.style.display != "block")
        detalle.style.display = "block";
    else
        detalle.style.display = "none";


    imprimirDetalle(e.target.id)
})

document.getElementById("closeDetalle").addEventListener("click", (e) => {

    detalle.style.display = "none";

})
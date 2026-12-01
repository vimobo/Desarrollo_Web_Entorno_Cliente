

function createPuzle() {

    let pieceArray = [];

    const board = document.createElement("div");
    board.id = "puzleBoard";


    document.body.appendChild(board);
    console.log("hola")
    for (let i = 0; i < 16; i++) {
        const piece = document.createElement("div");

        piece.id = "piece" + i;
        piece.className = "piece";

        const p = document.createElement("p");
        p.textContent = i;
        piece.appendChild(p);

        pieceArray.push(piece);
    }

    shuffle(pieceArray);
    setGrid(pieceArray);
    pieceArray.map(piece => board.appendChild(piece));
}


function shuffle(array) {
    let currentIndex = array.length;

    // While there remain elements to shuffle...
    while (currentIndex != 0) {

        // Pick a remaining element...
        let randomIndex = Math.floor(Math.random() * currentIndex);
        currentIndex--;

        // And swap it with the current element.
        [array[currentIndex], array[randomIndex]] = [
            array[randomIndex], array[currentIndex]];
    }
}

function setGrid(array) {

    let counter = 0;

    for (let i = 0; i < 4; i++) {
        for (let j = 0; j < 4; j++) {
            array[counter].style.gridRow = i + 1;
            array[counter].style.gridColumn = j + 1;
            counter++;
        }
    }
}

createPuzle();

const emptyPiece = document.getElementById("piece0");
const board = document.getElementById("puzleBoard");

board.addEventListener("click", (e) => {

    if (e.target.className == "piece") {
        const eCol = e.target.style.gridColumn;
        const eRow = e.target.style.gridRow;

        if (findEmpty(eRow, eCol)) {
            e.target.style.gridColumn = emptyPiece.style.gridColumn;
            e.target.style.gridRow = emptyPiece.style.gridRow;

            emptyPiece.style.gridColumn = eCol;
            emptyPiece.style.gridRow = eRow;
        }
    }

    if (checkSolved())
        document.getElementById("won").style.display = "block";
    
})


function findEmpty(row, col) {


    const emptyPieceCol = emptyPiece.style.gridColumn;
    const emptyPieceRow = emptyPiece.style.gridRow;

    const colSubt = Math.abs(emptyPieceCol - col);
    const rowSubt = Math.abs(emptyPieceRow - row);

    console.log(colSubt + rowSubt);
    console.log("row " + rowSubt);
    console.log("col " + colSubt);

    return colSubt + rowSubt === 1;

}

function checkSolved() {
    let solved = true;

    const array = document.querySelectorAll(".piece");

    for (let i = 0; i < 16; i++) {
        const piece = array[i];
        const number = Number(piece.id.substring(5));
        // La pieza n debe estar en la fila n / 4 y en la columna n % 4
        if (parseInt(piece.style.gridRow) !== Math.floor(number / 4) + 1 ||
            parseInt(piece.style.gridColumn) !== number % 4 + 1)
            solved = false;

    }
    return solved;
}
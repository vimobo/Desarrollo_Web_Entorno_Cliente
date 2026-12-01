

const restaurantes = [
    {
        "nombre": "El pescado",
        "direccion": "calle 12",
        "web": "www.web.com",
        "imagenes": [
            "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR6CJeaY0Rs5m75EVZWLRz416xrdf5JHg1F2E8D931uLQ&s",
            "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR6CJeaY0Rs5m75EVZWLRz416xrdf5JHg1F2E8D931uLQ&s"
        ]
    },
    {
        "nombre": "Tacos",
        "direccion": "calle 52",
        "web": "www.webtacos.com",
        "imagenes": [
            "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR6CJeaY0Rs5m75EVZWLRz416xrdf5JHg1F2E8D931uLQ&s",
            "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR6CJeaY0Rs5m75EVZWLRz416xrdf5JHg1F2E8D931uLQ&s"
        ]
    },
    {
        "nombre": "Tapas Juan",
        "direccion": "calle 120",
        "web": "www.webJuan.com",
        "imagenes": [
            "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR6CJeaY0Rs5m75EVZWLRz416xrdf5JHg1F2E8D931uLQ&s",
            "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR6CJeaY0Rs5m75EVZWLRz416xrdf5JHg1F2E8D931uLQ&s"
        ]
    },
]

function ejercicio1() {


    const tablaRestaurante = document.createElement("table");
    tablaRestaurante.id = "tablaRestaurante";

    const th = document.createElement("th");

    th.textContent = "Examen Vicenç"
    tablaRestaurante.appendChild(th);

    restaurantes.forEach(restaurante => {

        tr = document.createElement("tr");

        nombreTd = document.createElement("td")
        nombre = document.createElement("p");
        nombre.textContent = restaurante.nombre;
        nombreTd.appendChild(nombre);
        tr.appendChild(nombreTd);


        direccionTd = document.createElement("td");
        direccion = document.createElement("p");
        direccion.textContent = restaurante.direccion;
        direccionTd.appendChild(direccion);
        tr.appendChild(direccionTd);


        webTd = document.createElement("td");
        web = document.createElement("a");
        web.href = restaurante.web;
        web.textContent = restaurante.web;
        web.target = "blank";
        webTd.appendChild(web);
        tr.appendChild(webTd);


        imagenTd = document.createElement("td");

        restaurante.imagenes.forEach(img => {
            imagen = document.createElement("img");
            imagen.src = img;
            imagenTd.appendChild(imagen);
        })

        tr.appendChild(imagenTd);
        tablaRestaurante.appendChild(tr);

        document.body.appendChild(tablaRestaurante);
    });
}


function ejercicio2(nombreInput, direccionInput, webInput, idTabla) {

    const tabla = document.getElementById(idTabla);

    tr = document.createElement("tr");

    nombreTd = document.createElement("td")
    nombre = document.createElement("p");
    nombre.textContent = nombreInput;
    nombreTd.appendChild(nombre);
    tr.appendChild(nombreTd);


    direccionTd = document.createElement("td");
    direccion = document.createElement("p");
    direccion.textContent = direccionInput;
    direccionTd.appendChild(direccion);
    tr.appendChild(direccionTd);


    webTd = document.createElement("td");
    web = document.createElement("a");
    web.href = webInput;
    web.textContent = webInput;
    web.target = "blank";
    webTd.appendChild(web);
    tr.appendChild(webTd);


    imagenTd = document.createElement("td");

    imagen = document.createElement("img");
    imagen.alt = "img no disponible";
    imagenTd.appendChild(imagen);

    tr.appendChild(imagenTd);
    const firstTr = tabla.querySelector("tr");
    tabla.insertBefore(tr, firstTr);

}


function ejercicio3(posicion, idTabla) {

    const tabla = document.getElementById(idTabla);

    console.log(tabla.childElementCount);
    if (posicion < tabla.childElementCount && posicion >= 0) {

        const hijoABorrar = tabla.childNodes[posicion + 1];
        console.log(hijoABorrar)
        hijoABorrar.parentNode.removeChild(hijoABorrar);
    }
}


function ejercicio4(texto) {
    return (
        /[!@#$%^&*_]/.test(texto) &&
        /[A-Z]/.test(texto) &&
        /[a-z]/.test(texto) &&
        /^.{12,}$/.test(texto))
}

const lista = ["a", "b", "c", ["d", "f"], "h"];

function ejercicio5(datos, idContenedor) {
    const contenedor = document.getElementById(idContenedor);

    const ol = document.createElement("ol");

    datos.forEach(dato => {

        if (dato.constructor === Array) {

            subOl = document.createElement("ol");

            dato.forEach(subDato => {

                const li = document.createElement("li");
                li.textContent = subDato;
                subOl.appendChild(li);
                ol.lastChild.appendChild(subOl);
            })
        }
        else {
            const li = document.createElement("li");
            li.textContent = dato;
            ol.appendChild(li);
        }
    })

    contenedor.appendChild(ol);
}

ejercicio1();
ejercicio2("juan", "123", "www.1.com", "tablaRestaurante");
ejercicio3(0, "tablaRestaurante");

console.log(ejercicio4("ClaveSegura#1"));
console.log(ejercicio4("clavesegura#1"));
console.log(ejercicio4("ClaveSegura12"));
console.log(ejercicio4("Clave"));

ejercicio5(lista, "lista");
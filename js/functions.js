const mostrarInfoPelicula = (pelicula) => {

    // Recupero el área general en donde se insertarán los datos de las Películas
    const areaGeneral = document.querySelector(".esp-gral");

    // Creo un Article que tendrá dos espacios para meter
    // el poster y los datos de la película
    const espDatosPeli = document.createElement("article");
    espDatosPeli.classList.add("esp-gral__datos-peli");

    const posterEsp = document.createElement("section");
    posterEsp.classList.add("pstr-esp");
    
    const posterPelicula = document.createElement("section");
    posterPelicula.classList.add("poster-area", "srchd-poster");

    const infoPelicula = document.createElement("section");
    infoPelicula.classList.add("info-area","srchd-info");

    // Agrego los espacios al Article; y el Article al Área General
    posterEsp.append(posterPelicula);
    
    espDatosPeli.append(posterEsp);
    espDatosPeli.append(infoPelicula);

    areaGeneral.append(espDatosPeli);
    
    // ********** AQUÍ: AGREGAR LÓGICA PARA USAR LOS DATOS RECUPERADOS

    const poster = document.createElement("img");
    poster.setAttribute("src", `${pelicula.img}`);
    if(poster.getAttribute("src") == "./assets/img-no-disponible.jpg"){
        poster.classList.add("sin-poster");
    }
    posterPelicula.append(poster);

    //Nombre, Genero, Idiomas, Sinopsis
    const nombre = document.createElement("h3");
    nombre.innerText = pelicula.nombre;
    nombre.setAttribute("class", "nombre-pelicula")
    infoPelicula.append(nombre);

    const genero = document.createElement("h5");
    genero.innerText = pelicula.genero;
    genero.setAttribute("class", "genero")
    infoPelicula.append(genero);

    const idioma = document.createElement("h5");
    idioma.innerText = pelicula.idioma;
    idioma.setAttribute("class", "idioma")
    infoPelicula.append(idioma);

    const sinopsis = document.createElement("p");
    const texto = pelicula.sinopsis;
    let textoLimpio;
    if (texto != null) {
        textoLimpio = texto.replace(/<[^>]*>/g, "");
    } else {
        textoLimpio = "";
    }
    sinopsis.innerText = textoLimpio;
    sinopsis.setAttribute("class", "sinopsis")
    infoPelicula.append(sinopsis);

    espDatosPeli.addEventListener("mouseenter", () =>{
        espDatosPeli.style.opacity = ".6"
    })

    espDatosPeli.addEventListener("mouseleave", () =>{
        espDatosPeli.style.opacity = "1"
    })
}

const convertirAObj = (datos) =>{
    const { genres, image, language, name, summary, externals } = datos.data;

        let imgOriginal;
        if (image != null) {
            imgOriginal = image.original;
        }else{
            imgOriginal = "./assets/img-no-disponible.jpg";
        }
            // Validaciones de valores asignados
        const sinDatos = "Sin información";

        const genero = genres != null ? genres : sinDatos;
        const idioma = language != null ? language : sinDatos;
        const nombre = name != null ? name : sinDatos;
        const sinopsis = summary != null ? summary : sinDatos;
        const datosExternos = externals != null ? externals : sinDatos;

        const pelicula = {
            genero: genero,
            img: imgOriginal,
            idioma: idioma,
            nombre: nombre,
            sinopsis: sinopsis,
            ids: datosExternos
        };

        
    return pelicula
}

const procesarPeliculas = (datosPeliculas) => {
    let peliculas = [];

    for (const datos of datosPeliculas) {
        const { genres, image, language, name, summary, externals } = datos.show;

        let imgOriginal;
        if (image != null) {
            imgOriginal = image.original;
        }else{
            imgOriginal = "./assets/img-no-disponible.jpg";
        }
            // Validaciones de valores asignados
        const sinDatos = "Sin información";

        const genero = genres != null ? genres : sinDatos;
        const idioma = language != null ? language : sinDatos;
        const nombre = name != null ? name : sinDatos;
        const sinopsis = summary != null ? summary : sinDatos;
        const datosExternos = externals != null ? externals : sinDatos;

        const pelicula = {
            genero: genero,
            img: imgOriginal,
            idioma: idioma,
            nombre: nombre,
            sinopsis: sinopsis,
            ids: datosExternos
        };

        peliculas.push(pelicula);
    }
    return peliculas;
};

// Crear Función para buscar película por nombre con:
const cargarPeliculas = async (tituloBuscado) => {
    const areaGeneral = document.querySelector(".esp-gral");
    try {
        areaGeneral.innerHTML = "";

        const respuesta = await axios.get(`https://api.tvmaze.com/search/shows?q=${tituloBuscado}`, { params: { limit: 30 } });
        const datosPeliculas = respuesta.data; // = Array
        const peliculasRecuperadas = procesarPeliculas(datosPeliculas);
        for(pelicula of peliculasRecuperadas){
            mostrarInfoPelicula(pelicula);
        }

        mostrarPeliClickeada(peliculasRecuperadas);

    } catch (error) {
        console.log(error);
    }
}

document.getElementById("form-busqueda").addEventListener("submit", (e) => {
    e.preventDefault();

    const tituloBuscado = document.getElementById("input-pelicula").value.trim();
    if(tituloBuscado == null){
        llenarInicio();
    }else{
        cargarPeliculas(tituloBuscado);
    }
});


// ------------- BUSCAR PELÍCULA SELECCIONANDO CON CLICK ------------ 
const mostrarPeliClickeada = (peliculasRecuperadas) =>{
    const peliculasBuscadas = document.querySelectorAll(".esp-gral__datos-peli");
    const areaGeneral = document.querySelector(".esp-gral");
    
    try{
        
        peliculasBuscadas.forEach((peliBusc, index) =>{
            peliBusc.addEventListener("click", async () => {
            // Recuperar ambos valores de ID y hacer un IF-ELSE 
                const peliProcesada = peliculasRecuperadas[index];
                areaGeneral.innerHTML = "";

                const endpoint = peliProcesada.ids.imdb != null  ? `imdb=${peliProcesada.ids.imdb}` : `thetvdb=${peliProcesada.ids.thetvdb}`;

                const respuesta = await axios.get(`https://api.tvmaze.com/lookup/shows?${endpoint}`);
                const peli = convertirAObj(respuesta);
                mostrarInfoPelicula(peli);
            })
        });
        
    }catch(error){
        console.log(error);
    }
}


// ------------- CARGAR INICIO CON POSTERS DE PELÍCULAS ------------ 

const mostrarPostersInicio = (pelicula) => {
    const areaGeneral = document.querySelector(".esp-gral");

    const espDatosPeli = document.createElement("article");
    espDatosPeli.classList.add("esp-gral__datos-peli");

    const posterPelicula = document.createElement("section");
    posterPelicula.classList.add("poster-area");

            // Agrego los espacios al Article; y el Article al Área General    
    espDatosPeli.append(posterPelicula);

    areaGeneral.append(espDatosPeli);

            //LÓGICA PARA USAR LOS DATOS RECUPERADOS

    const poster = document.createElement("img");
    poster.setAttribute("src", `${pelicula.img}`);
    if(poster.getAttribute("src") == "./assets/img-no-disponible.jpg"){
        poster.classList.add("sin-poster");
    }
    posterPelicula.append(poster);
    
    posterPelicula.addEventListener("mouseenter", () =>{
        posterPelicula.style.opacity = ".84"
    })

    posterPelicula.addEventListener("mouseleave", () =>{
        posterPelicula.style.opacity = "1"
    })
}

const llenarInicio = async () => {
    const areaGeneral = document.querySelector(".esp-gral");

    try {
        areaGeneral.innerHTML = "";
        const respuesta = await axios.get(`https://api.tvmaze.com/search/shows?q=z`, { params: { limit: 15 } });
        const datosPeliculas = respuesta.data; // = Array

        const peliculasRecuperadas = procesarPeliculas(datosPeliculas);
        for(pelicula of peliculasRecuperadas){
            mostrarPostersInicio(pelicula);
        }

    } catch (error) {
        console.log(error);
    }
}



// ----------- LLAMADO AL DOM PARA ARRANCAR PÁGINA ----------

// ESTO SE VA A USAR PARA MOSTRAR 60 PELÍCULAS POR DEFAULT
document.addEventListener("DOMContentLoaded", () => {
    llenarInicio();

});
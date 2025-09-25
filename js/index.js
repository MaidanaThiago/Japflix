const API_URL = "https://japceibal.github.io/japflix_api/movies-data.json";
let peliculasData = []; 

const listaDiv = document.getElementById('lista');
const inputBuscar = document.getElementById('inputBuscar');
const btnBuscar = document.getElementById('btnBuscar');

async function obtenerDatos() {
    try {
        const response = await fetch(API_URL);
        if (!response.ok) {
            throw new Error(`Error HTTP: ${response.status}`);
        }
        peliculasData = await response.json();
        console.log("Datos de películas cargados correctamente.");
    } catch (error) {
        console.error("No se pudieron cargar los datos de la API:", error);
        listaDiv.innerHTML = `<li class="list-group-item bg-dark text-danger text-center">Error al cargar la información: ${error.message}</li>`;
    }
}

function generarEstrellas(voteAverage) {
    const rating = voteAverage / 2;
    let htmlEstrellas = '';
    
    for (let i = 1; i <= 5; i++) {
        if (i <= rating) {
            htmlEstrellas += `<i class="fa fa-star text-warning"></i>`;
        } else if (i - 1 < rating && rating < i) {
            htmlEstrellas += `<i class="fa fa-star-half-o text-warning"></i>`;
        } else {
            htmlEstrellas += `<i class="fa fa-star-o text-warning"></i>`;
        }
    }
    return htmlEstrellas;
}

function buscarPeliculas() {
    const termino = inputBuscar.value.toLowerCase().trim();
    listaDiv.innerHTML = ""; 

    if (termino === "") {
        listaDiv.innerHTML = `<li class="list-group-item bg-dark text-muted text-center">Ingresa un término de búsqueda.</li>`;
        return;
    }

    const resultados = peliculasData.filter(pelicula => {
        const coincideTitulo = pelicula.title.toLowerCase().includes(termino);
        const coincideTagline = pelicula.tagline.toLowerCase().includes(termino);
        const coincideOverview = pelicula.overview.toLowerCase().includes(termino);
        
        const coincideGenero = pelicula.genres.some(genero => 
            genero.name.toLowerCase().includes(termino)
        );

        return coincideTitulo || coincideTagline || coincideOverview || coincideGenero;
    });

    if (resultados.length > 0) {
        resultados.forEach(pelicula => {
            const estrellas = generarEstrellas(pelicula.vote_average);
            
            const movieItem = document.createElement('li');
            movieItem.classList.add('list-group-item', 'bg-dark', 'text-light', 'd-flex', 'justify-content-between', 'align-items-center', 'py-3', 'movie-item-clickable');
            movieItem.setAttribute('data-bs-toggle', 'offcanvas');
            movieItem.setAttribute('data-bs-target', '#offcanvasDetalles'); 
            
            movieItem.innerHTML = `
                <div onclick="mostrarDetalles(${pelicula.id})">
                    <h5 class="mb-0">${pelicula.title}</h5>
                    <p class="text-muted small mb-0">${pelicula.tagline}</p>
                </div>
                <div class="text-end">
                    ${estrellas}
                </div>
            `;
            
            movieItem.onclick = () => mostrarDetalles(pelicula.id);

            listaDiv.appendChild(movieItem);
        });
    } else {
        listaDiv.innerHTML = `<li class="list-group-item bg-dark text-warning text-center">No se encontraron películas que coincidan con la búsqueda.</li>`;
    }
}

window.mostrarDetalles = function(peliculaId) {
    const pelicula = peliculasData.find(p => p.id === peliculaId);
    if (!pelicula) return;

    
    document.getElementById('detalleTitulo').textContent = pelicula.title;
    document.getElementById('detalleOverview').textContent = pelicula.overview;
    
    
    const generosTexto = pelicula.genres.map(genero => genero.name).join(' - ');
    document.getElementById('detalleGeneros').textContent = generosTexto;

    
    const detalleExtraUL = document.getElementById('detalleExtra');
    detalleExtraUL.innerHTML = ''; 


    const formatearMoneda = (valor) => new Intl.NumberFormat('en-US', { 
        style: 'currency', 
        currency: 'USD',
        minimumFractionDigits: 0
    }).format(valor);

   
    const year = pelicula.release_date ? pelicula.release_date.substring(0, 4) : 'N/A';

    
    const runtime = pelicula.runtime ? `${pelicula.runtime} mins` : 'N/A';

 
    const budget = pelicula.budget ? formatearMoneda(pelicula.budget) : 'N/A';

   
    const revenue = pelicula.revenue ? formatearMoneda(pelicula.revenue) : 'N/A';
    
    const detallesAdicionales = [
        { label: "Año", value: year },
        { label: "Duración", value: runtime },
        { label: "Presupuesto", value: budget },
        { label: "Ganancia", value: revenue }
    ];

    detallesAdicionales.forEach(detalle => {
        const li = document.createElement('li');
        li.innerHTML = `<span class="dropdown-item-text text-light"><strong>${detalle.label}:</strong> ${detalle.value}</span>`;
        detalleExtraUL.appendChild(li);
    });


    const offcanvas = new bootstrap.Offcanvas(document.getElementById('offcanvasDetalles'));
    offcanvas.show();
}


document.addEventListener('DOMContentLoaded', () => {
    
    obtenerDatos();

    
    btnBuscar.addEventListener('click', buscarPeliculas);

    inputBuscar.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            buscarPeliculas();
        }
    });

    listaDiv.innerHTML = `<li class="list-group-item bg-dark text-muted text-center">Ingresa un término de búsqueda para ver los resultados.</li>`;
});
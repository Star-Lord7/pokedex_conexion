//import { offset } from "process";

const container = document.getElementById('pokemon-container');

//Botones de paginacion
const firstBtn = document.getElementById('first');
const prevBtn = document.getElementById('prev');
const nextBtn = document.getElementById('next');
const lastBtn = document.getElementById('last');

//Filtros
const nameInput = document.getElementById('nameFilter');
const idInput = document.getElementById('idFilter');
const typeSelect = document.getElementById('typeFilter');
const searchBtn = document.getElementById('searchBtn');
const clearBtn = document.getElementById('clearBtn');

let offset = 0;
let totalPokemons = 0;
const limit = 15;

async function getPokemons() {
    try {
        let url = `http://localhost:3000/api/pokemons?offset=${offset}&limit=${limit}`;

        if (nameInput.value.trim()) url += `&name=${nameInput.value.trim().toLowerCase()}`; //Verificamos que 
        if (idInput.value.trim()) url += `&id=${idInput.value.trim()}`;
        if (typeSelect.value) url += `&type=${typeSelect.value}`;

        const res = await fetch(url);
        const data = await res.json();

        if (!data.ok) throw new Error('Error al obtener pokemon');

        totalPokemons = data.total; //Total de pokemons

        container.innerHTML = '';

        data.results.forEach(p => {
            const card = document.createElement('div');
            card.className = 'bg-white shadow-lg rounded-2xl p-4 text-center transition-transform';
            card.innerHTML = `
                <img src="${p.sprite}" class="mx-auto w-32 h-32">
                <h2 class="text-xl font-semibold capitalize mt-2">${p.name}</h2> 
                <p class="text-gray-600">Tipo: ${p.types.map(t => t).join(', ')}</p>
            `;

            // Creamos un boton para ver los Detalles
            const detallesBtn = document.createElement('button');
            detallesBtn.className = 'bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 mt-3';
            detallesBtn.innerHTML = 'Detalles';

            // Modal & contenido
            const modal = document.createElement('div');
            modal.className = 'hidden fixed inset-0 bg-black/60 flex items-center justify-center';

            //Campo para mostrar todos los detalles del pokemon seleccionado
            const dialog = document.createElement('div');
            dialog.className = 'bg-white p-6 rounded-lg shadow-lg text-center';

            //Nueva card desde donde se obtienen todos los elementos del pokemon seleccionado
            const card2 = document.createElement('div');
            card2.className = 'text-center';
            card2.innerHTML = `
                <img src="${p.shiny}" class="mx-auto w-32 h-32">
                <h2 class="text-xl font-semibold capitalize mt-2">${p.name}</h2> 
                <p class="text-gray-600">Tipo: ${p.types.map(t => t).join(', ')}</p>
                <p class="text-gray-600">Habilidades: ${p.abilities.map(a => a)}</p>
                <p class="text-gray-600">${p.stats.map(s => `${s.name}: ${s.base}`).join(', ')}</p>
            `;

            //Botón para cerrar el modal
            const cerraBtn = document.createElement('button');
            cerraBtn.className = 'mt-4 bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600';
            cerraBtn.innerText = 'Cerrar';

            dialog.appendChild(card2);
            dialog.appendChild(cerraBtn);
            modal.appendChild(dialog);

            card.appendChild(detallesBtn);
            container.appendChild(modal);

            container.appendChild(card);

            // Mostrar modal al hacer clic en Detalles
            detallesBtn.addEventListener('click', () => {
                modal.classList.remove('hidden');
            });

            // Cerrar modal al hacer click en botón Cerrar
            cerraBtn.addEventListener('click', () => {
                modal.classList.add('hidden');
            });
        });

        //Deshabilitar botones
        prevBtn.disabled = offset === 0;
        nextBtn.disabled = offset + limit >= totalPokemons;
        firstBtn.disabled = offset === 0;
        lastBtn.disabled = offset + limit >= totalPokemons;

    } catch (error) {
        console.error('Error al obtener el pokemon: ', error);
    }
}

prevBtn.addEventListener('click', () => {
    if (offset >= limit) {
        offset -= limit;
        getPokemons();
    }
})

nextBtn.addEventListener('click', () => {
    offset += limit;
    getPokemons();
});

firstBtn.addEventListener('click', () => {
    offset = 0;
    getPokemons();
});

lastBtn.addEventListener('click', () => {
    offset = Math.floor((totalPokemons - 1) / limit) * limit;
    getPokemons();
});

searchBtn.addEventListener('click', () => {
    offset = 0;
    getPokemons();
});

clearBtn.addEventListener('click', () => {
    nameInput.value = '';
    idInput.value = '';
    typeSelect.value = '';
    offset = 0;
    getPokemons();
});

getPokemons();
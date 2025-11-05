export const getPokemons = async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 15; //Elementos que se veran en cada pagina
        const offset = parseInt(req.query.offset) || 0; //Paginacion
        const { name, id, type } = req.query;

        // Funcion para obtener la informacion base de un pokemon
        const fetchPokemon = async (identifier) => {
            // URL desde donde se consumiran los datos
            const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${identifier.toLowerCase()}`);
            if (!response.ok) throw new Error('Pokemon no encontrado'); //Verificamos si un dato no existe

            const data = await response.json() //Convertimos los datos obtenidos en un JSON

            return {
                id: data.id,
                name: data.name,
                sprite: data.sprites.other['official-artwork'].front_default,
                shiny: data.sprites.other['official-artwork'].front_shiny,
                types: data.types.map(t => t.type.name),
                abilities: data.abilities.map(a => a.ability.name),
                stats: data.stats?.map(s => ({
                    name: s.stat.name,
                    base: s.base_stat
                }))
            }
        }

        //Filtro por Tipo
        if (type) {
            //Filtro por ID o por nombre
            if (id || name) {
                const query = id || name;
                const pokemon = await fetchPokemon(query);
                return res.json({ ok: true, results: [pokemon] })
            }

            const typeRes = await fetch(`https://pokeapi.co/api/v2/type/${type.toLowerCase()}`);
            if (!typeRes.ok) throw new Error('Tipo no encontrado'); //Verificamos si hay errores
            const typeData = await typeRes.json();

            const pokemonsSlice = typeData.pokemon.slice(offset, offset + limit);
            const results = await Promise.all(
                pokemonsSlice.map(p => fetchPokemon(p.pokemon.name))
            );

            return res.json({
                ok: true,
                type,
                total: typeData.pokemon.length,
                offset,
                limit,
                results
            })
        }

        if (name || id) {
            const pokemon = await fetchPokemon(name || id);
            return res.json({ ok: true, results: [pokemon] });
        }

        //Endpoint que obtiene todos los pokemons paginados
        const listRes = await fetch(`https://pokeapi.co/api/v2/pokemon?offset=${offset}&limit=${limit}`);
        const listData = await listRes.json(); //Convertimos los datos obtenidos a un JSON

        //Recorremos
        const results = await Promise.all(
            listData.results.map(p => fetchPokemon(p.name))
        )

        return res.json({
            ok: true,
            offset,
            limit,
            total: listData.count,
            next: listData.next,
            previous: listData.previous,
            results
        });

    } catch (error) {
        res.status(500).json({ ok: false, message: error })
    }
}
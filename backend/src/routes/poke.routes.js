import { Router } from "express";
import { getPokemons } from "../controllers/poke.controller.js";

const router = Router(); //Funcion de Express

router.get('/pokemons', getPokemons);

export default router;
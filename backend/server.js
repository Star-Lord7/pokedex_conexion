import express from "express";
import cors from "cors";
import pokeRoutes from "./src/routes/poke.routes.js";

const app = express(); //Almacena todas las funciones de Express
const PORT = 3000;
const API_BASE ='https://pokeapi.co/api/v2';

app.use(cors()); //Dependencia para conexion con el Frontend
app.use(express.json());

app.use('/api', pokeRoutes);

app.listen(PORT, () => console.log("Servidor corriendo en localhost"));
// server.js

// Importar las librerías necesarias
const express = require('express');
const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config(); // Cargar las variables de entorno del archivo .env

// Configuración inicial
const app = express();
const port = 3000;
app.use(express.json()); // Permitir que el servidor entienda JSON
app.use(express.static(__dirname)); // Servir archivos estáticos como index.html

// --- Configuración Segura de la API de Google ---
// Obtenemos la clave de API desde el archivo .env
const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
  throw new Error("No se encontró la GEMINI_API_KEY en el archivo .env");
}
const genAI = new GoogleGenerativeAI(apiKey);
const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
// --- Fin de la Configuración Segura ---


// --- El Endpoint de la API ---
// Aquí es donde el frontend enviará la información
app.post('/generar-consejo', async (req, res) => {
  try {
    const { materia, nota } = req.body;

    if (!materia || !nota) {
      return res.status(400).json({ error: 'Faltan la materia o la nota.' });
    }

    // --- Creación del Prompt ---
    // Esta es la parte más importante. Le damos instrucciones claras al LLM.
    const prompt = `
      Eres un tutor virtual amigable y motivador para un estudiante de secundaria en Argentina.
      Tu tarea es dar un consejo de estudio breve (2 o 3 frases), personalizado y positivo.

      Contexto: El estudiante ha obtenido una nota de "${nota}" sobre 10 en la materia de "${materia}".

      Instrucciones:
      - Si la nota es baja (1 a 5), sé muy alentador. Ofrece una estrategia concreta y simple para mejorar, sin hacerlo sentir mal.
      - Si la nota es intermedia (6 o 7), felicítalo por el esfuerzo y dale un tip para alcanzar la excelencia.
      - Si la nota es alta (8 a 10), felicítalo con entusiasmo y anímalo a seguir profundizando en el tema.
      - Usa un lenguaje cercano y coloquial de Argentina.
    `;

    // Llamamos al modelo de Gemini
    const result = await model.generateContent(prompt);
    const response = result.response;
    const consejo = response.text();

    // Enviamos el consejo de vuelta al frontend
    res.json({ consejo: consejo.trim() });

  } catch (error) {
    console.error('Error al llamar a la API de Gemini:', error);
    res.status(500).json({ error: 'Hubo un problema al generar el consejo.' });
  }
});


// Iniciar el servidor
app.listen(port, () => {
  console.log(`Servidor escuchando en http://localhost:${port}`);
});
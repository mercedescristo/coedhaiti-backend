import express from 'express';
import cors from 'cors';

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-api-key']
}));

app.use(express.json());

// Arreglo temporal de alumnos
let alumnosDB = [
  { id: 1, nombre: 'Mercedes Cristo', nie: '202546', grado: '9° Grado', seccion: 'A' }
];

// 1. Obtener todos los alumnos (GET)
app.get('/alumnos', (req, res) => {
  res.status(200).json(alumnosDB);
});

// 2. Agregar un nuevo alumno (POST)
app.post('/alumnos', (req, res) => {
  const { nombre, nie, grado, seccion } = req.body;

  const nuevoAlumno = {
    id: Date.now(),
    nombre,
    nie,
    grado,
    seccion
  };

  alumnosDB.push(nuevoAlumno);

  res.status(201).json({
    message: 'Alumno registrado exitosamente',
    data: nuevoAlumno
  });
});

// 3. Editar/Actualizar un alumno existente (PUT)
app.put('/alumnos/:id', (req, res) => {
  const { id } = req.params;
  const { nombre, nie, grado, seccion } = req.body;

  const index = alumnosDB.findIndex((alumno) => alumno.id === Number(id));

  if (index !== -1) {
    alumnosDB[index] = { id: Number(id), nombre, nie, grado, seccion };
    res.status(200).json({ message: 'Alumno actualizado correctamente', data: alumnosDB[index] });
  } else {
    res.status(404).json({ message: 'Alumno no encontrado' });
  }
});

// 4. Eliminar un alumno (DELETE)
app.delete('/alumnos/:id', (req, res) => {
  const { id } = req.params;
  alumnosDB = alumnosDB.filter((alumno) => alumno.id !== Number(id));
  res.status(200).json({ message: 'Alumno eliminado exitosamente' });
});

app.listen(PORT, () => {
  console.log(`Servidor corriendo en: http://localhost:${PORT}`);
});
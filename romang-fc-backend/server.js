require('dotenv').config();
const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json()); // Permite recibir JSON desde React

// 1. Configurar la conexión a tu MySQL local
// (Asegurate de poner tu contraseña real, acá dejé un texto genérico por seguridad)
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: process.env.DB_PASSWORD,
  database: 'romang_fc_socios'
});

db.connect(err => {
  if (err) console.error('Error conectando a MySQL:', err);
  else console.log('¡Conectado exitosamente a la base de datos de Romang FC!');
});

// 2. Crear el endpoint de Login (Actualizado para DNI)
app.post('/api/login', (req, res) => {
  const { dni } = req.body;
  
  // Verificamos que llegue el DNI
  if (!dni) {
    return res.status(400).json({ error: 'No se proporcionó un DNI válido.' });
  }

  // Ahora buscamos únicamente por DNI
  const query = `
    SELECT numero_socio, nombre_completo as nombre, estado, vencimiento, foto_url as foto 
    FROM socios_app 
    WHERE dni = ?
  `;

  db.query(query, [dni], (err, results) => {
    if (err) {
      console.error("Error en la consulta:", err);
      return res.status(500).json({ error: 'Error interno del servidor' });
    }

    if (results.length > 0) {
      const socio = results[0];
      
      // Formatear la fecha a "Mes Año" para enviarla limpia al frontend
      const fecha = new Date(socio.vencimiento);
      const meses = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
      socio.vencimiento = `${meses[fecha.getMonth()]} ${fecha.getFullYear()}`;

      res.json(socio); // Enviamos los datos del socio al frontend
    } else {
      res.status(401).json({ error: 'El DNI no se encuentra registrado en el sistema.' });
    }
  });
});

// 3. Encender el servidor en el puerto 3001
app.listen(3001, () => {
  console.log('Servidor Backend corriendo en http://localhost:3001');
});
const express = require('express');
const pool = require('./db');

const app = express();
app.use(express.json());

//TRY/CATCH

// Crear tabla + insertar datos iniciales
app.get('/init', async (req, res) => {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS products (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100),
        price INT,
        stock INT
      );
    `);

    await pool.query(`
      INSERT INTO products (name, price, stock)
      VALUES
      ('Laptop', 1000, 5),
      ('Mouse', 20, 50),
      ('Teclado', 30, 40),
      ('Monitor', 200, 10),
      ('Audifonos', 50, 25)
      ON CONFLICT DO NOTHING;
    `);

    res.send('DB inicializada correctamente');
  } catch (error) {
    console.error(error);
    res.status(500).send('Error inicializando DB');
  }
});

//ENDPOINT PEDIDO
app.get('/products', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM products');
    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error obteniendo datos' });
  }
});

// INSERTAR INFO
app.post('/products', async (req, res) => {
  try {
    const { name, price, stock } = req.body;

    const result = await pool.query(
      'INSERT INTO products (name, price, stock) VALUES ($1, $2, $3) RETURNING *',
      [name, price, stock]
    );

    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error insertando producto' });
  }
});

//SERVER
app.listen(3000, () => {
  console.log('Servidor corriendo en http://localhost:3000');
});
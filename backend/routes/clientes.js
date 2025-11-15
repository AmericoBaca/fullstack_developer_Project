const express = require('express');
const router = express.Router();
const db = require('../config/database');

// Obtener todos los clientes
router.get('/', (req, res) => {
  const query = 'SELECT * FROM clientes ORDER BY nombre ASC';

  db.query(query, (err, results) => {
    if (err) {
      return res.status(500).json({ error: 'Error al obtener clientes' });
    }
    res.json(results);
  });
});

// Obtener cliente por ID
router.get('/:id', (req, res) => {
  const { id } = req.params;
  const query = 'SELECT * FROM clientes WHERE id = ?';

  db.query(query, [id], (err, results) => {
    if (err) {
      return res.status(500).json({ error: 'Error al obtener cliente' });
    }
    if (results.length === 0) {
      return res.status(404).json({ error: 'Cliente no encontrado' });
    }
    res.json(results[0]);
  });
});

// Crear nuevo cliente
router.post('/', (req, res) => {
  const { nombre, apellido, email, telefono, fecha_nacimiento } = req.body;

  const query = 'INSERT INTO clientes (nombre, apellido, email, telefono, fecha_nacimiento) VALUES (?, ?, ?, ?, ?)';

  db.query(query, [nombre, apellido, email, telefono, fecha_nacimiento], (err, result) => {
    if (err) {
      return res.status(500).json({ error: 'Error al crear cliente' });
    }
    res.status(201).json({
      message: 'Cliente creado exitosamente',
      id: result.insertId
    });
  });
});

// Actualizar cliente
router.put('/:id', (req, res) => {
  const { id } = req.params;
  const { nombre, apellido, email, telefono, fecha_nacimiento } = req.body;

  const query = 'UPDATE clientes SET nombre = ?, apellido = ?, email = ?, telefono = ?, fecha_nacimiento = ? WHERE id = ?';

  db.query(query, [nombre, apellido, email, telefono, fecha_nacimiento, id], (err, result) => {
    if (err) {
      return res.status(500).json({ error: 'Error al actualizar cliente' });
    }
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Cliente no encontrado' });
    }
    res.json({ message: 'Cliente actualizado exitosamente' });
  });
});

// Eliminar cliente
router.delete('/:id', (req, res) => {
  const { id } = req.params;

  db.query('DELETE FROM clientes WHERE id = ?', [id], (err, result) => {
    if (err) {
      return res.status(500).json({ error: 'Error al eliminar cliente' });
    }
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Cliente no encontrado' });
    }
    res.json({ message: 'Cliente eliminado exitosamente' });
  });
});

module.exports = router;

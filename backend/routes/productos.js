const express = require('express');
const router = express.Router();
const db = require('../config/database');

// Obtener todos los productos
router.get('/', (req, res) => {
  const query = `
    SELECT p.*, i.cantidad, i.stock_minimo
    FROM productos p
    LEFT JOIN inventario i ON p.id = i.producto_id
  `;

  db.query(query, (err, results) => {
    if (err) {
      return res.status(500).json({ error: 'Error al obtener productos' });
    }
    res.json(results);
  });
});

// Obtener producto por ID
router.get('/:id', (req, res) => {
  const { id } = req.params;
  const query = `
    SELECT p.*, i.cantidad, i.stock_minimo, i.ubicacion
    FROM productos p
    LEFT JOIN inventario i ON p.id = i.producto_id
    WHERE p.id = ?
  `;

  db.query(query, [id], (err, results) => {
    if (err) {
      return res.status(500).json({ error: 'Error al obtener producto' });
    }
    if (results.length === 0) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }
    res.json(results[0]);
  });
});

// Crear nuevo producto
router.post('/', (req, res) => {
  const { nombre, descripcion, precio, categoria, requiere_receta, stock_inicial, stock_minimo, ubicacion } = req.body;

  // Iniciar transacción
  db.beginTransaction((err) => {
    if (err) {
      return res.status(500).json({ error: 'Error al iniciar transacción' });
    }

    // Insertar producto
    const productoQuery = 'INSERT INTO productos (nombre, descripcion, precio, categoria, requiere_receta) VALUES (?, ?, ?, ?, ?)';
    db.query(productoQuery, [nombre, descripcion, precio, categoria, requiere_receta], (err, result) => {
      if (err) {
        return db.rollback(() => {
          res.status(500).json({ error: 'Error al crear producto' });
        });
      }

      const productoId = result.insertId;

      // Insertar en inventario
      const inventarioQuery = 'INSERT INTO inventario (producto_id, cantidad, stock_minimo, ubicacion) VALUES (?, ?, ?, ?)';
      db.query(inventarioQuery, [productoId, stock_inicial || 0, stock_minimo || 10, ubicacion || ''], (err) => {
        if (err) {
          return db.rollback(() => {
            res.status(500).json({ error: 'Error al crear inventario' });
          });
        }

        db.commit((err) => {
          if (err) {
            return db.rollback(() => {
              res.status(500).json({ error: 'Error al confirmar transacción' });
            });
          }
          res.status(201).json({ message: 'Producto creado exitosamente', id: productoId });
        });
      });
    });
  });
});

// Actualizar producto
router.put('/:id', (req, res) => {
  const { id } = req.params;
  const { nombre, descripcion, precio, categoria, requiere_receta, stock_minimo, ubicacion } = req.body;

  db.beginTransaction((err) => {
    if (err) {
      return res.status(500).json({ error: 'Error al iniciar transacción' });
    }

    const productoQuery = 'UPDATE productos SET nombre = ?, descripcion = ?, precio = ?, categoria = ?, requiere_receta = ? WHERE id = ?';
    db.query(productoQuery, [nombre, descripcion, precio, categoria, requiere_receta, id], (err) => {
      if (err) {
        return db.rollback(() => {
          res.status(500).json({ error: 'Error al actualizar producto' });
        });
      }

      const inventarioQuery = 'UPDATE inventario SET stock_minimo = ?, ubicacion = ? WHERE producto_id = ?';
      db.query(inventarioQuery, [stock_minimo, ubicacion, id], (err) => {
        if (err) {
          return db.rollback(() => {
            res.status(500).json({ error: 'Error al actualizar inventario' });
          });
        }

        db.commit((err) => {
          if (err) {
            return db.rollback(() => {
              res.status(500).json({ error: 'Error al confirmar transacción' });
            });
          }
          res.json({ message: 'Producto actualizado exitosamente' });
        });
      });
    });
  });
});

// Eliminar producto
router.delete('/:id', (req, res) => {
  const { id } = req.params;

  db.query('DELETE FROM productos WHERE id = ?', [id], (err, result) => {
    if (err) {
      return res.status(500).json({ error: 'Error al eliminar producto' });
    }
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }
    res.json({ message: 'Producto eliminado exitosamente' });
  });
});

// Obtener productos con bajo stock
router.get('/alertas/bajo-stock', (req, res) => {
  const query = `
    SELECT p.nombre, i.cantidad, i.stock_minimo, i.ubicacion
    FROM productos p
    JOIN inventario i ON p.id = i.producto_id
    WHERE i.cantidad <= i.stock_minimo
  `;

  db.query(query, (err, results) => {
    if (err) {
      return res.status(500).json({ error: 'Error al obtener alertas de bajo stock' });
    }
    res.json(results);
  });
});

module.exports = router;

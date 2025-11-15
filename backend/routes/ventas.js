const express = require('express');
const router = express.Router();
const db = require('../config/database');

// Obtener todas las ventas
router.get('/', (req, res) => {
  const query = `
    SELECT v.*, c.nombre as cliente_nombre, c.apellido as cliente_apellido,
           u.nombre as usuario_nombre, COUNT(dv.id) as total_productos
    FROM ventas v
    LEFT JOIN clientes c ON v.cliente_id = c.id
    JOIN usuarios u ON v.usuario_id = u.id
    LEFT JOIN detalle_ventas dv ON v.id = dv.venta_id
    GROUP BY v.id
    ORDER BY v.fecha_venta DESC
  `;

  db.query(query, (err, results) => {
    if (err) {
      return res.status(500).json({ error: 'Error al obtener ventas' });
    }
    res.json(results);
  });
});

// Obtener venta por ID con detalles
router.get('/:id', (req, res) => {
  const { id } = req.params;

  // Obtener información de la venta
  const ventaQuery = `
    SELECT v.*, c.nombre as cliente_nombre, c.apellido as cliente_apellido,
           u.nombre as usuario_nombre
    FROM ventas v
    LEFT JOIN clientes c ON v.cliente_id = c.id
    JOIN usuarios u ON v.usuario_id = u.id
    WHERE v.id = ?
  `;

  db.query(ventaQuery, [id], (err, ventaResults) => {
    if (err) {
      return res.status(500).json({ error: 'Error al obtener venta' });
    }
    if (ventaResults.length === 0) {
      return res.status(404).json({ error: 'Venta no encontrada' });
    }

    // Obtener detalles de la venta
    const detalleQuery = `
      SELECT dv.*, p.nombre as producto_nombre
      FROM detalle_ventas dv
      JOIN productos p ON dv.producto_id = p.id
      WHERE dv.venta_id = ?
    `;

    db.query(detalleQuery, [id], (err, detalleResults) => {
      if (err) {
        return res.status(500).json({ error: 'Error al obtener detalles de venta' });
      }

      res.json({
        ...ventaResults[0],
        detalles: detalleResults
      });
    });
  });
});

// Crear nueva venta
router.post('/', (req, res) => {
  const { cliente_id, usuario_id, productos } = req.body;

  if (!productos || productos.length === 0) {
    return res.status(400).json({ error: 'Debe incluir al menos un producto' });
  }

  // Calcular total
  let total = 0;
  productos.forEach(producto => {
    total += producto.precio_unitario * producto.cantidad;
  });

  db.beginTransaction((err) => {
    if (err) {
      return res.status(500).json({ error: 'Error al iniciar transacción' });
    }

    // Insertar venta
    const ventaQuery = 'INSERT INTO ventas (cliente_id, usuario_id, total) VALUES (?, ?, ?)';
    db.query(ventaQuery, [cliente_id, usuario_id, total], (err, result) => {
      if (err) {
        return db.rollback(() => {
          res.status(500).json({ error: 'Error al crear venta' });
        });
      }

      const ventaId = result.insertId;

      // Insertar detalles de venta y actualizar inventario
      let completed = 0;
      const totalOperations = productos.length * 2; // detalle + inventario update

      productos.forEach(producto => {
        const subtotal = producto.precio_unitario * producto.cantidad;

        // Insertar detalle
        const detalleQuery = 'INSERT INTO detalle_ventas (venta_id, producto_id, cantidad, precio_unitario, subtotal) VALUES (?, ?, ?, ?, ?)';
        db.query(detalleQuery, [ventaId, producto.producto_id, producto.cantidad, producto.precio_unitario, subtotal], (err) => {
          if (err) {
            return db.rollback(() => {
              res.status(500).json({ error: 'Error al crear detalle de venta' });
            });
          }

          completed++;
          if (completed === totalOperations) {
            db.commit((err) => {
              if (err) {
                return db.rollback(() => {
                  res.status(500).json({ error: 'Error al confirmar transacción' });
                });
              }
              res.status(201).json({ message: 'Venta creada exitosamente', id: ventaId });
            });
          }
        });

        // Actualizar inventario
        const inventarioQuery = 'UPDATE inventario SET cantidad = cantidad - ? WHERE producto_id = ?';
        db.query(inventarioQuery, [producto.cantidad, producto.producto_id], (err) => {
          if (err) {
            return db.rollback(() => {
              res.status(500).json({ error: 'Error al actualizar inventario' });
            });
          }

          completed++;
          if (completed === totalOperations) {
            db.commit((err) => {
              if (err) {
                return db.rollback(() => {
                  res.status(500).json({ error: 'Error al confirmar transacción' });
                });
              }
              res.status(201).json({ message: 'Venta creada exitosamente', id: ventaId });
            });
          }
        });
      });
    });
  });
});

// Obtener estadísticas de ventas
router.get('/estadisticas/resumen', (req, res) => {
  const query = `
    SELECT
      COUNT(*) as total_ventas,
      SUM(total) as total_ingresos,
      AVG(total) as promedio_venta,
      MAX(total) as venta_maxima,
      MIN(total) as venta_minima
    FROM ventas
    WHERE DATE(fecha_venta) = CURDATE()
  `;

  db.query(query, (err, results) => {
    if (err) {
      return res.status(500).json({ error: 'Error al obtener estadísticas' });
    }
    res.json(results[0]);
  });
});

module.exports = router;

import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Paper,
  Box,
  Alert,
  AlertTitle,
  Chip,
  Grid,
  Card,
  CardContent
} from '@mui/material';
import { Warning, Inventory } from '@mui/icons-material';
import axios from 'axios';

const Alertas = () => {
  const [alertasStock, setAlertasStock] = useState([]);
  const [productos, setProductos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchAlertas();
  }, []);

  const fetchAlertas = async () => {
    try {
      const [alertasRes, productosRes] = await Promise.all([
        axios.get('http://localhost:5000/api/productos/alertas/bajo-stock'),
        axios.get('http://localhost:5000/api/productos')
      ]);

      setAlertasStock(alertasRes.data);
      setProductos(productosRes.data);
    } catch (error) {
      setError('Error al cargar alertas');
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  // Calcular estadísticas
  const totalProductos = productos.length;
  const productosBajoStock = alertasStock.length;
  const productosNormales = totalProductos - productosBajoStock;

  if (loading) {
    return <Typography>Cargando alertas...</Typography>;
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h4" gutterBottom>
        Alertas y Notificaciones
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {/* Estadísticas de inventario */}
      <Grid container spacing={3} mb={3}>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center">
                <Inventory color="primary" sx={{ mr: 1 }} />
                <Box>
                  <Typography color="textSecondary" gutterBottom>
                    Total Productos
                  </Typography>
                  <Typography variant="h5">
                    {totalProductos}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center">
                <Warning color="error" sx={{ mr: 1 }} />
                <Box>
                  <Typography color="textSecondary" gutterBottom>
                    Productos Bajo Stock
                  </Typography>
                  <Typography variant="h5" color="error">
                    {productosBajoStock}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center">
                <Inventory color="success" sx={{ mr: 1 }} />
                <Box>
                  <Typography color="textSecondary" gutterBottom>
                    Productos en Stock Normal
                  </Typography>
                  <Typography variant="h5" color="success.main">
                    {productosNormales}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Alertas de stock bajo */}
      <Paper sx={{ p: 3 }}>
        <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
          <Warning color="error" sx={{ mr: 1 }} />
          Alertas de Stock Bajo
        </Typography>

        {alertasStock.length === 0 ? (
          <Alert severity="success">
            <AlertTitle>¡Excelente!</AlertTitle>
            Todos los productos están en niveles de stock adecuados.
          </Alert>
        ) : (
          <Box>
            {alertasStock.map((producto, index) => (
              <Alert
                key={index}
                severity="warning"
                sx={{ mb: 2 }}
                icon={<Inventory />}
              >
                <AlertTitle>Producto con Stock Bajo</AlertTitle>
                <strong>{producto.nombre}</strong>
                <Box sx={{ mt: 1 }}>
                  <Chip
                    label={`Stock Actual: ${producto.cantidad}`}
                    color="warning"
                    size="small"
                    sx={{ mr: 1 }}
                  />
                  <Chip
                    label={`Mínimo Requerido: ${producto.stock_minimo}`}
                    color="error"
                    size="small"
                    sx={{ mr: 1 }}
                  />
                  {producto.ubicacion && (
                    <Chip
                      label={`Ubicación: ${producto.ubicacion}`}
                      color="info"
                      size="small"
                    />
                  )}
                </Box>
                <Typography variant="body2" sx={{ mt: 1 }}>
                  Se recomienda reponer este producto lo antes posible para evitar desabastecimiento.
                </Typography>
              </Alert>
            ))}
          </Box>
        )}
      </Paper>

      {/* Resumen general */}
      <Paper sx={{ p: 3, mt: 3 }}>
        <Typography variant="h6" gutterBottom>
          Resumen del Inventario
        </Typography>
        <Box sx={{ mt: 2 }}>
          <Typography variant="body1" gutterBottom>
            • Total de productos registrados: <strong>{totalProductos}</strong>
          </Typography>
          <Typography variant="body1" gutterBottom>
            • Productos con stock adecuado: <strong style={{ color: 'green' }}>{productosNormales}</strong>
          </Typography>
          <Typography variant="body1" gutterBottom>
            • Productos que requieren atención: <strong style={{ color: 'orange' }}>{productosBajoStock}</strong>
          </Typography>
          {productosBajoStock > 0 && (
            <Typography variant="body2" sx={{ mt: 2, fontStyle: 'italic' }}>
              Los productos marcados requieren reposición inmediata para mantener el servicio continuo.
            </Typography>
          )}
        </Box>
      </Paper>
    </Container>
  );
};

export default Alertas;

import React, { useState, useEffect } from 'react';
import {
  Container,
  Grid,
  Paper,
  Typography,
  Box,
  Card,
  CardContent,
  Alert
} from '@mui/material';
import {
  Inventory,
  ShoppingCart,
  People,
  Warning
} from '@mui/icons-material';
import axios from 'axios';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalProductos: 0,
    totalVentas: 0,
    totalClientes: 0,
    alertasStock: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [productosRes, ventasRes, clientesRes, alertasRes] = await Promise.all([
        axios.get('http://localhost:5000/api/productos'),
        axios.get('http://localhost:5000/api/ventas/estadisticas/resumen'),
        axios.get('http://localhost:5000/api/clientes'), // Asumiendo que existe esta ruta
        axios.get('http://localhost:5000/api/productos/alertas/bajo-stock')
      ]);

      setStats({
        totalProductos: productosRes.data.length,
        totalVentas: ventasRes.data.total_ventas || 0,
        totalClientes: clientesRes.data.length,
        alertasStock: alertasRes.data
      });
    } catch (error) {
      console.error('Error al cargar datos del dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Typography>Cargando...</Typography>;
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h4" gutterBottom>
        Dashboard - Botica Nova Salud
      </Typography>

      <Grid container spacing={3}>
        {/* Estadísticas principales */}
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center">
                <Inventory color="primary" sx={{ mr: 1 }} />
                <Box>
                  <Typography color="textSecondary" gutterBottom>
                    Total Productos
                  </Typography>
                  <Typography variant="h5">
                    {stats.totalProductos}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center">
                <ShoppingCart color="primary" sx={{ mr: 1 }} />
                <Box>
                  <Typography color="textSecondary" gutterBottom>
                    Ventas del Día
                  </Typography>
                  <Typography variant="h5">
                    {stats.totalVentas}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center">
                <People color="primary" sx={{ mr: 1 }} />
                <Box>
                  <Typography color="textSecondary" gutterBottom>
                    Total Clientes
                  </Typography>
                  <Typography variant="h5">
                    {stats.totalClientes}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center">
                <Warning color="error" sx={{ mr: 1 }} />
                <Box>
                  <Typography color="textSecondary" gutterBottom>
                    Alertas Stock
                  </Typography>
                  <Typography variant="h5" color="error">
                    {stats.alertasStock.length}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Alertas de stock bajo */}
        <Grid item xs={12}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Alertas de Stock Bajo
            </Typography>
            {stats.alertasStock.length === 0 ? (
              <Typography color="textSecondary">
                No hay productos con stock bajo.
              </Typography>
            ) : (
              stats.alertasStock.map((producto, index) => (
                <Alert key={index} severity="warning" sx={{ mb: 1 }}>
                  <strong>{producto.nombre}</strong> - Cantidad: {producto.cantidad} (Mínimo: {producto.stock_minimo})
                  {producto.ubicacion && ` - Ubicación: ${producto.ubicacion}`}
                </Alert>
              ))
            )}
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
};

export default Dashboard;

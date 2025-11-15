import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Box,
  Chip,
  IconButton,
  Alert,
  Grid,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Card,
  CardContent
} from '@mui/material';
import { Add, ShoppingCart, Visibility } from '@mui/icons-material';
import axios from 'axios';

const Ventas = () => {
  const [ventas, setVentas] = useState([]);
  const [productos, setProductos] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [open, setOpen] = useState(false);
  const [openDetalle, setOpenDetalle] = useState(false);
  const [ventaSeleccionada, setVentaSeleccionada] = useState(null);
  const [formData, setFormData] = useState({
    cliente_id: '',
    productos: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [stats, setStats] = useState({});

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [ventasRes, productosRes, clientesRes, statsRes] = await Promise.all([
        axios.get('http://localhost:5000/api/ventas'),
        axios.get('http://localhost:5000/api/productos'),
        axios.get('http://localhost:5000/api/clientes'),
        axios.get('http://localhost:5000/api/ventas/estadisticas/resumen')
      ]);

      setVentas(ventasRes.data);
      setProductos(productosRes.data);
      setClientes(clientesRes.data);
      setStats(statsRes.data);
    } catch (error) {
      setError('Error al cargar datos');
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDialog = () => {
    setFormData({
      cliente_id: '',
      productos: []
    });
    setOpen(true);
  };

  const handleCloseDialog = () => {
    setOpen(false);
    setError('');
  };

  const handleAddProducto = () => {
    setFormData({
      ...formData,
      productos: [...formData.productos, {
        producto_id: '',
        cantidad: 1,
        precio_unitario: 0,
        nombre: ''
      }]
    });
  };

  const handleProductoChange = (index, field, value) => {
    const newProductos = [...formData.productos];
    newProductos[index][field] = value;

    if (field === 'producto_id') {
      const producto = productos.find(p => p.id === parseInt(value));
      if (producto) {
        newProductos[index].precio_unitario = producto.precio;
        newProductos[index].nombre = producto.nombre;
      }
    }

    setFormData({
      ...formData,
      productos: newProductos
    });
  };

  const handleRemoveProducto = (index) => {
    const newProductos = formData.productos.filter((_, i) => i !== index);
    setFormData({
      ...formData,
      productos: newProductos
    });
  };

  const calcularTotal = () => {
    return formData.productos.reduce((total, producto) => {
      return total + (producto.precio_unitario * producto.cantidad);
    }, 0);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.productos.length === 0) {
      setError('Debe agregar al menos un producto');
      return;
    }

    const user = JSON.parse(localStorage.getItem('user') || '{}');

    try {
      await axios.post('http://localhost:5000/api/ventas', {
        ...formData,
        usuario_id: user.id
      });
      fetchData();
      handleCloseDialog();
    } catch (error) {
      setError('Error al crear venta');
      console.error('Error:', error);
    }
  };

  const handleViewDetalle = async (venta) => {
    try {
      const response = await axios.get(`http://localhost:5000/api/ventas/${venta.id}`);
      setVentaSeleccionada(response.data);
      setOpenDetalle(true);
    } catch (error) {
      setError('Error al cargar detalle de venta');
      console.error('Error:', error);
    }
  };

  if (loading) {
    return <Typography>Cargando ventas...</Typography>;
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4">Gestión de Ventas</Typography>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={handleOpenDialog}
        >
          Nueva Venta
        </Button>
      </Box>

      {/* Estadísticas */}
      <Grid container spacing={3} mb={3}>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Ventas del Día
              </Typography>
              <Typography variant="h5">
                {stats.total_ventas || 0}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Total Ingresos
              </Typography>
              <Typography variant="h5">
                S/ {stats.total_ingresos || 0}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Promedio Venta
              </Typography>
              <Typography variant="h5">
                S/ {stats.promedio_venta || 0}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>ID</TableCell>
              <TableCell>Cliente</TableCell>
              <TableCell>Usuario</TableCell>
              <TableCell>Total</TableCell>
              <TableCell>Fecha</TableCell>
              <TableCell>Productos</TableCell>
              <TableCell>Acciones</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {ventas.map((venta) => (
              <TableRow key={venta.id}>
                <TableCell>{venta.id}</TableCell>
                <TableCell>{venta.cliente_nombre || 'Cliente General'}</TableCell>
                <TableCell>{venta.usuario_nombre}</TableCell>
                <TableCell>S/ {venta.total}</TableCell>
                <TableCell>{new Date(venta.fecha_venta).toLocaleDateString()}</TableCell>
                <TableCell>{venta.total_productos}</TableCell>
                <TableCell>
                  <IconButton
                    color="primary"
                    onClick={() => handleViewDetalle(venta)}
                  >
                    <Visibility />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Dialog para nueva venta */}
      <Dialog open={open} onClose={handleCloseDialog} maxWidth="md" fullWidth>
        <DialogTitle>Nueva Venta</DialogTitle>
        <form onSubmit={handleSubmit}>
          <DialogContent>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <FormControl fullWidth>
                  <InputLabel>Cliente (Opcional)</InputLabel>
                  <Select
                    value={formData.cliente_id}
                    onChange={(e) => setFormData({...formData, cliente_id: e.target.value})}
                  >
                    <MenuItem value="">
                      <em>Cliente General</em>
                    </MenuItem>
                    {clientes.map((cliente) => (
                      <MenuItem key={cliente.id} value={cliente.id}>
                        {cliente.nombre} {cliente.apellido}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12}>
                <Typography variant="h6" gutterBottom>
                  Productos
                </Typography>
                {formData.productos.map((producto, index) => (
                  <Box key={index} display="flex" alignItems="center" mb={2}>
                    <FormControl sx={{ mr: 2, minWidth: 200 }}>
                      <InputLabel>Producto</InputLabel>
                      <Select
                        value={producto.producto_id}
                        onChange={(e) => handleProductoChange(index, 'producto_id', e.target.value)}
                      >
                        {productos.map((p) => (
                          <MenuItem key={p.id} value={p.id}>
                            {p.nombre} - S/ {p.precio}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                    <TextField
                      label="Cantidad"
                      type="number"
                      value={producto.cantidad}
                      onChange={(e) => handleProductoChange(index, 'cantidad', parseInt(e.target.value))}
                      sx={{ mr: 2, width: 100 }}
                    />
                    <Typography sx={{ mr: 2 }}>
                      Subtotal: S/ {(producto.precio_unitario * producto.cantidad).toFixed(2)}
                    </Typography>
                    <Button
                      color="error"
                      onClick={() => handleRemoveProducto(index)}
                    >
                      Remover
                    </Button>
                  </Box>
                ))}
                <Button
                  variant="outlined"
                  startIcon={<Add />}
                  onClick={handleAddProducto}
                >
                  Agregar Producto
                </Button>
              </Grid>

              <Grid item xs={12}>
                <Typography variant="h6">
                  Total: S/ {calcularTotal().toFixed(2)}
                </Typography>
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDialog}>Cancelar</Button>
            <Button type="submit" variant="contained">
              Crear Venta
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Dialog para detalle de venta */}
      <Dialog open={openDetalle} onClose={() => setOpenDetalle(false)} maxWidth="md" fullWidth>
        <DialogTitle>Detalle de Venta #{ventaSeleccionada?.id}</DialogTitle>
        <DialogContent>
          {ventaSeleccionada && (
            <Box>
              <Typography><strong>Cliente:</strong> {ventaSeleccionada.cliente_nombre || 'Cliente General'}</Typography>
              <Typography><strong>Usuario:</strong> {ventaSeleccionada.usuario_nombre}</Typography>
              <Typography><strong>Fecha:</strong> {new Date(ventaSeleccionada.fecha_venta).toLocaleDateString()}</Typography>
              <Typography variant="h6" sx={{ mt: 2 }}>Productos:</Typography>
              <TableContainer component={Paper} sx={{ mt: 1 }}>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Producto</TableCell>
                      <TableCell>Cantidad</TableCell>
                      <TableCell>Precio Unitario</TableCell>
                      <TableCell>Subtotal</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {ventaSeleccionada.detalles?.map((detalle, index) => (
                      <TableRow key={index}>
                        <TableCell>{detalle.producto_nombre}</TableCell>
                        <TableCell>{detalle.cantidad}</TableCell>
                        <TableCell>S/ {detalle.precio_unitario}</TableCell>
                        <TableCell>S/ {detalle.subtotal}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
              <Typography variant="h6" sx={{ mt: 2 }}>
                Total: S/ {ventaSeleccionada.total}
              </Typography>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDetalle(false)}>Cerrar</Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default Ventas;

import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import Productos from './components/Productos';
import Ventas from './components/Ventas';
import Clientes from './components/Clientes';
import Alertas from './components/Alertas';
import Navbar from './components/Navbar';
import PrivateRoute from './components/PrivateRoute';

const theme = createTheme({
  palette: {
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#dc004e',
    },
  },
});

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        <div className="App">
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/" element={
              <PrivateRoute>
                <Navbar />
                <Dashboard />
              </PrivateRoute>
            } />
            <Route path="/productos" element={
              <PrivateRoute>
                <Navbar />
                <Productos />
              </PrivateRoute>
            } />
            <Route path="/ventas" element={
              <PrivateRoute>
                <Navbar />
                <Ventas />
              </PrivateRoute>
            } />
            <Route path="/clientes" element={
              <PrivateRoute>
                <Navbar />
                <Clientes />
              </PrivateRoute>
            } />
            <Route path="/alertas" element={
              <PrivateRoute>
                <Navbar />
                <Alertas />
              </PrivateRoute>
            } />
          </Routes>
        </div>
      </Router>
    </ThemeProvider>
  );
}

export default App;

# Sistema de Gestión de Inventario y Ventas - Botica "Nova Salud"

## Descripción del Proyecto

Este proyecto implementa un software web completo para la gestión de inventario y ventas de la botica "Nova Salud". El sistema permite una gestión centralizada y automatizada del inventario, registro de ventas, atención al cliente y alertas automáticas para reposición de productos.

## Características Principales

### Gestión de Inventario
- ✅ CRUD completo de productos
- ✅ Control de stock en tiempo real
- ✅ Alertas automáticas para productos con bajo stock
- ✅ Categorización de productos
- ✅ Control de productos que requieren receta médica

### Sistema de Ventas
- ✅ Registro de ventas con múltiples productos
- ✅ Actualización automática del inventario
- ✅ Cálculo automático de totales
- ✅ Asociación opcional con clientes
- ✅ Historial completo de ventas

### Gestión de Clientes
- ✅ Base de datos de clientes
- ✅ Información completa (nombre, contacto, fecha de nacimiento)
- ✅ Asociación con ventas

### Seguridad y Autenticación
- ✅ Sistema de login seguro
- ✅ Control de roles (admin/empleado)
- ✅ Autenticación JWT
- ✅ Protección de rutas

### Interfaz de Usuario
- ✅ Diseño intuitivo y responsivo
- ✅ Dashboard con estadísticas en tiempo real
- ✅ Navegación fácil entre módulos
- ✅ Alertas visuales para situaciones críticas

## Tecnologías Utilizadas

### Backend
- **Node.js** - Entorno de ejecución
- **Express.js** - Framework web
- **MySQL** - Base de datos relacional
- **JWT** - Autenticación
- **bcrypt** - Encriptación de contraseñas

### Frontend
- **React** - Biblioteca de interfaz de usuario
- **Material-UI** - Componentes de interfaz
- **Axios** - Cliente HTTP
- **React Router** - Enrutamiento

## Estructura del Proyecto

```
proyecto/
├── backend/
│   ├── config/
│   │   └── database.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── productos.js
│   │   ├── ventas.js
│   │   └── clientes.js
│   ├── database.sql
│   ├── server.js
│   ├── package.json
│   └── .env
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Login.js
│   │   │   ├── Dashboard.js
│   │   │   ├── Productos.js
│   │   │   ├── Ventas.js
│   │   │   ├── Clientes.js
│   │   │   ├── Alertas.js
│   │   │   ├── Navbar.js
│   │   │   └── PrivateRoute.js
│   │   └── App.js
│   └── package.json
├── TODO.md
└── README.md
```

## Instalación y Configuración

### Prerrequisitos
- Node.js (versión 14 o superior)
- MySQL Server
- npm o yarn

### Configuración de la Base de Datos

1. Crear la base de datos MySQL:
```sql
CREATE DATABASE nova_salud;
```

2. Ejecutar el script de creación de tablas:
```bash
mysql -u root -p nova_salud < backend/database.sql
```

### Configuración del Backend

1. Instalar dependencias:
```bash
cd backend
npm install
```

2. Configurar variables de entorno en `.env`:
```
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=tu_password
DB_NAME=nova_salud
JWT_SECRET=tu_clave_secreta_aqui
PORT=5000
```

3. Iniciar el servidor:
```bash
npm run dev
```

### Configuración del Frontend

1. Instalar dependencias:
```bash
cd frontend
npm install
```

2. Iniciar la aplicación:
```bash
npm start
```

## Uso del Sistema

### Acceso al Sistema
- URL del backend: `http://localhost:5000`
- URL del frontend: `http://localhost:3000`
- Usuario por defecto: admin@nova-salud.com / password (configurado en database.sql)

### Funcionalidades Principales

1. **Dashboard**: Vista general con estadísticas y alertas
2. **Productos**: Gestión completa del catálogo de productos
3. **Ventas**: Registro y seguimiento de ventas
4. **Clientes**: Administración de la base de clientes
5. **Alertas**: Monitoreo de productos con bajo stock

## API Endpoints

### Autenticación
- `POST /api/auth/login` - Iniciar sesión
- `POST /api/auth/register` - Registrar usuario
- `GET /api/auth/profile` - Obtener perfil de usuario

### Productos
- `GET /api/productos` - Listar productos
- `GET /api/productos/:id` - Obtener producto específico
- `POST /api/productos` - Crear producto
- `PUT /api/productos/:id` - Actualizar producto
- `DELETE /api/productos/:id` - Eliminar producto
- `GET /api/productos/alertas/bajo-stock` - Alertas de bajo stock

### Ventas
- `GET /api/ventas` - Listar ventas
- `GET /api/ventas/:id` - Obtener venta específica
- `POST /api/ventas` - Crear venta
- `GET /api/ventas/estadisticas/resumen` - Estadísticas de ventas

### Clientes
- `GET /api/clientes` - Listar clientes
- `GET /api/clientes/:id` - Obtener cliente específico
- `POST /api/clientes` - Crear cliente
- `PUT /api/clientes/:id` - Actualizar cliente
- `DELETE /api/clientes/:id` - Eliminar cliente

## Seguridad

- Autenticación JWT con expiración de tokens
- Encriptación de contraseñas con bcrypt
- Validación de entrada en todas las rutas
- Protección CORS
- Control de acceso basado en roles

## Próximas Mejoras

- [ ] Implementar notificaciones por email para alertas
- [ ] Agregar reportes PDF de ventas
- [ ] Implementar backup automático de base de datos
- [ ] Agregar funcionalidad de proveedores
- [ ] Implementar códigos de barras para productos
- [ ] Agregar módulo de contabilidad básica

## Contribución

Para contribuir al proyecto:

1. Fork el repositorio
2. Crear una rama para la nueva funcionalidad
3. Realizar los cambios
4. Enviar un pull request

## Licencia

Este proyecto está bajo la Licencia MIT.

## Contacto

Para preguntas o soporte, contactar al equipo de desarrollo.

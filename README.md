# CRUD con IndexedDB y TypeScript

Una aplicación web completa para gestionar usuarios utilizando IndexedDB como base de datos del navegador, con una interfaz moderna y responsive.

## Características

- ✅ **CRUD completo**: Crear, Leer, Actualizar y Eliminar usuarios
- 🗄️ **IndexedDB**: Almacenamiento local persistente en el navegador
- 🎨 **Diseño moderno**: Interfaz atractiva con gradientes y animaciones
- 📱 **Responsive**: Funciona en dispositivos móviles y de escritorio
- 🔍 **Búsqueda**: Búsqueda en tiempo real de usuarios
- ⚡ **TypeScript**: Código tipado y mantenible
- 🔔 **Notificaciones**: Sistema de notificaciones para feedback al usuario

## Estructura del Proyecto

```
CRUD/
├── index.html          # Página principal
├── styles.css          # Estilos CSS modernos
├── app.ts              # Código TypeScript
├── app.js              # Código JavaScript compilado
├── package.json        # Configuración del proyecto
└── tsconfig.json       # Configuración de TypeScript
```

## Funcionalidades

### 📝 Agregar Usuarios
- Completa el formulario con los datos del usuario
- Los campos requeridos: Nombre, Email, Teléfono, Departamento
- Click en "Agregar Usuario"

### ✏️ Editar Usuarios
- Click en el botón "Editar" en la tabla
- El formulario se llenará automáticamente con los datos
- Modifica los campos necesarios
- Click en "Actualizar Usuario"

### 🗑️ Eliminar Usuarios
- Click en el botón "Eliminar" en la tabla
- Confirma la eliminación en el diálogo

### 🔍 Buscar Usuarios
- Usa el campo de búsqueda para filtrar usuarios
- La búsqueda funciona en todos los campos (nombre, email, teléfono, departamento)
- Click en "Limpiar" para mostrar todos los usuarios

## Datos Almacenados

La aplicación almacena los siguientes datos por usuario:
- **ID**: Identificador único (auto-generado)
- **Nombre**: Nombre completo del usuario
- **Email**: Correo electrónico (único)
- **Teléfono**: Número de teléfono
- **Departamento**: Departamento al que pertenece

## Tecnologías Utilizadas

- **HTML5**: Estructura semántica
- **CSS3**: Estilos modernos con Flexbox y Grid
- **TypeScript**: Lógica de la aplicación
- **IndexedDB API**: Almacenamiento local del navegador
- **JavaScript ES2020**: Funciones modernas

## Características Técnicas

### IndexedDB
- Base de datos orientada a objetos del navegador
- Almacenamiento persistente
- Soporte para transacciones
- Índices para búsquedas eficientes

### TypeScript
- Tipado estático
- Clases y interfaces
- Async/await para operaciones asíncronas
- Manejo de errores robusto

### CSS
- Diseño responsive con Media Queries
- Animaciones y transiciones suaves
- Variables CSS para mantenimiento
- Gradientes modernos

## Navegadores Compatibles

La aplicación es compatible con navegadores modernos que soportan:
- IndexedDB API
- ES2020 JavaScript
- CSS Grid y Flexbox

Navegadores recomendados:
- Chrome 80+
- Firefox 75+
- Safari 13+
- Edge 80+


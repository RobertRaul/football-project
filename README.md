# Football Fields App

Una aplicación móvil completa para descubrir y reservar canchas de fútbol en tu ciudad. Desarrollada con React Native + Expo para el frontend y FastAPI + Supabase para el backend.

## Características

### Para Usuarios
- Ver canchas de fútbol disponibles en la ciudad
- Mapa interactivo con ubicación de canchas
- Información detallada de cada cancha (fotos, ubicación, contacto, precios)
- Sistema de comentarios y calificaciones
- Guardar canchas favoritas (requiere registro)
- Modo oscuro y claro
- Navegación intuitiva

### Técnicas
- Arquitectura escalable y modular
- Sistema de autenticación con Supabase
- API RESTful con FastAPI
- Base de datos PostgreSQL con Supabase
- Búsqueda y filtrado de canchas
- Búsqueda por proximidad geográfica
- Preparado para monetización (AdMob)

## Estructura del Proyecto

```
football-project/
├── mobile/                 # Aplicación React Native + Expo
│   ├── src/
│   │   ├── components/    # Componentes reutilizables
│   │   ├── screens/       # Pantallas de la app
│   │   ├── navigation/    # Configuración de navegación
│   │   ├── contexts/      # Context API (Theme, Auth)
│   │   ├── services/      # Servicios (API, Supabase)
│   │   ├── constants/     # Constantes y temas
│   │   ├── types/         # Tipos TypeScript
│   │   └── utils/         # Utilidades
│   ├── App.tsx            # Componente principal
│   ├── package.json       # Dependencias
│   └── app.json           # Configuración Expo
│
└── backend/               # API FastAPI
    ├── app/
    │   ├── api/           # Endpoints REST
    │   ├── core/          # Configuración
    │   ├── db/            # Conexión a base de datos
    │   ├── models/        # Modelos de datos
    │   ├── schemas/       # Schemas Pydantic
    │   └── main.py        # Aplicación principal
    ├── requirements.txt   # Dependencias Python
    ├── Dockerfile         # Configuración Docker
    └── supabase_schema.sql # Schema de base de datos
```

## Prerequisitos

- Node.js 18+ y npm/yarn
- Python 3.11+
- Cuenta de Supabase
- Expo CLI (`npm install -g expo-cli`)
- (Opcional) Docker para despliegue del backend

## Instalación

### 1. Configurar Supabase

1. Crear un proyecto en [Supabase](https://supabase.com)
2. En el SQL Editor, ejecutar el script `backend/supabase_schema.sql`
3. Copiar la URL y las API keys del proyecto

### 2. Backend (FastAPI)

```bash
cd backend

# Crear entorno virtual
python -m venv venv
source venv/bin/activate  # En Windows: venv\Scripts\activate

# Instalar dependencias
pip install -r requirements.txt

# Configurar variables de entorno
cp .env.example .env
# Editar .env con tus credenciales de Supabase

# Ejecutar servidor de desarrollo
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

El backend estará disponible en `http://localhost:8001`

API Docs: `http://localhost:8001/docs`

### 3. Frontend (React Native + Expo)

```bash
cd mobile

# Instalar dependencias
npm install
# o
yarn install

# Configurar variables de entorno
cp .env.example .env
# Editar .env con tus credenciales

# Ejecutar app
npm start
# o
yarn start
```

Opciones:
- Presiona `i` para iOS Simulator
- Presiona `a` para Android Emulator
- Escanea el QR con Expo Go en tu teléfono

## Variables de Entorno

### Backend (.env)

```env
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_KEY=your_supabase_anon_key
SUPABASE_SERVICE_KEY=your_service_key
SECRET_KEY=your-secret-key
```

### Frontend (.env)

```env
EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
EXPO_PUBLIC_API_URL=http://localhost:8001/api
EXPO_PUBLIC_GOOGLE_MAPS_API_KEY=your_google_maps_key
```

## Despliegue

### Backend con Docker

```bash
cd backend

# Construir imagen
docker build -t football-fields-api .

# Ejecutar contenedor
docker run -d -p 8000:8000 --env-file .env football-fields-api
```

### Frontend con EAS Build (Expo)

```bash
cd mobile

# Instalar EAS CLI
npm install -g eas-cli

# Login a Expo
eas login

# Configurar proyecto
eas build:configure

# Build para Android
eas build --platform android

# Build para iOS
eas build --platform ios
```

## API Endpoints

### Fields
- `GET /api/fields` - Listar todas las canchas
- `GET /api/fields/{id}` - Obtener cancha por ID
- `GET /api/fields/search?q={query}` - Buscar canchas
- `GET /api/fields/nearby?lat={lat}&lng={lng}&radius={km}` - Canchas cercanas
- `POST /api/fields` - Crear cancha (admin)
- `PUT /api/fields/{id}` - Actualizar cancha (admin)
- `DELETE /api/fields/{id}` - Eliminar cancha (admin)

### Comments
- `GET /api/fields/{id}/comments` - Obtener comentarios de una cancha
- `POST /api/comments` - Crear comentario
- `DELETE /api/comments/{id}` - Eliminar comentario

### Favorites
- `GET /api/users/{id}/favorites` - Obtener favoritos del usuario
- `GET /api/favorites/check?user_id={id}&field_id={id}` - Verificar favorito
- `POST /api/favorites` - Agregar favorito
- `DELETE /api/favorites/{id}` - Eliminar favorito

## Tecnologías Utilizadas

### Frontend
- React Native
- Expo
- TypeScript
- React Navigation
- Supabase Client
- React Native Maps
- Axios

### Backend
- FastAPI
- Python 3.11
- Supabase (PostgreSQL)
- Pydantic
- Uvicorn

## Roadmap / Funcionalidades Futuras

- [ ] Sistema de reservas en tiempo real
- [ ] Pagos integrados (Stripe/MercadoPago)
- [ ] Notificaciones push
- [ ] Chat entre usuarios y dueños de canchas
- [ ] Sistema de torneos
- [ ] Integración con AdMob para monetización
- [ ] Panel de administración web
- [ ] Analytics y reportes

## Contribución

Las contribuciones son bienvenidas. Por favor:

1. Fork el proyecto
2. Crea tu feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push al branch (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## Licencia

Este proyecto está bajo la Licencia MIT.

## Soporte

Para preguntas o soporte, por favor abre un issue en GitHub.

---

Desarrollado con ❤️ para la comunidad de fútbol

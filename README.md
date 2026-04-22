# 🔍 Consulta SAIME Aliado

Una Progressive Web App (PWA) moderna, rápida y elegante para la consulta de cédulas venezolanas en tiempo real, conectada a la base de datos de SAIME a través de `cedula.com.ve`.

![Version](https://img.shields.io/badge/version-1.0.0-orange)
![PWA](https://img.shields.io/badge/PWA-Ready-success)
![Firebase](https://img.shields.io/badge/Hosted_on-Firebase-yellow?logo=firebase)

## ✨ Características

- **Consulta en tiempo real**: Validación instantánea de cédulas (V/E).
- **Diseño Premium**: Interfaz inspirada en la estética de Movilnet (Naranja/Blanco) con micro-animaciones fluidas.
- **Resiliencia CORS**: Implementación multi-proxy (Codetabs, AllOrigins, ThingProxy) para asegurar la conexión incluso bajo restricciones de red.
- **PWA (Instalable)**: Funciona como una aplicación nativa en Android e iOS, con soporte para modo offline gracias a Vite PWA.
- **Integración Firebase**: Hosting y analíticas integradas.

## 🚀 Tecnologías

- **Core**: HTML5, Vanilla CSS3, JavaScript (ES6+).
- **Herramientas**: [Vite](https://vitejs.dev/) (Bundler), [Vite PWA Plugin](https://vite-pwa-org.netlify.app/).
- **Backend**: Firebase Hosting & Analytics.
- **API**: [cedula.com.ve](https://cedula.com.ve).

## 🛠️ Instalación y Desarrollo

1. **Clonar el repositorio**
   ```bash
   git clone <url-del-repositorio>
   cd "Consulta Saime"
   ```

2. **Instalar dependencias**
   ```bash
   npm install
   ```

3. **Ejecutar en desarrollo**
   ```bash
   npm run dev
   ```

4. **Construir para producción**
   ```bash
   npm run build
   ```

## 🌐 Despliegue

El proyecto está configurado para desplegarse en Firebase Hosting:

```bash
# Iniciar sesión en Firebase (si no lo has hecho)
npx firebase login

# Desplegar a producción
npx firebase deploy
```

## 🔑 Configuración de API

El proyecto utiliza las siguientes credenciales para la consulta (configuradas en `app.js` y `firebase-config.js`):

- **App ID**: `2108`
- **Token**: `f0c0a23476c87c3f36036565f6d14f8e`

## 📄 Licencia

Este proyecto es para uso personal y aliado. Todos los datos son provistos por servicios de terceros y están sujetos a sus términos de uso.

---
Creado con ❤️ para la comunidad de **Aliado**.

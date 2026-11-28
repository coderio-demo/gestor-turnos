# Gestor de turnos

Aplicacion web para gestionar los turnos de una clinica. Los pacientes consultan, reprograman y cancelan sus turnos; el personal de recepcion ve todos los turnos; cada medico consulta su agenda diaria.

- API: Express (TypeScript), datos en memoria cargados desde semillas.
- Interfaz: React + Vite (TypeScript), textos en espanol.
- Sesion: token firmado (HMAC) con sesiones en memoria. La clave de firma se genera cada vez que arranca el servidor, por lo que reiniciar cierra todas las sesiones.

## Requisitos

Node 22 o superior y npm.

## Como correrla

```
npm ci
npm run dev
```

La interfaz queda en http://localhost:5173 y la API en http://localhost:3001. Para una version compilada:

```
npm run build
npm start
```

y abrir http://localhost:3001.

## Usuarios de demostracion

Todos usan la contrasena `demo1234`.

| Correo | Rol |
|---|---|
| lucia.fernandez@clinica.test | Paciente |
| martin.ortega@clinica.test | Paciente |
| carla.benitez@clinica.test | Paciente |
| sofia.ramos@clinica.test | Recepcion |
| andres.molina@clinica.test | Medico |
| valeria.cruz@clinica.test | Medico |
| hernan.paz@clinica.test | Facturacion |

Los turnos de ejemplo estan en marzo de 2031 y los horarios se muestran en UTC.

## Scripts

| Script | Que hace |
|---|---|
| `npm run dev` | API con recarga y Vite en paralelo |
| `npm run build` | Revisa tipos y compila la interfaz en `dist/client` |
| `npm start` | Levanta la API y sirve la interfaz compilada |
| `npm run lint` | ESLint |
| `npm test` | Pruebas con Vitest |

## Estructura

```
src/
  shared/               tipos compartidos entre API e interfaz
  server/
    auth/               contrasenas, tokens, sesiones, roles y middleware
    appointments/       reglas puras, servicio, repositorio en memoria y rutas
    doctors/            listado de medicos, horarios libres y agenda
    users/              usuarios semilla y repositorio
    app.ts              arma la aplicacion Express
    context.ts          conecta las dependencias
  client/               paginas, componentes y cliente de la API
```

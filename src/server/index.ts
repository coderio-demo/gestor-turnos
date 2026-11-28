import express from 'express';
import path from 'node:path';
import { existsSync } from 'node:fs';
import { createApp } from './app';
import { createContext } from './context';

const port = Number(process.env.PORT ?? 3001);
const app = createApp(createContext());

const clientDir = path.resolve(process.cwd(), 'dist/client');
if (existsSync(clientDir)) {
  app.use(express.static(clientDir));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(clientDir, 'index.html'));
  });
}

app.listen(port, () => {
  console.log(`Gestor de turnos escuchando en http://localhost:${port}`);
});

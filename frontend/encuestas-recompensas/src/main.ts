// Programado por Luis Andres.
// Arranca Angular con la configuración general de Encuestados.
import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';

// El arranque monta App y registra los proveedores definidos en appConfig.
bootstrapApplication(App, appConfig).catch((err) => console.error(err));

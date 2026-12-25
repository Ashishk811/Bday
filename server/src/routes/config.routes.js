import { Router } from 'express';
import { createConfigController } from '../controllers/config.controller.js';

export const configRoutes = (options) => Router().get('/', createConfigController(options));

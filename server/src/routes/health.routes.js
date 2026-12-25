import { Router } from 'express';
import { createHealthController } from '../controllers/health.controller.js';

export const healthRoutes = (env) => Router().get('/', createHealthController(env));

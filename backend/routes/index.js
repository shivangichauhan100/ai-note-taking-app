import { Hono } from 'hono';
import { authRoutes } from './auth.js';
import { noteRoutes } from './notes.js';
import { aiRoutes } from './ai.js';

export const routes = new Hono();

routes.route('/auth', authRoutes);
routes.route('/notes', noteRoutes);
routes.route('/ai', aiRoutes);
import { join, resolve } from 'node:path';

export const frontend = resolve(import.meta.dirname, '../..');
export const repository = resolve(frontend, '..');
export const projects = join(frontend, 'projects');
export const examples = join(import.meta.dirname, 'examples');
export const dist = join(frontend, 'dist/run/browser');

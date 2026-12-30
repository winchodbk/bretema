import { defineConfig } from 'vite';

// Rutas relativas: el juego funciona igual en la raíz de un dominio que en usuario.github.io/bretema/.
export default defineConfig({ base: './' });

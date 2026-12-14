import { defineConfig, Plugin, ViteDevServer } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

/**
 * MODO DEMOSTRACIÓN (`npm run demo`): abre la web con datos de ejemplo.
 * No usa Python, Oracle, .env ni Internet. Nada de lo que se registre llega al servidor.
 */

// Se ejecuta en el navegador antes que la aplicación: carga los datos de src/data/seedData.ts
const CARGAR_DATOS = `
import * as S from '/src/data/seedData.ts';
const datos = {
  sedes: S.SEED_SEDES, residentes: S.SEED_RESIDENTES, familiares: S.SEED_FAMILIARES,
  trabajadores: S.SEED_TRABAJADORES, turnos: S.SEED_TURNOS, permisos: S.SEED_PERMISOS,
  incidentes: S.SEED_INCIDENTES, catalogo_dotacion: S.SEED_CATALOGO_DOTACION,
  dotaciones: S.SEED_DOTACIONES_RESIDENTES, categorias_inv: S.SEED_CATEGORIAS_ARTICULOS,
  articulos_inv: S.SEED_ARTICULOS_CATALOGO, bodegas_inv: S.SEED_BODEGAS_SEDE,
  stock_inv: S.SEED_INVENTARIO_STOCK, movimientos_inv: S.SEED_MOVIMIENTOS_INVENTARIO,
  traslados_inv: S.SEED_TRASLADOS_SEDES, tiempos_comida: S.SEED_TIEMPOS_COMIDA,
  niveles_espesante: S.SEED_NIVELES_ESPESANTE, planes_nutricionales: S.SEED_PLANES_NUTRICIONALES,
  minutas_semanales: S.SEED_MINUTAS_SEMANALES, registros_alimentacion: S.SEED_REGISTROS_ALIMENTACION
};
const operacion = {
  tareas: S.SEED_TAREAS, consentimientos: S.SEED_CONSENTIMIENTOS, signos: S.SEED_SIGNOS, suministros: S.SEED_SUMINISTROS
};
if (localStorage.getItem('samanya_demo') !== '3') {
  for (const k in datos) localStorage.setItem('samanya_admin_' + k, JSON.stringify(datos[k]));
  localStorage.setItem('samanya_active_sede_id', '1');
  for (const k in operacion) localStorage.setItem('samanya_operacion_' + k, JSON.stringify(operacion[k]));
  localStorage.setItem('samanya_demo', '3');
}
document.title = 'DEMO · Samanya';
`;

const aSnake = (o: Record<string, any>) =>
  Object.fromEntries(Object.entries(o).map(([k, v]) => [k.replace(/[A-Z]/g, (l) => '_' + l.toLowerCase()), v]));

async function responder(server: ViteDevServer, ruta: string, p: Record<string, any>) {
  const S = await server.ssrLoadModule('/src/data/seedData.ts');
  const deSede = (x: any) => !p.idCentro || x.idCentro === Number(p.idCentro);

  if (ruta.includes('pr_autenticar')) {
    const esAdmin = p.usuario === 'admin';
    return {
      success: true,
      token: 'demo',
      user: {
        id: esAdmin ? 1 : 2,
        username: p.usuario,
        email: 'demo@ejemplo.test',
        nombreCompleto: 'Usuario Demostración',
        rol: esAdmin ? 'ADMIN' : 'CUIDADOR',
        nombreRol: esAdmin ? 'Administrador' : 'Cuidador',
        idOrganizacion: 1
      }
    };
  }
  if (ruta.includes('p_consultar_censo')) return { success: true, data: S.SEED_RESIDENTES.filter(deSede).map(aSnake) };
  if (ruta.includes('p_consultar_empleados')) return { success: true, data: S.SEED_TRABAJADORES.filter(deSede).map(aSnake) };
  if (ruta.includes('p_consultar_acudientes')) return { success: true, data: S.SEED_FAMILIARES.map(aSnake) };
  if (ruta.includes('fn_listar_centros_json')) return { success: true, data: S.SEED_SEDES };
  if (ruta.includes('pr_consultar_catalogo')) {
    return {
      success: true,
      data: S.SEED_CATALOGO_DOTACION.map((c: any) => ({ ...aSnake(c), es_sugerido_ingreso: c.esSugeridoIngreso ? 1 : 0 }))
    };
  }
  return { success: true };
}

function demoPlugin(): Plugin {
  return {
    name: 'samanya-demo',
    transformIndexHtml: () => [
      { tag: 'script', attrs: { type: 'module' }, children: CARGAR_DATOS, injectTo: 'head' }
    ],
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (!req.url?.startsWith('/api/')) return next();
        let cuerpo = '';
        req.on('data', (c) => (cuerpo += c));
        req.on('end', async () => {
          res.setHeader('Content-Type', 'application/json');
          try {
            const payload = req.headers['content-type']?.includes('json') && cuerpo ? JSON.parse(cuerpo) : {};
            res.end(JSON.stringify(await responder(server, req.url!, payload)));
          } catch (err: any) {
            res.statusCode = 500;
            res.end(JSON.stringify({ success: false, error: err.message }));
          }
        });
      });
    }
  };
}

export default defineConfig({
  plugins: [demoPlugin(), react(), tailwindcss()],
  define: { 'import.meta.env.VITE_CLAVE_PRUEBA': JSON.stringify('demo') },
  cacheDir: 'node_modules/.vite-demo',
  server: { port: 3001, strictPort: true, open: true }
});

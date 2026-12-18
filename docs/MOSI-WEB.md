# MOSI Web

Ruta: `/#mosi`. Terminal web independiente del MOSI personal. Carga de cinco segundos al entrar por primera vez durante la sesión de navegador, con opción de omitir y repetir. No repite la carga al cambiar de panel ni al conversar. La introducción respeta movimiento reducido.

## Estado del motor

El usuario eligió dejar la conexión preparada y decidir proveedor después. No hay respuestas predefinidas que simulen IA. GET /api/chat informa disponibilidad; con la configuración incompleta el envío queda deshabilitado. El frontend no contiene claves ni accede al entorno MOSI personal.

## Activación posterior en Vercel

Configurar variables de servidor desde `.env.example`, primero en Preview. No usar prefijo VITE_ ni enviar claves al repositorio. El proveedor debe ofrecer una API compatible con Chat Completions. Revisar su modelo, ruta y costos antes de configurar. La API oficial de DeepSeek cobra por tokens; no se activó ninguna cuenta, suscripción o consumo.

- MOSI_CHAT_ENABLED=true
- MOSI_API_BASE_URL: URL HTTPS base del proveedor (incluyendo /v1 cuando corresponda).
- MOSI_API_KEY, MOSI_MODEL, MOSI_PROVIDER_LABEL.
- UPSTASH_REDIS_REST_URL y UPSTASH_REDIS_REST_TOKEN: Redis REST compatible con EVAL, contador compartido obligatorio. Crear/configurar el recurso solo al decidir la activación.
- MOSI_DAILY_REQUEST_LIMIT: límite global de llamadas por día UTC; por defecto 50, máximo 500. No es un presupuesto monetario: configurar también un límite de gasto en el proveedor. El cupo se consume al intentar la llamada y no se devuelve cuando falla.

El servidor limita tamaño e historial, salida a 700 tokens y espera a 25 segundos. El contador atómico impide superar el cupo entre instancias; falla cerrado si el limitador no está disponible. Origen del navegador limitado al host actual. Esto no sustituye autenticación ni protección contra abuso: antes de abrir el servicio con saldo, configurar protección por IP/bot en el despliegue y presupuesto en el proveedor. Una persona podría agotar el cupo compartido.

Para conversaciones activas, el contenido se envía al proveedor elegido; se informa junto al formulario. El código no persiste el chat en servidor ni almacenamiento del navegador. Los mensajes solo viven en memoria de la pestaña.

## Material pendiente

No se encontraron capturas de interfaz v4.0 en el repositorio público mosi-demo. La sección Acerca de MOSI reserva su presentación, sin imágenes ni capacidades inventadas. Monti usa una gráfica conceptual identificada, no una captura real. Google apunta al perfil público de Pau. Learn HTML y Learn PWA, del 7/12/2026, fueron comprobadas en la vista pública del perfil mediante el navegador conectado el 17/12/2026. Microsoft se describe como formación en cinco módulos según el informe guardado; falta enlace personal de acreditación.

## Revisión

`npm run build` y `npm test`. Revisar visualmente desktop y móvil, entrada de cinco segundos, omitir, repetir, hash directo, regreso al portafolio, navegación con teclado y estado del proveedor. `vite dev` no ejecuta funciones de Vercel: en local el frontend muestra IA pendiente; el handler se comprueba con pruebas unitarias. Para integración desplegada usar Preview de Vercel.

Fuentes consultadas el 17/12/2026:
- https://api-docs.deepseek.com/
- https://api-docs.deepseek.com/quick_start/pricing/

## Resultado de la preview

Build de producción y 10 pruebas del servidor aprobados. Revisión en la preview de Vercel: carga medida de 5043 ms; navegación entre herramientas y chat; selección de tarea; limpiar conversación; regreso a proyectos; Monti y formación presentes; sin errores de consola. Anchos de 390 y 360 px sin desbordes horizontales. El chat conservó su estado honesto de conexión pendiente. No se ejecutaron llamadas a un proveedor real. El frontend envía como máximo los cinco mensajes recientes, recortados a 2000 caracteres cada uno, para conservar el límite total de entrada.

## Red Genesis y carga Matrix

La ruta `/#mosi-red-genesys` presenta MOSI ASSIST 4.0.1 PUBLIC RED GENESIS. Datos y enlaces de descarga obtenidos de la release pública `v4.0.1-red-genesis` de K47SUM070/mosi-demo. Se conservan los nombres oficiales Red Genesis y el estado prerelease. Dos tarjetas enlazan directamente a los assets Linux x64 (TAR.GZ, 84184875 bytes) y Windows x64 (ZIP, 45440404 bytes). También se enlazan las notas, el repositorio y SHA256SUMS.txt. No se ejecutaron los paquetes ni se revalidaron sus binarios en esta intervención.

La galería usa las imágenes aportadas por Pau: hoja Mini Pau P3 y concepto de terminal con título MOSI Assist 3.1. Se etiquetan como referencia visual; no se atribuyen como capturas actuales de v4.0.1. La ficha comunica que offline usa un catálogo simulado y que online no está validado en esa entrega, según sus notas oficiales.

La intro web conserva cinco segundos y sesión de navegador. El nuevo componente MosiBoot usa lluvia de caracteres CSS decorativa, logo MOSI en SVG con llenado progresivo, detalles de circuito y porcentaje. No lee sensores ni simula diagnósticos. Incluye omitir, repetir desde terminal y movimiento reducido.

## Globo y retoque de terminal

MOSI incorpora un globo Canvas con 2208 puntos terrestres derivados de Natural Earth (world-atlas 2.x, land-110m), proyección ortográfica y giro limitado a 15 FPS. El punto del visitante comparte la proyección y desaparece en el hemisferio trasero. Controles de pausa y centrado; animación detenida cuando el documento está oculto o el canvas fuera de vista. Movimiento reducido inicia en pausa. El panel se adapta también a móvil.

GET /api/location usa los encabezados x-vercel-ip-latitude, x-vercel-ip-longitude y x-vercel-ip-country del despliegue. Retorna coordenadas redondeadas a una decimal y país; nunca retorna IP, ciudad, dirección ni otros encabezados. Respuesta privada sin caché en navegador/CDN. No consulta proveedores externos, no persiste datos, no usa GPS y no solicita permisos de ubicación. Si faltan datos, no dibuja punto y dice ubicación no disponible. La posición es aproximada y puede representar una VPN/proxy o al proveedor de Internet.

La lluvia ambiental tiene 22 columnas CSS decorativas y botón de pausa. Las fuentes MOSI Mono (JetBrains Mono) y MOSI Display (Space Grotesk) se sirven localmente, solo para la pestaña MOSI. Licencias conservadas en public/fonts. El retoque no cambia la paleta principal del portafolio ni activa un motor IA.

Fuentes:
- https://vercel.com/docs/headers/request-headers
- https://github.com/topojson/world-atlas (Natural Earth; licencia ISC incluida)
- https://fontsource.org/fonts/jetbrains-mono
- https://fontsource.org/fonts/space-grotesk

Pruebas: 15 aprobadas, incluyendo ausencia de ubicación, coordenadas cero y fuera de rango, redondeo, encabezados sin caché y proyección frontal/trasera. Build de producción aprobado. Preview visual pendiente antes de publicar.

## Portafolio Verde Fósforo / Red Genesis rojo

Dirección visual elegida por Pau: concepto 01. Inicio y MOSI comparten verde fósforo, oliva y negro con paneles translúcidos y lluvia k47sum070, M0S1 y números. Chakra Petch se aloja localmente para los títulos (licencia en public/fonts). Proyectos, música, formación, contactos y laboratorio existentes se conservan.

BrandSignature presenta en las tres áreas la firma «Desarrollado por k47sum070 / Developed by k47sum070» y el lema «Cooperación antes que competición / Cooperation over competition». Inicio también muestra el lema debajo del hero.

Red Genesis conserva su identidad roja y tiene bienvenida independiente de cinco segundos, omitir/repetir y una clave de sesión separada de MOSI. Las descargas oficiales y la galería se conservan.

Arcade: Snake se trasladó a la sección Juegos, manteniendo controles y récord de sesión. Hit & Run usa exactamente https://shar-wasm.cjoseph.workers.dev/?skipmovie como enlace externo, identificado como proyecto de terceros. No se rehostea ni se incorpora su contenido. Las tarjetas de juego propio y Max Payne 1 (Matrix/Hitman mods) son Próximamente / Coming soon sin enlaces de descarga ni fecha prometida. No se accedió al disco del usuario.

La integración del proveedor IA sigue pendiente. Este cambio no compra ni configura dominio nuevo.

Preview Verde Fósforo validada: Snake inicia y pausa, Hit & Run mantiene el URL exacto, tarjetas futuras visibles, créditos bilingües presentes, bienvenida roja aproximadamente cinco segundos y omitir/repetir funcionan. Inicio y Red Genesis sin desbordes a 390/360 px; sin errores de consola. Ajuste final de menú fijo y bienvenida para pantallas de poca altura.

## Bienvenida CRT aprobada

Pau aprobó el boceto BOCETO_CARGA_CRT_K47SUM070.gif. La bienvenida anterior de 2,3 segundos se reemplaza por CrtWelcome: monitor CRT aprobado (WebP 76 KB), logo k47sum070 y elementos de interfaz renderizados como HTML/CSS, no un GIF en bucle.

Duración: 6000 ms, con salida suave en los últimos 300 ms y paso al contenido real. La barra es visual, no un diagnóstico ni una medición de descarga. Aparece una vez por sesión con clave nueva paujbc-crt-welcome-v1. Omitir o Escape cierran y recuerdan la bienvenida; una imagen fallida también libera el contenido. Movimiento reducido omite la intro. Durante el modal, root queda inert y el scroll bloqueado; se restauran al salir. Las bienvenidas de MOSI y Red Genesis conservan sus claves y duraciones independientes.

Build y 15 pruebas existentes aprobados. Preview de interacción y tamaños pendiente antes del despliegue.

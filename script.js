document.addEventListener('DOMContentLoaded', () => {
    const navButtons = Array.from(document.querySelectorAll('.nav-button'));
    const contentSections = Array.from(document.querySelectorAll('.content-section'));
    const contentArea = document.getElementById('content-area');
    const mainNav = document.getElementById('main-nav');
    const backToTopButton = document.getElementById('back-to-top');
    const themeToggle = document.getElementById('theme-toggle');
    const toastEl = document.getElementById('site-toast');

    const prefersReduce = Boolean(
        window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );

    let eCharts = {};
    let currentAxisId = 'eje1';
    let toastTimer = null;

    const AXIS_META = {
        eje1: { name: 'Infraestructura', slug: 'infraestructura' },
        eje2: { name: 'Economía', slug: 'economia' },
        eje3: { name: 'Seguridad', slug: 'seguridad' },
        eje4: { name: 'Gobierno', slug: 'gobierno' },
        eje5: { name: 'Salud', slug: 'salud' },
        eje6: { name: 'Sostenibilidad', slug: 'sostenibilidad' },
        eje7: { name: 'Deporte', slug: 'deporte' }
    };

    const SLUG_TO_AXIS = Object.fromEntries(
        Object.entries(AXIS_META).map(([id, meta]) => [meta.slug, id])
    );

    const AXIS_ORDER = Object.keys(AXIS_META);

    // Íconos SVG minimalistas (trazo consistente en cualquier dispositivo)
    const ICONS = {
        bus: '<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 6v6"/><path d="M16 6v6"/><path d="M2 12h20"/><path d="M7 18h.01"/><path d="M17 18h.01"/><rect x="4" y="4" width="16" height="16" rx="3"/><path d="M6 20v1"/><path d="M18 20v1"/></svg>',
        plaza: '<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 16.8l-6.2 4.5 2.4-7.4L2 9.4h7.6z"/></svg>',
        road: '<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20L8 4"/><path d="M20 20L16 4"/><path d="M12 6v2"/><path d="M12 11v2"/><path d="M12 16v3"/></svg>',
        bulb: '<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/></svg>',
        rocket: '<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/></svg>',
        sprout: '<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 20h10"/><path d="M10 20c5.5-2.5.8-6.4 3-10"/><path d="M9.5 9.4c1.1.8 1.8 2.2 2.3 3.7-2 .4-3.5.4-4.8-.3-1.2-.6-2.3-1.9-3-4.2 2.8-.5 4.4 0 5.5.8z"/><path d="M14.1 6a7 7 0 0 0-1.1 4c1.9-.1 3.3-.6 4.3-1.4 1-1 1.6-2.3 1.7-4.6-2.7.1-4 1-4.9 2z"/></svg>',
        map: '<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/><line x1="9" y1="3" x2="9" y2="18"/><line x1="15" y1="6" x2="15" y2="21"/></svg>',
        store: '<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7"/><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4"/><path d="M2 7h20"/></svg>',
        shield: '<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
        bell: '<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>',
        camera: '<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/></svg>',
        scale: '<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="M7 21h10"/><path d="M12 3v18"/><path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2"/></svg>',
        landmark: '<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="22" x2="21" y2="22"/><line x1="6" y1="18" x2="6" y2="11"/><line x1="10" y1="18" x2="10" y2="11"/><line x1="14" y1="18" x2="14" y2="11"/><line x1="18" y1="18" x2="18" y2="11"/><polygon points="12 2 20 7 4 7"/></svg>',
        eye: '<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>',
        smartphone: '<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="14" height="20" x="5" y="2" rx="2" ry="2"/><line x1="12" y1="18" x2="12.01" y2="18"/></svg>',
        wrench: '<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>',
        heart: '<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>',
        activity: '<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>',
        brain: '<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z"/><path d="M12 5a3 3 0 1 1 5.997.125 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18Z"/></svg>',
        users: '<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
        sun: '<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>',
        droplet: '<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>',
        recycle: '<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 19H4.815a1.83 1.83 0 0 1-1.57-.881 1.785 1.785 0 0 1-.004-1.784L7.196 9.5"/><path d="M11 19h8.2a1.8 1.8 0 0 0 1.55-.89 1.78 1.78 0 0 0 0-1.78l-1.22-2.11"/><path d="m14 16-3 3 3 3"/><path d="M8.293 13.596 7.196 9.5 3.1 10.598"/><path d="m9.344 5.811 1.093-1.892A1.83 1.83 0 0 1 11.985 3a1.784 1.784 0 0 1 1.546.888l3.943 6.843"/><path d="m13.378 9.633 4.096 1.098 1.097-4.096"/></svg>',
        tree: '<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m17 14 3 3.3a1 1 0 0 1-.7 1.7H4.7a1 1 0 0 1-.7-1.7L7 14h-.3a1 1 0 0 1-.7-1.7L9 9h-.2A1 1 0 0 1 8 7.3L12 3l4 4.3a1 1 0 0 1-.8 1.7H15l3 3.3a1 1 0 0 1-.7 1.7H17Z"/><path d="M12 22v-3"/></svg>',
        stadium: '<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M12 5v14"/><circle cx="12" cy="12" r="3"/></svg>',
        bike: '<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18.5" cy="17.5" r="3.5"/><circle cx="5.5" cy="17.5" r="3.5"/><circle cx="15" cy="5" r="1"/><path d="M12 17.5V14l-3-3 4-3 2 3h2"/></svg>',
        dribbble: '<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M19.13 5.09C15.22 9.14 10 10.44 2.25 10.94"/><path d="M21.75 12.84c-6.62-1.41-12.14 1-16.38 6.32"/><path d="M8.56 2.75c4.37 6 6 9.42 8 17.72"/></svg>',
        trophy: '<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>'
    };

    function getThemeColor(varName, fallback) {
        return getComputedStyle(document.documentElement).getPropertyValue(varName).trim() || fallback;
    }

    function showToast(message) {
        if (!toastEl) return;
        toastEl.textContent = message;
        toastEl.hidden = false;
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
            toastEl.hidden = true;
        }, 2800);
    }

    // Gestión de tema Día / Noche
    function applyTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        try { localStorage.setItem('theme', theme); } catch {}
        if (themeToggle) {
            const iconSpan = themeToggle.querySelector('.icon');
            const labelSpan = themeToggle.querySelector('.theme-label');
            if (iconSpan) iconSpan.textContent = theme === 'night' ? '☀️' : '🌙';
            if (labelSpan) labelSpan.textContent = theme === 'night' ? 'Modo día' : 'Modo noche';
        }
        const metaTheme = document.querySelector('meta[name="theme-color"]');
        if (metaTheme) {
            metaTheme.setAttribute('content', theme === 'night' ? '#08101a' : '#0284c7');
        }
        try { refreshVisibleCharts(); } catch {}
    }

    const storedTheme = (() => {
        try { return localStorage.getItem('theme'); } catch { return null; }
    })();
    applyTheme(storedTheme === 'day' || storedTheme === 'night' ? storedTheme : 'night');

    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            const current = document.documentElement.getAttribute('data-theme');
            applyTheme(current === 'night' ? 'day' : 'night');
        });
    }

    // 7 ejes · 28 propuestas completas (tono profesional, claro y cercano)
    const proposals = {
        eje1: [
            {
                id: 'movilidad_inteligente',
                icon: 'bus',
                title: 'Movilidad para Todos',
                desc: 'Arrancamos una micro-red municipal con 4 eco-autobuses para conectar la cabecera con nuestras comunidades mediante horarios puntuales, tarifas accesibles y una app sencilla para ver en tiempo real dónde viene tu unidad.',
                counter: 4,
                counterLabel: 'Eco-Autobuses Municipales',
                counterSub: 'Horarios públicos · Menos tiempo de espera',
                details: '<p><strong>Qué cambia en tu día a día:</strong> Llegas a tiempo al trabajo, la escuela o una consulta médica sin gastar de más ni esperar sin certeza en la carretera.</p><p class="mt-2"><strong>Cómo se logra:</strong> Rutas planeadas para San José de Gracia, Citala, La Puerta y delegaciones vecinas, con paradas seguras, iluminadas y monitoreo en vivo.</p><div class="schedule-callout"><p>Ejemplo de Ruta Piloto (Citala – Teocuitatlán):</p><p>Lunes a viernes: 6:30 • 9:00 • 15:30 • 18:00</p></div><p class="mt-2 text-xs text-muted"><em>Desde tu celular podrás consultar la ubicación del autobús, el tiempo estimado de llegada y los lugares disponibles.</em></p>'
            },
            {
                id: 'plaza_principal',
                icon: 'plaza',
                title: 'Plazas y Espacios Dignos',
                desc: 'Rehabilitación integral de la plaza principal y rescate gradual de jardines y plazas en todas las comunidades, con buena sombra, accesibilidad y mantenimiento permanente.',
                chart: 'plaza_calidad_chart',
                details: '<p><strong>Qué cambia en tu día a día:</strong> Recuperamos lugares limpios, seguros y agradables donde niñas, jóvenes y adultos mayores puedan convivir por la tarde y donde el comercio local tenga más vida.</p><p class="mt-2"><strong>Cómo se logra:</strong> Intervenciones diseñadas junto con vecinos de cada localidad y cuadrillas fijas de mantenimiento para que no vuelvan al abandono.</p>'
            },
            {
                id: 'calles_para_siempre',
                icon: 'road',
                title: 'Calles y Caminos Duraderos',
                desc: 'Reconstrucción con concreto hidráulico en vialidades clave de la cabecera y un programa permanente de rehabilitación de caminos rurales y sacacosechas.',
                chart: 'calles_caminos_chart',
                details: '<p><strong>Qué cambia en tu día a día:</strong> Dejas de dañar tu vehículo en baches y evitas que en temporada de lluvias las comunidades queden incomunicadas o se pierdan cosechas al trasladarlas.</p><p class="mt-2"><strong>Cómo se logra:</strong> Obras con base bien compactada, drenaje pluvial y un calendario anual de mantenimiento preventivo antes de cada temporal.</p>'
            },
            {
                id: 'iluminacion_inteligente',
                icon: 'bulb',
                title: 'Alumbrado Público 100% LED',
                desc: 'Renovación completa del alumbrado público a tecnología LED en cada colonia, delegación y ranchería, para caminar con tranquilidad al caer la noche.',
                chart: 'alumbrado',
                details: '<p><strong>Qué cambia en tu día a día:</strong> Calles, paradas y accesos mejor iluminados reducen riesgos para estudiantes, trabajadores y familias que regresan tarde a casa.</p><p class="mt-2"><strong>Cómo se logra:</strong> Sustitución por etapas con luminarias eficientes que ahorran más del 60% en consumo eléctrico municipal, liberando presupuesto para más servicios.</p>'
            }
        ],
        eje2: [
            {
                id: 'incubadora',
                icon: 'rocket',
                title: 'Incubadora de Negocios Itinerante',
                desc: 'Asesoría práctica, capacitación financiera y acceso a microcréditos que visitan directamente las comunidades para impulsar a quienes desean iniciar o hacer crecer su negocio.',
                chart: 'emprendedores',
                details: '<p><strong>Qué cambia en tu día a día:</strong> No necesitas salir del municipio ni enfrentar trámites confusos para formalizar una idea, mejorar tus ventas o acceder a capital semilla.</p><p class="mt-2"><strong>Cómo se logra:</strong> Módulos itinerantes con acompañamiento paso a paso, vinculación con programas estatales y seguimiento cercano a cada emprendimiento.</p>'
            },
            {
                id: 'campo_fuerte',
                icon: 'sprout',
                title: 'Campo Fuerte y Rentable',
                desc: 'Respaldo directo a productores de cabecera y comunidades mediante insumos a menor costo, tecnificación y apoyo para dar valor agregado a sus cosechas.',
                chart: 'campo',
                details: '<p><strong>Qué cambia en tu día a día:</strong> El trabajo en la tierra rinde más, se reducen costos de producción y las familias del campo obtienen precios más justos por lo que cosechan.</p><p class="mt-2"><strong>Cómo se logra:</strong> Compras consolidadas de insumos, asesoría agronómica práctica y gestión de un centro local de acopio y transformación.</p>'
            },
            {
                id: 'destino_autentico',
                icon: 'map',
                title: 'Ruta Turística Comunitaria',
                desc: 'Una ruta organizada que ponga en valor nuestra gastronomía, artesanías, historia y paisajes naturales, atrayendo visitantes durante todo el año.',
                chart: 'turismo',
                details: '<p><strong>Qué cambia en tu día a día:</strong> Más visitantes significan ingresos directos para cocineras tradicionales, artesanos, comercios locales y familias de la zona rural.</p><p class="mt-2"><strong>Cómo se logra:</strong> Señalética cuidada, calendario cultural regional, capacitación en hospitalidad y promoción digital coordinada con las comunidades.</p>'
            },
            {
                id: 'mercado_moderno',
                icon: 'store',
                title: 'Mercados y Tianguis Dignos',
                desc: 'Modernización del mercado municipal con mejores condiciones de higiene y comodidad, junto con "Días de Plaza" semanales en las comunidades más grandes.',
                chart: 'mercado_visitantes_chart',
                details: '<p><strong>Qué cambia en tu día a día:</strong> Compras productos frescos en espacios dignos y los productores locales venden directo a las familias, sin perder ganancias con intermediarios.</p><p class="mt-2"><strong>Cómo se logra:</strong> Mejora de instalaciones, ordenamiento consensuado con locatarios y difusión permanente del consumo local.</p>'
            }
        ],
        eje3: [
            {
                id: 'policia_proximidad',
                icon: 'shield',
                title: 'Policía de Proximidad en tu Comunidad',
                desc: 'Patrullas y oficiales cercanos asignados de forma constante en cabecera y delegaciones principales, con mejor capacitación y atención oportuna ante emergencias.',
                chart: 'policia_respuesta',
                details: '<p><strong>Qué cambia en tu día a día:</strong> Vuelves a conocer por nombre a los policías que cuidan tu zona y recibes respuesta en menos de 5 minutos en áreas prioritarias cuando más lo necesitas.</p><p class="mt-2"><strong>Cómo se logra:</strong> Sectorización por comunidades, equipamiento digno para los elementos, certificación continua y evaluación ciudadana del servicio.</p>'
            },
            {
                id: 'red_vecinal',
                icon: 'bell',
                title: 'Red Vecinal de Alerta',
                desc: 'Comunicación directa y ordenada entre vecinos y policía mediante grupos organizados por colonia y comunidad, apoyados por una herramienta de reporte rápido.',
                chart: 'vecinos',
                details: '<p><strong>Qué cambia en tu día a día:</strong> Ante cualquier situación sospechosa o emergencia, sabes exactamente dónde avisar y cuentas con una red vecinal respaldada por la autoridad.</p><p class="mt-2"><strong>Cómo se logra:</strong> Enlaces comunitarios voluntarios, protocolos claros de atención y coordinación directa con la cabina municipal las 24 horas.</p>'
            },
            {
                id: 'escudo_urbano',
                icon: 'camera',
                title: 'Escudo Urbano C5i',
                desc: 'Videovigilancia inteligente y arcos lectores de placas en los accesos al municipio y puntos estratégicos de cabecera y comunidades.',
                chart: 'escudo_urbano_chart',
                details: '<p><strong>Qué cambia en tu día a día:</strong> Mayor prevención del robo y herramientas objetivas para identificar vehículos o incidentes con rapidez, protegiendo el patrimonio de las familias.</p><p class="mt-2"><strong>Cómo se logra:</strong> Instalación gradual conectada al centro de monitoreo estatal C5i, con mantenimiento garantizado y respeto a la privacidad ciudadana.</p>'
            },
            {
                id: 'justicia_civica',
                icon: 'scale',
                title: 'Justicia Cívica Itinerante',
                desc: 'Jueces cívicos que visitan periódicamente las comunidades para mediar conflictos vecinales mediante el diálogo y atender faltas que alteran la convivencia.',
                chart: 'justicia_civica_chart',
                details: '<p><strong>Qué cambia en tu día a día:</strong> Los problemas cotidianos entre vecinos —ruido, linderos, faltas menores— se resuelven rápido, con respeto y sin escalar a pleitos mayores.</p><p class="mt-2"><strong>Cómo se logra:</strong> Audiencias itinerantes con enfoque restaurativo, acuerdos claros por escrito y trabajo en favor de la comunidad cuando corresponda.</p>'
            }
        ],
        eje4: [
            {
                id: 'gobierno_escucha',
                icon: 'landmark',
                title: 'Despacho Itinerante',
                desc: 'Atención directa del Presidente y su equipo en las plazas públicas de las comunidades al menos una vez al mes, escuchando de frente y dando seguimiento real.',
                chart: 'despacho_itinerante_chart',
                details: '<p><strong>Qué cambia en tu día a día:</strong> No tienes que pedir permiso en el trabajo ni viajar hasta la presidencia para ser escuchado: el gobierno llega a tu comunidad a atender y rendir cuentas.</p><p class="mt-2"><strong>Cómo se logra:</strong> Calendario público mensual por delegación, registro de cada solicitud con responsable asignado y revisión de avances en la siguiente visita.</p>'
            },
            {
                id: 'cuentas_claras',
                icon: 'eye',
                title: 'Cuentas Claras en Tiempo Real',
                desc: 'Plataforma digital sencilla y abierta para consultar cuánto cuesta cada obra pública, quién la realiza y cuál es su avance real, tanto en cabecera como en comunidades.',
                chart: 'cuentas_claras_chart',
                details: '<p><strong>Qué cambia en tu día a día:</strong> Sabes con claridad en qué se invierten tus impuestos y puedes verificar con fotos y fechas si una obra avanza como se prometió.</p><p class="mt-2"><strong>Cómo se logra:</strong> Tablero ciudadano actualizado trimestralmente y revisado junto con un comité vecinal plural de cabecera y comunidades.</p>'
            },
            {
                id: 'ventanilla_unica',
                icon: 'smartphone',
                title: 'Trámites sin Vueltas',
                desc: 'Quioscos digitales y ventanillas de apoyo en las delegaciones para realizar pagos, actas y gestiones cotidianas sin perder el día en traslados.',
                chart: 'tramites_digitales',
                details: '<p><strong>Qué cambia en tu día a día:</strong> Ahorras horas de fila y dinero en pasajes, resolviendo tus trámites en minutos y con orientación amable si no estás familiarizado con lo digital.</p><p class="mt-2"><strong>Cómo se logra:</strong> Digitalización de los trámites más frecuentes y personal de acompañamiento en cada delegación municipal.</p>'
            },
            {
                id: 'servicios_publicos',
                icon: 'wrench',
                title: 'Reporta y Listo (Línea 072)',
                desc: 'Línea directa y app ciudadana con folio de seguimiento para reportar lámparas fundidas, fugas de agua, baches o fallas de recolección desde cualquier localidad.',
                chart: 'servicios_publicos_chart',
                details: '<p><strong>Qué cambia en tu día a día:</strong> Tu reporte no se queda en el olvido: recibes un número de folio y puedes ver cuándo queda atendido por la cuadrilla correspondiente.</p><p class="mt-2"><strong>Cómo se logra:</strong> Mesa única de despacho con tiempos máximos de respuesta y evidencia fotográfica al cerrar cada solicitud.</p>'
            }
        ],
        eje5: [
            {
                id: 'brigadas_salud',
                icon: 'heart',
                title: 'Salud en tu Comunidad',
                desc: 'Brigadas médicas móviles permanentes que llevan consultas generales, medicamentos básicos y detecciones oportunas a barrios, delegaciones y rancherías.',
                chart: 'brigadas_chart',
                details: '<p><strong>Qué cambia en tu día a día:</strong> Atender una consulta a tiempo o revisar la presión y glucosa deja de ser un lujo o un viaje largo, especialmente para adultos mayores, niñas y madres de familia.</p><p class="mt-2"><strong>Cómo se logra:</strong> Rutas médicas calendarizadas en coordinación con el sector salud y seguimiento a pacientes con padecimientos crónicos.</p>'
            },
            {
                id: 'guerra_dengue',
                icon: 'activity',
                title: 'Prevención Permanente contra el Dengue',
                desc: 'Trabajo continuo durante todo el año —no solo cuando ya hay brotes— combinando descacharrización comunitaria, información clara y nebulización estratégica.',
                chart: 'dengue_chart',
                details: '<p><strong>Qué cambia en tu día a día:</strong> Proteges la salud de tu familia antes de las lluvias y evitas gastos inesperados y días perdidos de trabajo o escuela por dengue, zika o chikungunya.</p><p class="mt-2"><strong>Cómo se logra:</strong> Calendario preventivo por zonas, brigadas vecinales capacitadas y fumigación focalizada donde realmente hace falta.</p>'
            },
            {
                id: 'bienestar_juvenil',
                icon: 'brain',
                title: 'Centro de Bienestar Juvenil',
                desc: 'Un espacio seguro, cercano y sin prejuicios para las y los jóvenes, con orientación psicológica gratuita, talleres prácticos y prevención de adicciones.',
                chart: 'bienestar_juvenil_chart',
                details: '<p><strong>Qué cambia en tu día a día:</strong> Nuestros jóvenes encuentran escucha profesional, herramientas para su futuro y alternativas sanas para alejarse de adicciones y riesgos.</p><p class="mt-2"><strong>Cómo se logra:</strong> Convenios con especialistas y universidades, talleres de oficios y habilidades digitales, más apoyo de transporte desde comunidades.</p>'
            },
            {
                id: 'casa_de_dia',
                icon: 'users',
                title: 'Casa de Día para Adultos Mayores',
                desc: 'Un lugar digno de convivencia, cuidado, activación física y acompañamiento para nuestros mayores, con transporte organizado desde las comunidades.',
                chart: 'adultos_mayores_chart',
                details: '<p><strong>Qué cambia en tu día a día:</strong> Quienes lo dieron todo por nuestras familias dejan atrás la soledad y cuentan con un espacio cálido donde convivir, cuidarse y sentirse valorados.</p><p class="mt-2"><strong>Cómo se logra:</strong> Instalaciones accesibles, actividades recreativas y de salud preventiva, y rutas de traslado gratuito para delegaciones.</p>'
            }
        ],
        eje6: [
            {
                id: 'parque_solar',
                icon: 'sun',
                title: 'Energía Solar Comunitaria',
                desc: 'Impulso a un parque solar municipal y esquemas de energía limpia para reducir el gasto eléctrico del municipio y apoyar el ahorro en hogares y pequeños comercios.',
                chart: 'parque_solar_chart',
                details: '<p><strong>Qué cambia en tu día a día:</strong> Menos presión en el recibo de luz para las familias y comercios participantes, mientras el municipio ahorra recursos para invertir en servicios.</p><p class="mt-2"><strong>Cómo se logra:</strong> Proyecto técnico por etapas con financiamiento mixto y programas de apoyo a paneles solares para familias de menores ingresos.</p>'
            },
            {
                id: 'cosecha_agua',
                icon: 'droplet',
                title: 'Agua de Lluvia en Cada Casa',
                desc: 'Programa con subsidios accesibles para instalar sistemas de captación y filtrado de agua de lluvia en viviendas de la cabecera y las comunidades.',
                chart: 'cosecha_agua_chart',
                details: '<p><strong>Qué cambia en tu día a día:</strong> Tu familia cuenta con una reserva limpia y propia durante meses, reduciendo la angustia cuando escasea el agua en temporada seca.</p><p class="mt-2"><strong>Cómo se logra:</strong> Apoyo económico escalonado según necesidad, capacitación sencilla para el mantenimiento y prioridad a zonas con menor presión de red.</p>'
            },
            {
                id: 'basura_cero',
                icon: 'recycle',
                title: 'Comunidades Limpias: Basura Cero',
                desc: 'Recolección puntual y garantizada en todas las comunidades, acompañada de separación sencilla de residuos y un programa regional de compostaje.',
                chart: 'basura_cero_chart',
                details: '<p><strong>Qué cambia en tu día a día:</strong> Calles y arroyos más limpios, menos malos olores y transformación de residuos orgánicos en abono útil para nuestros productores locales.</p><p class="mt-2"><strong>Cómo se logra:</strong> Rutas con horarios respetados en cada localidad, puntos limpios comunitarios y cultura ambiental desde las escuelas.</p>'
            },
            {
                id: 'reforestacion_masiva',
                icon: 'tree',
                title: 'Teocuitatlán Verde: Reforestación Activa',
                desc: 'Programa permanente de reforestación con especies nativas junto a escuelas, ejidos y familias para recuperar sombra, bosques y recarga de agua.',
                chart: 'reforestacion_chart',
                details: '<p><strong>Qué cambia en tu día a día:</strong> Un entorno más fresco, aire más limpio y mejor captación de agua de lluvia para las generaciones que vienen detrás de nosotros.</p><p class="mt-2"><strong>Cómo se logra:</strong> Vivero municipal con plantas adaptadas al clima local y seguimiento de riego y cuidado para asegurar que los árboles sobrevivan.</p>'
            }
        ],
        eje7: [
            {
                id: 'unidad_deportiva',
                icon: 'stadium',
                title: 'Unidad Deportiva Renovada',
                desc: 'Rehabilitación integral de la unidad deportiva —canchas, alumbrado, baños y áreas familiares— con transporte organizado para equipos de las comunidades.',
                chart: 'unidad_deportiva_chart',
                details: '<p><strong>Qué cambia en tu día a día:</strong> Niñas, jóvenes y adultos tienen un lugar seguro, iluminado y en buen estado para entrenar, competir y pasar tiempo sano en familia.</p><p class="mt-2"><strong>Cómo se logra:</strong> Inversión planeada por etapas con reglamento claro de cuidado y transporte municipal para torneos inter-comunitarios.</p>'
            },
            {
                id: 'ciclovia',
                icon: 'bike',
                title: 'Ciclovía y Rutas Recreativas Seguras',
                desc: 'Construcción de una ciclovía en la cabecera y adecuación de circuitos rurales seguros para caminar, correr o andar en bicicleta con tranquilidad.',
                chart: 'ciclovia_chart',
                details: '<p><strong>Qué cambia en tu día a día:</strong> Puedes ejercitarte o trasladarte en bici sin exponerte al tráfico vehicular, fomentando hábitos saludables para todas las edades.</p><p class="mt-2"><strong>Cómo se logra:</strong> Trazo señalizado, iluminación en puntos clave y rehabilitación de brechas recreativas aprovechadas por las familias.</p>'
            },
            {
                id: 'espacios_activos',
                icon: 'dribbble',
                title: 'Cancha Digna en tu Comunidad',
                desc: 'Rescate y mantenimiento de las canchas y espacios deportivos en cada delegación y ranchería, para que el deporte esté cerca de cada hogar.',
                chart: 'canchas_rehabilitadas_chart',
                details: '<p><strong>Qué cambia en tu día a día:</strong> Las y los jóvenes de cada comunidad tienen dónde jugar por la tarde sin tener que salir de su localidad, fortaleciendo la convivencia vecinal.</p><p class="mt-2"><strong>Cómo se logra:</strong> Diagnóstico directo con comités deportivos locales para reparar pisos, mallas, tableros y luminarias.</p>'
            },
            {
                id: 'semillero_campeones',
                icon: 'trophy',
                title: 'Semillero de Campeones',
                desc: 'Ligas municipales bien organizadas, visorías en todas las comunidades y becas deportivas para impulsar a nuestros talentos locales.',
                chart: 'semillero_campeones_chart',
                details: '<p><strong>Qué cambia en tu día a día:</strong> Ningún talento deportivo se queda en el camino por falta de tenis, uniforme o viáticos para representar con orgullo a Teocuitatlán.</p><p class="mt-2"><strong>Cómo se logra:</strong> Convocatorias abiertas y transparentes, entrenadores capacitados y fondo municipal de becas para atletas destacados.</p>'
            }
        ]
    };

    function getChartAltText(type) {
        const descriptions = {
            alumbrado: 'Gráfico de dona que comunica la meta de 100 por ciento de cobertura de alumbrado LED.',
            plaza_calidad_chart: 'Gráfico de barras que compara la calidad del espacio público antes y después de la rehabilitación.',
            calles_caminos_chart: 'Gráfico de barras que compara la vida útil estimada en años del asfalto tradicional frente al concreto hidráulico.',
            emprendedores: 'Gráfico de barras que muestra el crecimiento de nuevas empresas creadas por año.',
            campo: 'Gráfico de barras que compara rentabilidad actual frente a la proyectada para productores.',
            turismo: 'Gráfico de línea que refleja el aumento proyectado de visitantes en tres años.',
            mercado_visitantes_chart: 'Gráfico de barras que compara visitantes semanales antes y después de modernizar el mercado.',
            policia_respuesta: 'Gráfico de barras que compara tiempos de respuesta policial actuales (15 min) y meta (5 min).',
            vecinos: 'Gráfico de dona que señala la meta de 100 por ciento de colonias conectadas a la red de alerta municipal.',
            escudo_urbano_chart: 'Gráfico de barras que muestra el crecimiento gradual de cámaras y arcos C5i instalados por año.',
            justicia_civica_chart: 'Gráfico de dona que indica la meta de 95 por ciento de quejas resueltas.',
            despacho_itinerante_chart: 'Gráfico de dona que representa la meta de 100 por ciento de comunidades atendidas mensualmente.',
            cuentas_claras_chart: 'Gráfico de dona que representa la meta de 100 por ciento de obras y contratos publicados en línea.',
            tramites_digitales: 'Gráfico de barras que compara el tiempo de atención de trámites en horas: de 4 horas a 15 minutos.',
            servicios_publicos_chart: 'Gráfico de barras que muestra la reducción en días de atención de reportes: de 15 a 3 días.',
            brigadas_chart: 'Gráfico de barras que muestra el número proyectado de consultas médicas gratuitas por año.',
            dengue_chart: 'Gráfico de línea que muestra la disminución proyectada de casos de dengue en tres años.',
            bienestar_juvenil_chart: 'Gráfico de barras que muestra el crecimiento anual de jóvenes atendidos en el Centro de Bienestar Juvenil.',
            adultos_mayores_chart: 'Gráfico de dona que muestra la meta de 100 por ciento de atención integral a personas adultas mayores.',
            parque_solar_chart: 'Gráfico de barras que compara el costo de electricidad actual contra el costo con apoyo solar (-40%).',
            cosecha_agua_chart: 'Gráfico de línea que muestra la reducción de dependencia hídrica externa a lo largo de tres años.',
            basura_cero_chart: 'Gráfico de dona que muestra la meta de 60 por ciento de residuos reciclados o compostados.',
            reforestacion_chart: 'Gráfico de barras que muestra la cantidad de árboles plantados por año hasta llegar a 10,000.',
            unidad_deportiva_chart: 'Gráfico de barras que compara las personas activas por semana antes y después de renovar la unidad deportiva.',
            ciclovia_chart: 'Gráfico de barras que muestra los kilómetros acumulados de ciclovía y rutas seguras en tres años.',
            canchas_rehabilitadas_chart: 'Gráfico de dona que comunica la meta de rehabilitar el 100 por ciento de las canchas.',
            semillero_campeones_chart: 'Gráfico de barras que muestra el crecimiento anual de atletas con beca deportiva.'
        };
        return descriptions[type] || 'Gráfico informativo relacionado con la propuesta.';
    }

    function createCard(proposal, isFeatured = false) {
        const iconSvg = ICONS[proposal.icon] || ICONS.plaza;

        const chartHtml = proposal.chart
            ? `<div class="chart-shell">
                   <div class="chart-container">
                       <canvas id="canvas-${proposal.id}" data-chart-config="${proposal.chart}" role="img" aria-label="${getChartAltText(proposal.chart)}"></canvas>
                   </div>
                   <p class="chart-caption">Meta de referencia a 3 años (2027–2030)</p>
               </div>`
            : '';

        const counterHtml = proposal.counter
            ? `<div class="counter-panel">
                   <span class="metric-goal-tag">Meta de arranque</span>
                   <div class="text-6xl sm:text-7xl font-title font-extrabold brand-counter mt-3" data-target="${proposal.counter}">0</div>
                   <p class="font-title font-bold text-lg sm:text-xl brand-heading mt-2">${proposal.counterLabel || 'Beneficiarios'}</p>
                   ${proposal.counterSub ? `<p class="text-xs sm:text-sm text-muted mt-1.5">${proposal.counterSub}</p>` : ''}
               </div>`
            : '';

        const visualHtml = proposal.visual
            ? `<div class="metric-goal-panel">
                   <div class="flex flex-wrap items-center justify-between gap-2">
                       <span class="metric-goal-value">${proposal.visual.metric || `${proposal.visual.value}%`}</span>
                       <span class="metric-goal-tag">${proposal.visual.tag || 'Meta 2027–2030'}</span>
                   </div>
                   <p class="text-sm font-semibold brand-heading">${proposal.visual.label}</p>
                   <div class="progress-bar-container" role="progressbar" aria-valuenow="${proposal.visual.value}" aria-valuemin="0" aria-valuemax="100" aria-label="${proposal.visual.label}">
                       <div class="progress-bar" data-value="${proposal.visual.value}"></div>
                   </div>
                   <p class="text-xs text-muted">Meta de referencia para cabecera y comunidades</p>
               </div>`
            : '';

        const detailsFooter = `
            <div id="details-${proposal.id}" class="details-content">
                <div class="details-box">${proposal.details}</div>
            </div>
            <div class="mt-5 pt-4 border-t border-subtle">
                <button type="button" class="toggle-details" aria-expanded="false" aria-controls="details-${proposal.id}">
                    <span class="label">Ver cómo te beneficia</span>
                    <svg class="w-4 h-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                        <path d="M6 4l8 6-8 6V4z"></path>
                    </svg>
                </button>
            </div>
        `;

        if (isFeatured) {
            return `
                <article id="card-${proposal.id}" class="proposal-card proposal-card-featured p-6 sm:p-8 flex flex-col lg:flex-row gap-7 items-stretch">
                    <div class="lg:w-1/2 flex flex-col justify-between">
                        <div>
                            <div class="flex items-center gap-3 mb-4">
                                <span class="proposal-icon-badge" aria-hidden="true">${iconSvg}</span>
                                <span class="featured-badge">Proyecto insignia</span>
                            </div>
                            <h4 class="proposal-title font-title font-bold text-2xl sm:text-3xl mb-3">${proposal.title}</h4>
                            <p class="proposal-desc text-base">${proposal.desc}</p>
                        </div>
                        <div>${detailsFooter}</div>
                    </div>
                    <div class="lg:w-1/2 flex items-center justify-center">
                        <div class="w-full">${counterHtml}${chartHtml}${visualHtml}</div>
                    </div>
                </article>
            `;
        }

        return `
            <article id="card-${proposal.id}" class="proposal-card p-6 flex flex-col justify-between">
                <div>
                    <div class="flex items-start gap-3.5 mb-3.5">
                        <span class="proposal-icon-badge" aria-hidden="true">${iconSvg}</span>
                        <h4 class="proposal-title font-title font-bold text-lg sm:text-xl pt-1">${proposal.title}</h4>
                    </div>
                    <p class="proposal-desc text-sm">${proposal.desc}</p>
                </div>
                <div class="mt-auto">
                    ${counterHtml}${chartHtml}${visualHtml}
                    ${detailsFooter}
                </div>
            </article>
        `;
    }

    function animateCounter(element) {
        const target = Number(element.dataset.target) || 0;
        if (prefersReduce) {
            element.textContent = String(target);
            return;
        }
        try {
            if (window.countUp && window.countUp.CountUp) {
                const cu = new window.countUp.CountUp(element, target, { duration: 1.1, separator: ',', useEasing: true });
                if (!cu.error) {
                    cu.start();
                    return;
                }
            }
        } catch {}
        element.textContent = String(target);
    }

    function animateProgressBar(bar) {
        if (!bar) return;
        const value = bar.dataset.value || '100';
        requestAnimationFrame(() => {
            setTimeout(() => { bar.style.width = `${value}%`; }, 120);
        });
    }

    function renderCards(targetId) {
        const section = document.getElementById(targetId);
        if (!section) return;
        const featuredContainer = section.querySelector('.featured-container');
        const grid = section.querySelector('.proposals-grid');
        if (!grid || !proposals[targetId]) return;

        const [featuredProposal, ...otherProposals] = proposals[targetId];
        if (featuredProposal && featuredContainer) {
            featuredContainer.innerHTML = createCard(featuredProposal, true);
        }
        grid.innerHTML = otherProposals.map((p) => createCard(p, false)).join('');

        const allCards = section.querySelectorAll('.proposal-card');
        allCards.forEach((card, index) => {
            card.style.animationDelay = `${index * 65}ms`;
            const btn = card.querySelector('.toggle-details');
            if (!btn) return;
            btn.addEventListener('click', () => {
                const details = card.querySelector('.details-content');
                const icon = btn.querySelector('svg');
                const label = btn.querySelector('.label');
                const willExpand = !details.classList.contains('expanded');

                details.classList.toggle('expanded', willExpand);
                btn.setAttribute('aria-expanded', willExpand ? 'true' : 'false');
                if (label) label.textContent = willExpand ? 'Ocultar detalle' : 'Ver cómo te beneficia';
                if (icon) icon.classList.toggle('rotated', willExpand);
            });
        });
    }

    function ensureEContainer(canvas, height = '255px') {
        const host = canvas.parentElement || canvas;
        const containerId = `echart-${canvas.id}`;
        let container = host.querySelector(`#${containerId}`);
        if (!container) {
            container = document.createElement('div');
            container.id = containerId;
            container.style.width = '100%';
            container.style.maxWidth = '100%';
            container.style.height = height;
            const ariaDesc = canvas.getAttribute('aria-describedby');
            container.setAttribute('role', 'img');
            if (ariaDesc) container.setAttribute('aria-describedby', ariaDesc);
            canvas.style.display = 'none';
            host.appendChild(container);
        }
        return container;
    }

    function initEChart(container) {
        const ec = window.echarts.init(container, null, { renderer: 'svg' });
        requestAnimationFrame(() => {
            try { ec.resize(); } catch {}
        });
        return ec;
    }

    function createChart(canvas) {
        if (!canvas || !window.echarts) return;
        const type = canvas.dataset.chartConfig;
        const chartId = canvas.id;
        if (eCharts[chartId] && typeof eCharts[chartId].dispose === 'function') {
            eCharts[chartId].dispose();
        }

        const isNight = document.documentElement.getAttribute('data-theme') === 'night';
        const primary = getThemeColor('--primary-500', '#0ea5e9');
        const primarySoft = getThemeColor('--primary-400', '#38bdf8');
        const amber = getThemeColor('--accent-amber', '#f59e0b');
        const titleColor = isNight ? '#f1f5f9' : '#0f172a';
        const axisColor = isNight ? '#94a3b8' : '#475569';
        const gridLine = isNight ? 'rgba(148,163,184,0.14)' : 'rgba(15,23,42,0.08)';
        const barBase = isNight ? '#475569' : '#94a3b8';
        const trackBg = isNight ? 'rgba(148,163,184,0.18)' : '#e2e8f0';

        const baseTitle = (text) => ({
            text,
            left: 'center',
            top: 6,
            textStyle: {
                fontFamily: 'Poppins, sans-serif',
                fontSize: 13,
                fontWeight: 700,
                color: titleColor
            }
        });

        const baseAxis = {
            axisLabel: { color: axisColor, fontFamily: 'Inter, sans-serif', fontSize: 11 },
            axisTick: { show: false },
            axisLine: { lineStyle: { color: gridLine } }
        };

        const makeDonut = (title, pct, labelText, color) => {
            const c = ensureEContainer(canvas, '250px');
            const ec = initEChart(c);
            ec.setOption({
                title: baseTitle(title),
                animation: !prefersReduce,
                animationDuration: 700,
                tooltip: { show: false },
                legend: { show: false },
                graphic: {
                    elements: [
                        {
                            type: 'text',
                            left: 'center',
                            top: '45%',
                            style: {
                                text: `${pct}%`,
                                fontFamily: 'Poppins, sans-serif',
                                fontWeight: 800,
                                fontSize: 28,
                                fill: color
                            }
                        },
                        {
                            type: 'text',
                            left: 'center',
                            top: '60%',
                            style: {
                                text: labelText,
                                fontFamily: 'Inter, sans-serif',
                                fontWeight: 600,
                                fontSize: 10,
                                fill: axisColor
                            }
                        }
                    ]
                },
                series: [{
                    type: 'pie',
                    radius: ['64%', '79%'],
                    center: ['50%', '55%'],
                    silent: true,
                    label: { show: false },
                    labelLine: { show: false },
                    data: [
                        { value: pct, itemStyle: { color, borderRadius: 6 } },
                        { value: Math.max(0, 100 - pct), itemStyle: { color: trackBg } }
                    ]
                }]
            });
            eCharts[chartId] = ec;
        };

        const makeCompareBar = (title, labels, values, unit, accentColor = primary) => {
            const c = ensureEContainer(canvas, '260px');
            const ec = initEChart(c);
            ec.setOption({
                title: baseTitle(title),
                animation: !prefersReduce,
                animationDuration: 650,
                tooltip: {
                    trigger: 'axis',
                    axisPointer: { type: 'shadow' },
                    valueFormatter: (v) => `${v}${unit}`
                },
                grid: { left: 16, right: 18, top: 48, bottom: 18, containLabel: true },
                xAxis: { type: 'category', data: labels, ...baseAxis },
                yAxis: {
                    type: 'value',
                    axisLabel: { color: axisColor, fontSize: 11, formatter: `{value}${unit}` },
                    splitLine: { lineStyle: { color: gridLine } }
                },
                series: [{
                    type: 'bar',
                    barMaxWidth: 44,
                    data: values,
                    label: {
                        show: true,
                        position: 'top',
                        color: titleColor,
                        fontFamily: 'Poppins, sans-serif',
                        fontWeight: 700,
                        fontSize: 11,
                        formatter: `{c}${unit}`
                    },
                    itemStyle: {
                        color: (p) => (p.dataIndex === 0 ? barBase : accentColor),
                        borderRadius: [8, 8, 0, 0]
                    }
                }]
            });
            eCharts[chartId] = ec;
        };

        const makeTrendBar = (title, labels, values, unit, color = amber) => {
            const c = ensureEContainer(canvas, '260px');
            const ec = initEChart(c);
            ec.setOption({
                title: baseTitle(title),
                animation: !prefersReduce,
                animationDuration: 650,
                tooltip: {
                    trigger: 'axis',
                    axisPointer: { type: 'shadow' },
                    valueFormatter: (v) => `${Number(v).toLocaleString('es-MX')}${unit}`
                },
                grid: { left: 16, right: 18, top: 48, bottom: 18, containLabel: true },
                xAxis: { type: 'category', data: labels, ...baseAxis },
                yAxis: {
                    type: 'value',
                    axisLabel: {
                        color: axisColor,
                        fontSize: 11,
                        formatter: (v) => (v >= 1000 ? `${v / 1000}k` : `${v}${unit}`)
                    },
                    splitLine: { lineStyle: { color: gridLine } }
                },
                series: [{
                    type: 'bar',
                    barMaxWidth: 38,
                    data: values,
                    label: {
                        show: true,
                        position: 'top',
                        color: titleColor,
                        fontFamily: 'Poppins, sans-serif',
                        fontWeight: 700,
                        fontSize: 11,
                        formatter: (p) => `${Number(p.value).toLocaleString('es-MX')}${unit}`
                    },
                    itemStyle: { color, borderRadius: [8, 8, 0, 0] }
                }]
            });
            eCharts[chartId] = ec;
        };

        const makeTrendLine = (title, labels, values, unit, lineColor, areaRgba) => {
            const c = ensureEContainer(canvas, '260px');
            const ec = initEChart(c);
            ec.setOption({
                title: baseTitle(title),
                animation: !prefersReduce,
                animationDuration: 700,
                tooltip: {
                    trigger: 'axis',
                    valueFormatter: (v) => `${Number(v).toLocaleString('es-MX')}${unit}`
                },
                grid: { left: 48, right: 20, top: 48, bottom: 32 },
                xAxis: { type: 'category', data: labels, boundaryGap: false, ...baseAxis },
                yAxis: {
                    type: 'value',
                    min: 0,
                    axisLabel: {
                        color: axisColor,
                        fontSize: 11,
                        formatter: (v) => (v >= 1000 ? `${v / 1000}k` : `${v}${unit}`)
                    },
                    splitLine: { lineStyle: { color: gridLine } }
                },
                series: [{
                    type: 'line',
                    smooth: true,
                    data: values,
                    symbol: 'circle',
                    symbolSize: 8,
                    lineStyle: { width: 3, color: lineColor },
                    itemStyle: { color: lineColor },
                    areaStyle: { color: areaRgba }
                }]
            });
            eCharts[chartId] = ec;
        };

        switch (type) {
            case 'alumbrado':
                makeDonut('Cobertura Alumbrado LED', 100, 'Todo el municipio', primary);
                break;
            case 'plaza_calidad_chart':
                makeCompareBar('Calidad del Espacio Público', ['Antes', 'Después'], [40, 95], '%', primary);
                break;
            case 'calles_caminos_chart':
                makeCompareBar('Vida Útil de Vialidades', ['Asfalto', 'Concreto'], [4, 20], ' años', primary);
                break;
            case 'emprendedores':
                makeTrendBar('Nuevas Empresas Creadas', ['Año 1', 'Año 2', 'Año 3'], [15, 35, 50], '', amber);
                break;
            case 'campo':
                makeCompareBar('Índice de Rentabilidad', ['Actual', 'Con apoyo'], [100, 150], '', primary);
                break;
            case 'turismo':
                makeTrendLine('Visitantes Anuales Proyectados', ['Año 0', 'Año 1', 'Año 2', 'Año 3'], [1000, 2500, 4500, 7000], '', primary, `${primarySoft}33`);
                break;
            case 'mercado_visitantes_chart':
                makeCompareBar('Visitantes Semanales al Mercado', ['Antes', 'Después'], [500, 1500], '', primary);
                break;
            case 'policia_respuesta':
                makeCompareBar('Tiempo de Respuesta Policial', ['Actual', 'Meta'], [15, 5], ' min', primary);
                break;
            case 'vecinos':
                makeDonut('Red Vecinal de Alerta', 100, 'Colonias conectadas', primary);
                break;
            case 'escudo_urbano_chart':
                makeTrendBar('Puntos con Videovigilancia C5i', ['Año 1', 'Año 2', 'Año 3'], [20, 45, 70], '', primary);
                break;
            case 'justicia_civica_chart':
                makeDonut('Justicia Cívica Itinerante', 95, 'Conflictos resueltos', amber);
                break;
            case 'despacho_itinerante_chart':
                makeDonut('Despacho Itinerante Mensual', 100, 'Comunidades atendidas', amber);
                break;
            case 'cuentas_claras_chart':
                makeDonut('Obras y Contratos Públicos', 100, 'Visibles en línea', primary);
                break;
            case 'tramites_digitales':
                makeCompareBar('Tiempo de Atención en Trámites', ['Antes', 'Digital'], [4, 0.25], ' h', primary);
                break;
            case 'servicios_publicos_chart':
                makeCompareBar('Atención a Reportes (072)', ['Antes', 'Meta'], [15, 3], ' d', primary);
                break;
            case 'brigadas_chart':
                makeTrendBar('Consultas Médicas Gratuitas', ['Año 1', 'Año 2', 'Año 3'], [2000, 5000, 8000], '', amber);
                break;
            case 'dengue_chart':
                makeTrendLine('Reducción de Casos de Dengue', ['Año 0', 'Año 1', 'Año 2', 'Año 3'], [100, 60, 20, 5], '', '#ef4444', 'rgba(239,68,68,0.18)');
                break;
            case 'bienestar_juvenil_chart':
                makeTrendBar('Jóvenes Atendidos al Año', ['Año 1', 'Año 2', 'Año 3'], [300, 650, 1000], '', primary);
                break;
            case 'adultos_mayores_chart':
                makeDonut('Casa de Día y Transporte', 100, 'Atención integral', primary);
                break;
            case 'parque_solar_chart':
                makeCompareBar('Ahorro en Recibo de Luz (-40%)', ['Actual', 'Solar'], [100, 60], '%', primary);
                break;
            case 'cosecha_agua_chart':
                makeTrendLine('Dependencia Hídrica Externa', ['Año 0', 'Año 1', 'Año 2', 'Año 3'], [100, 85, 70, 55], '%', primary, `${primarySoft}33`);
                break;
            case 'basura_cero_chart':
                makeDonut('Basura Cero y Compostaje', 60, 'Residuos revalorizados', amber);
                break;
            case 'reforestacion_chart':
                makeTrendBar('Árboles Plantados Acumulados', ['Año 1', 'Año 2', 'Año 3'], [2500, 6000, 10000], '', '#10b981');
                break;
            case 'unidad_deportiva_chart':
                makeCompareBar('Uso Semanal de la Unidad', ['Actual', 'Renovada'], [400, 1200], '', primary);
                break;
            case 'ciclovia_chart':
                makeTrendBar('Rutas Seguras (Kilómetros)', ['Año 1', 'Año 2', 'Año 3'], [4, 8, 12], ' km', '#10b981');
                break;
            case 'canchas_rehabilitadas_chart':
                makeDonut('Canchas y Espacios Activos', 100, 'Rehabilitados', primary);
                break;
            case 'semillero_campeones_chart':
                makeTrendBar('Atletas con Beca Deportiva', ['Año 1', 'Año 2', 'Año 3'], [20, 50, 100], '', amber);
                break;
        }
    }

    function refreshVisibleCharts() {
        const activeSection = document.querySelector('.content-section.active');
        if (!activeSection) return;
        activeSection.querySelectorAll('canvas[data-chart-config]').forEach((canvas) => {
            const id = canvas.id;
            try {
                if (eCharts[id]) {
                    eCharts[id].dispose();
                    delete eCharts[id];
                }
            } catch {}
            createChart(canvas);
        });
    }

    function activateSection(targetId, options = {}) {
        const { isInitialLoad = false, updateHash = true } = options;
        if (!proposals[targetId]) return;
        currentAxisId = targetId;

        Object.values(eCharts).forEach((inst) => {
            try { inst.dispose && inst.dispose(); } catch {}
        });
        eCharts = {};

        contentSections.forEach((section) => {
            const isActive = section.id === targetId;
            section.classList.toggle('active', isActive);
            section.hidden = !isActive;
        });

        navButtons.forEach((button) => {
            const isActive = button.dataset.target === targetId;
            button.classList.toggle('active', isActive);
            button.setAttribute('aria-selected', isActive ? 'true' : 'false');
            button.setAttribute('tabindex', isActive ? '0' : '-1');
            if (isActive && !isInitialLoad && button.scrollIntoView) {
                button.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
            }
        });

        if (updateHash && AXIS_META[targetId] && window.history && window.history.replaceState) {
            window.history.replaceState(null, '', `#${AXIS_META[targetId].slug}`);
        }

        updateAxisPager(targetId);
        renderCards(targetId);

        requestAnimationFrame(() => {
            proposals[targetId].forEach((p) => {
                if (p.chart) {
                    const canvas = document.getElementById(`canvas-${p.id}`);
                    if (canvas) {
                        const descId = `chart-desc-${p.id}`;
                        let descEl = document.getElementById(descId);
                        if (!descEl) {
                            descEl = document.createElement('p');
                            descEl.id = descId;
                            descEl.className = 'sr-only';
                            (canvas.parentElement || canvas).appendChild(descEl);
                        }
                        descEl.textContent = getChartAltText(p.chart);
                        canvas.setAttribute('aria-describedby', descId);
                        createChart(canvas);
                    }
                }
                if (p.counter) {
                    const counterEl = document.querySelector(`#card-${p.id} [data-target="${p.counter}"]`);
                    if (counterEl) animateCounter(counterEl);
                }
                if (p.visual && p.visual.type === 'progress') {
                    const progressBar = document.querySelector(`#card-${p.id} .progress-bar`);
                    if (progressBar) animateProgressBar(progressBar);
                }
            });

            if (!isInitialLoad && contentArea) {
                const rect = contentArea.getBoundingClientRect();
                if (rect.top < 72 || rect.top > window.innerHeight * 0.6) {
                    contentArea.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
            }
        });
    }

    // Navegación rápida "Eje anterior / Siguiente eje"
    const axisPager = document.getElementById('axis-pager');
    const axisPrevBtn = document.getElementById('axis-prev-btn');
    const axisNextBtn = document.getElementById('axis-next-btn');
    const axisPrevLabel = document.getElementById('axis-prev-label');
    const axisNextLabel = document.getElementById('axis-next-label');

    function updateAxisPager(targetId) {
        const idx = AXIS_ORDER.indexOf(targetId);
        if (idx === -1) return;
        const prevId = AXIS_ORDER[(idx - 1 + AXIS_ORDER.length) % AXIS_ORDER.length];
        const nextId = AXIS_ORDER[(idx + 1) % AXIS_ORDER.length];
        if (axisPrevBtn) axisPrevBtn.dataset.target = prevId;
        if (axisNextBtn) axisNextBtn.dataset.target = nextId;
        if (axisPrevLabel) axisPrevLabel.textContent = AXIS_META[prevId].name;
        if (axisNextLabel) axisNextLabel.textContent = AXIS_META[nextId].name;
    }

    [axisPrevBtn, axisNextBtn].forEach((btn) => {
        if (!btn) return;
        btn.addEventListener('click', () => {
            if (btn.dataset.target) activateSection(btn.dataset.target);
        });
    });

    // Eventos de pestañas + accesibilidad por teclado
    navButtons.forEach((button, idx) => {
        button.addEventListener('click', () => {
            activateSection(button.dataset.target);
        });
        button.addEventListener('keydown', (e) => {
            let newIdx = null;
            if (e.key === 'ArrowRight') newIdx = (idx + 1) % navButtons.length;
            else if (e.key === 'ArrowLeft') newIdx = (idx - 1 + navButtons.length) % navButtons.length;
            else if (e.key === 'Home') newIdx = 0;
            else if (e.key === 'End') newIdx = navButtons.length - 1;

            if (newIdx !== null) {
                e.preventDefault();
                navButtons[newIdx].focus();
                activateSection(navButtons[newIdx].dataset.target);
            }
        });
    });

    // Modal de participación ciudadana ("¡Únete al Movimiento!")
    const joinModal = document.getElementById('join-modal');
    const openModalBtn = document.getElementById('open-join-modal');
    const closeModalBtn = document.getElementById('close-join-modal');
    const joinForm = document.getElementById('join-form');
    const joinFormStatus = document.getElementById('join-form-status');
    const citizenAxisSelect = document.getElementById('citizen-axis');

    function openJoinModal() {
        if (!joinModal) return;
        if (citizenAxisSelect && AXIS_META[currentAxisId]) {
            citizenAxisSelect.value = AXIS_META[currentAxisId].name;
        }
        if (joinFormStatus) {
            joinFormStatus.classList.add('hidden');
            joinFormStatus.textContent = '';
        }
        joinModal.hidden = false;
        document.body.style.overflow = 'hidden';
        const firstInput = joinModal.querySelector('#citizen-name');
        if (firstInput) setTimeout(() => firstInput.focus(), 50);
    }

    function closeJoinModal() {
        if (!joinModal) return;
        joinModal.hidden = true;
        document.body.style.overflow = '';
        if (openModalBtn) openModalBtn.focus();
    }

    if (openModalBtn) openModalBtn.addEventListener('click', openJoinModal);
    if (closeModalBtn) closeModalBtn.addEventListener('click', closeJoinModal);
    if (joinModal) {
        joinModal.addEventListener('click', (e) => {
            if (e.target === joinModal) closeJoinModal();
        });
    }
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && joinModal && !joinModal.hidden) {
            closeJoinModal();
        }
    });

    if (joinForm) {
        joinForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const formData = new FormData(joinForm);
            const encoded = new URLSearchParams(formData).toString();
            try {
                await fetch('/', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                    body: encoded
                });
            } catch {
                // En entorno local sin Netlify Forms, igual confirmamos recepción de demo
            }
            joinForm.reset();
            if (joinFormStatus) {
                joinFormStatus.textContent = '¡Gracias por sumarte! Tu propuesta quedó registrada para revisión.';
                joinFormStatus.className = 'text-xs font-semibold text-emerald-500';
            }
            showToast('Propuesta enviada · ¡Gracias por participar!');
            setTimeout(closeJoinModal, 1400);
        });
    }

    // Botón volver arriba
    window.addEventListener('scroll', () => {
        if (!backToTopButton) return;
        backToTopButton.classList.toggle('show', window.scrollY > 360);
    }, { passive: true });

    if (backToTopButton) {
        backToTopButton.addEventListener('click', () => {
            const navTop = mainNav ? mainNav.getBoundingClientRect().top + window.pageYOffset : 0;
            const nearNav = Math.abs(window.pageYOffset - navTop) < 160;
            window.scrollTo({ top: nearNav ? 0 : Math.max(0, navTop - 20), behavior: 'smooth' });
        });
    }

    // Resize responsivo de gráficas
    window.addEventListener('resize', () => {
        Object.values(eCharts).forEach((inst) => {
            try { inst.resize(); } catch {}
        });
    });

    // Carga inicial respetando hash en URL (#seguridad, #eje3, etc.)
    const rawHash = (window.location.hash || '').replace(/^#/, '').toLowerCase();
    const initialAxis = SLUG_TO_AXIS[rawHash] || (proposals[rawHash] ? rawHash : 'eje1');
    activateSection(initialAxis, { isInitialLoad: true, updateHash: false });

    // Partículas flotantes con líneas curvas, pulso luminoso y parallax sutil
    (function initParticles() {
        const wrapper = document.getElementById('particle-wrapper');
        const canvas = document.getElementById('particles-canvas');
        if (!canvas || !wrapper) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const dpr = Math.min(window.devicePixelRatio || 1, 2);

        function getConfig() {
            const isMobile = window.innerWidth < 768;
            if (isMobile) {
                return {
                    COUNT: prefersReduce ? 18 : 36,
                    LINK_DIST: 95,
                    MAX_LINKS_PER_PARTICLE: 4,
                    MAX_TOTAL_LINKS: 80
                };
            }
            return {
                COUNT: prefersReduce ? 36 : 85,
                LINK_DIST: 130,
                MAX_LINKS_PER_PARTICLE: 7,
                MAX_TOTAL_LINKS: 220
            };
        }

        let CONFIG = getConfig();
        let particles = [];
        const linksMap = new Map();
        let rafId = null;
        let isPaused = Boolean(document.hidden);

        function rand(min, max) {
            return Math.random() * (max - min) + min;
        }

        function newParticle(w, h) {
            const depth = Math.random();
            return {
                x: Math.random() * w,
                y: Math.random() * h,
                r: rand(0.8, 4.2) * (0.55 + depth * 0.9),
                o: rand(0.25, 0.85) * (0.5 + depth * 0.6),
                vx: rand(-0.066, 0.066) * (0.3 + depth) * 1.1,
                vy: rand(0.0165, 0.121) * (0.4 + depth * 0.8) * 1.1,
                drift: rand(-0.0385, 0.0385),
                depth,
                _wPrev: w,
                _hPrev: h
            };
        }

        function resize() {
            const w = window.innerWidth;
            const h = window.innerHeight;
            canvas.width = w * dpr;
            canvas.height = h * dpr;
            ctx.setTransform(1, 0, 0, 1, 0, 0);
            ctx.scale(dpr, dpr);
        }

        function spawn(reset = false) {
            const w = canvas.width / dpr;
            const h = canvas.height / dpr;
            if (!reset || particles.length === 0) {
                particles = Array.from({ length: CONFIG.COUNT }, () => newParticle(w, h));
            } else {
                particles.forEach((p) => {
                    p.x = (p.x / p._wPrev) * w;
                    p.y = (p.y / p._hPrev) * h;
                    p._wPrev = w;
                    p._hPrev = h;
                });
            }
        }

        window.addEventListener('resize', () => {
            const nextConfig = getConfig();
            const countChanged = nextConfig.COUNT !== CONFIG.COUNT;
            CONFIG = nextConfig;
            resize();
            if (countChanged) {
                linksMap.clear();
                particles = [];
                spawn(false);
            } else {
                spawn(true);
            }
        });
        resize();
        spawn();

        let lastY = window.scrollY;
        let frameCount = 0;

        function draw(now) {
            if (isPaused) {
                rafId = null;
                return;
            }
            const w = canvas.width / dpr;
            const h = canvas.height / dpr;
            ctx.clearRect(0, 0, w, h);

            const colA = getThemeColor('--primary-400', '#38bdf8');
            const colB = getThemeColor('--primary-500', '#0ea5e9');
            const colLine = getThemeColor('--primary-600', '#0284c7');

            const bgGrad = ctx.createLinearGradient(0, 0, w, h);
            bgGrad.addColorStop(0, `${colA}40`);
            bgGrad.addColorStop(1, `${colB}55`);

            const MAX_SPEED = 0.22;
            particles.forEach((p) => {
                const wander = 0.0009 + p.depth * 0.0007;
                p.vx += Math.sin((now / 4000) + p.x * 0.002 + p.depth * 5) * wander;
                p.vy += Math.cos((now / 5000) + p.y * 0.002 + p.depth * 7) * wander;

                const speed = Math.hypot(p.vx, p.vy) || 1;
                const maxLocal = MAX_SPEED * (0.5 + p.depth * 0.9);
                if (speed > maxLocal) {
                    const s = maxLocal / speed;
                    p.vx *= s;
                    p.vy *= s;
                }

                const speedScale = prefersReduce ? 0.35 : 0.9;
                p.x += (p.vx + p.drift * Math.sin(now / 6000)) * speedScale;
                p.y += (p.vy + Math.sin(now / 9000 + p.drift) * 0.02) * speedScale;

                if (p.x < -20) p.x = w + 20;
                else if (p.x > w + 20) p.x = -20;
                if (p.y < -20) p.y = h + 20;
                else if (p.y > h + 20) p.y = -20;

                ctx.beginPath();
                ctx.globalAlpha = p.o;
                ctx.fillStyle = bgGrad;
                ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                ctx.fill();

                ctx.globalAlpha = p.o * 0.25;
                ctx.beginPath();
                ctx.fillStyle = `${colB}22`;
                ctx.arc(p.x, p.y, p.r * 2.2, 0, Math.PI * 2);
                ctx.fill();
            });

            ctx.globalAlpha = 1;

            if (frameCount % 3 === 0) {
                for (let i = 0; i < particles.length; i++) {
                    let createdForA = 0;
                    const pa = particles[i];
                    for (let j = i + 1; j < particles.length; j++) {
                        if (createdForA >= CONFIG.MAX_LINKS_PER_PARTICLE) break;
                        const pb = particles[j];
                        const dx = pa.x - pb.x;
                        const dy = pa.y - pb.y;
                        const dist2 = dx * dx + dy * dy;
                        const maxD = CONFIG.LINK_DIST;
                        if (dist2 < maxD * maxD) {
                            const dist = Math.sqrt(dist2);
                            const proximity = 1 - dist / maxD;
                            const depthMix = (pa.depth + pb.depth) / 2;
                            const prob = (0.25 + depthMix * 0.5) * proximity;
                            if (Math.random() < prob) {
                                const key = `${i}-${j}`;
                                if (!linksMap.has(key) && linksMap.size < CONFIG.MAX_TOTAL_LINKS) {
                                    const baseAlpha = proximity * 0.55 * (pa.o + pb.o) / 2;
                                    if (baseAlpha > 0.04) {
                                        linksMap.set(key, {
                                            key,
                                            a: pa,
                                            b: pb,
                                            t0: now,
                                            dur: 1400 + Math.random() * 2300,
                                            seed: Math.random(),
                                            baseAlpha,
                                            width: 0.6 + proximity * 0.9 * (0.3 + pa.depth * 0.7),
                                            proximity
                                        });
                                        createdForA++;
                                    }
                                }
                            }
                        }
                    }
                }
            }

            if (linksMap.size) {
                const toDelete = [];
                linksMap.forEach((link) => {
                    const age = now - link.t0;
                    if (age > link.dur) {
                        toDelete.push(link.key);
                        return;
                    }
                    const t = age / link.dur;
                    const ease = t < 0.5 ? (2 * t * t) : (1 - Math.pow(-2 * t + 2, 2) / 2);
                    let fade = 1;
                    if (t < 0.15) fade = t / 0.15;
                    else if (t > 0.75) fade = (1 - t) / 0.25;

                    const alpha = link.baseAlpha * ease * fade;
                    if (alpha < 0.02) return;

                    const { a, b } = link;
                    const dx = b.x - a.x;
                    const dy = b.y - a.y;
                    const perpLen = Math.hypot(dx, dy) || 1;
                    const nx = -dy / perpLen;
                    const ny = dx / perpLen;
                    const wobble = Math.sin((t + link.seed) * Math.PI * 2) * (4 + 8 * (1 - link.proximity)) * (0.3 + (1 - a.depth));
                    const cx = a.x + dx * 0.5 + nx * wobble;
                    const cy = a.y + dy * 0.5 + ny * wobble;

                    const grad = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
                    grad.addColorStop(0, `${colLine}00`);
                    grad.addColorStop(0.5, `${colLine}ff`);
                    grad.addColorStop(1, `${colLine}00`);

                    ctx.lineWidth = link.width * (0.9 + 0.4 * Math.sin((t + link.seed) * Math.PI * 2));
                    ctx.strokeStyle = grad;
                    ctx.globalAlpha = alpha;
                    ctx.beginPath();
                    ctx.moveTo(a.x, a.y);
                    ctx.quadraticCurveTo(cx, cy, b.x, b.y);
                    ctx.stroke();

                    const pulseT = (t * 1.6 + link.seed) % 1;
                    const px = a.x + dx * pulseT;
                    const py = a.y + dy * pulseT;
                    const pulseR = 1.2 + 2.2 * (1 - Math.abs(0.5 - pulseT) * 2);
                    ctx.globalAlpha = alpha * 0.85;
                    const pulseGrad = ctx.createRadialGradient(px, py, 0, px, py, pulseR * 3);
                    pulseGrad.addColorStop(0, `${colLine}ff`);
                    pulseGrad.addColorStop(1, `${colLine}00`);
                    ctx.fillStyle = pulseGrad;
                    ctx.beginPath();
                    ctx.arc(px, py, pulseR, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.globalAlpha = 1;
                });
                toDelete.forEach((k) => linksMap.delete(k));
            }

            frameCount++;
            rafId = requestAnimationFrame(draw);
        }

        function startLoop() {
            if (!isPaused && rafId === null) {
                rafId = requestAnimationFrame(draw);
            }
        }

        document.addEventListener('visibilitychange', () => {
            isPaused = Boolean(document.hidden);
            if (isPaused && rafId !== null) {
                cancelAnimationFrame(rafId);
                rafId = null;
            } else {
                startLoop();
            }
        });

        startLoop();

        window.addEventListener('scroll', () => {
            const delta = window.scrollY - lastY;
            lastY = window.scrollY;
            const factor = -0.03;
            particles.forEach((p) => {
                p.y += delta * factor * (0.3 + p.depth * 0.7);
            });
        }, { passive: true });
    })();
});

export type Locale = 'es' | 'en' | 'fr';

export const SUPPORTED_LOCALES: readonly Locale[] = ['es', 'en', 'fr'] as const;
export const STORAGE_KEY = 'open-chords-lang';

export const LOCALE_LABELS: Record<Locale, { code: string; native: string }> = {
  es: { code: 'ES', native: 'Español' },
  en: { code: 'EN', native: 'English' },
  fr: { code: 'FR', native: 'Français' },
};

const DICT: Record<Locale, Record<string, string>> = {
  es: {
    // Global chrome & nav
    'skip.main': 'Saltar al contenido principal',
    'brand.sub': 'Sin anuncios · Open source',
    'nav.aria': 'Navegación principal',
    'nav.menu': 'Menú',
    'nav.title': 'Navegación',
    'nav.close': 'Cerrar menú',
    'nav.home': 'Inicio',
    'nav.homeDesc': 'Artistas recientes y novedades',
    'nav.search': 'Buscar',
    'nav.searchDesc': 'Buscador y filtros del catálogo',
    'nav.artists': 'Artistas',
    'nav.artistsDesc': 'Discografías completas',
    'nav.tuner': 'Afinador',
    'nav.tunerDesc': 'Afinador en vivo y tonos guía',
    'nav.instruments': 'Instrumentos',
    'nav.instrumentsDesc': 'Guitarra, ukelele, bajo y más',
    'nav.contribute': 'Colaborar',
    'nav.contributeDesc': 'Aportar acordes o corregir',
    'nav.installPwa': 'Instalar app (PWA)',
    'nav.installShort': 'Instalar app',
    'nav.viewGithub': 'Ver código en GitHub ↗',
    'nav.themeToggle': 'Cambiar tema claro u oscuro',
    'lang.label': 'Idioma',
    'lang.aria': 'Cambiar idioma de la interfaz',
    'lang.auto': 'Automático (sistema)',
    'wake.label': 'Pantalla activa',
    'wake.aria': 'Evitar que se bloquee la pantalla',
    'wake.on': 'Activa',
    'wake.off': 'Off',
    'wake.titleOn': 'Pantalla fija activa (toca para permitir bloqueo)',
    'wake.titleOff': 'Mantener la pantalla encendida sin bloquearse',
    'footer.copy':
      'Catálogo abierto, gratuito, instalable (PWA) y sin anuncios de acordes y tablaturas.',
    'footer.contribute': 'Cómo colaborar',
    'footer.source': 'Código fuente',
    'backToTop.aria': 'Volver arriba',
    'backToTop.label': 'Subir',
    'pwa.title': 'Instalar Open Chords',
    'pwa.subtitle': 'Aplicación web progresiva (PWA)',
    'pwa.body':
      'Instala Open Chords en tu pantalla de inicio para abrirla a pantalla completa y consultar tus canciones guardadas incluso sin conexión.',
    'pwa.step1': 'Toca el botón Compartir en la barra de Safari.',
    'pwa.step2': 'Selecciona Añadir a pantalla de inicio.',
    'pwa.step3': 'Confirma tocando Añadir.',
    'pwa.ok': 'Entendido',

    // Searchable select
    'select.searchPlaceholder': 'Buscar opción…',
    'select.searchAria': 'Filtrar opciones',
    'select.noResults': 'Sin coincidencias',

    // Home page
    'page.home.title': 'Open Chords — Acordes y tablaturas gratis, sin anuncios y open source',
    'home.eyebrow': 'Biblioteca comunitaria · PWA offline · Sin anuncios',
    'home.h1Line1': 'Acordes y tablaturas.',
    'home.h1Line2': 'Abiertos para todos.',
    'home.intro':
      'Un catálogo estático, gratuito e instalable organizado por artista, álbum e instrumento. Toca sin distracciones con diagramas de acordes, transpositor, modo oscuro y autoscroll manos libres, y ayuda a crecer el repertorio con Pull Requests e Issues.',
    'home.ctaSearch': 'Buscar canciones',
    'home.ctaArtists': 'Ver todos los artistas',
    'home.ctaAdd': 'Añadir canción (PR)',
    'home.emblemPill': '100 % Open Source',
    'home.emblemMeta': 'Offline PWA · Modo oscuro',
    'home.statCharts': 'Fichas',
    'home.statArtists': 'Artistas',
    'home.statAlbums': 'Álbumes y lanzamientos',
    'home.statInstruments': 'Instrumentos soportados',
    'home.statActive': '({count} activo)',
    'home.recentEyebrow': 'Recién llegados',
    'home.recentTitle': 'Artistas agregados recientemente',
    'home.goSearch': 'Ir al buscador →',
    'home.fullDirectory': 'Directorio completo →',
    'home.releasesAndSongs': '{albums} lanzamientos · {songs} canciones',
    'home.instrumentsLabel': 'Instrumentos: {list}',
    'home.exploreDiscography': 'Explorar discografía →',
    'home.searchArtistSongs': 'Buscar sus canciones ↗',
    'home.collabTitle': '¿Buscas una canción o quieres sumar otro artista?',
    'home.collabBody':
      'Usa el buscador completo para filtrar entre las {count} fichas del catálogo o abre un Pull Request en GitHub para aportar nuevas canciones, correcciones e instrumentos.',
    'home.openSearch': 'Abrir buscador',
    'home.collabGuide': 'Guía de colaboración',

    // Search page
    'page.search.title': 'Buscar acordes y tablaturas — Open Chords',
    'search.eyebrow': 'Buscador del catálogo',
    'search.h1': 'Buscar canciones y acordes',
    'search.intro':
      'Filtra instantáneamente las {count} fichas disponibles por título, artista, álbum, año, instrumento, tonalidad, capo o dificultad.',
    'search.allSongs': 'Todas las canciones',
    'search.countMeta': '{charts} fichas · {artists} artistas',
    'search.inputLabel':
      'Buscar por canción, artista, álbum, año, tonalidad, capo o etiqueta',
    'search.placeholder':
      'Ej. “Wonderwall”, “Sin miedo a nada”, “De música ligera”, “capo 2”, “Am”…',
    'search.filterArtist': 'Artista',
    'search.allArtists': 'Todos los artistas',
    'search.filterAlbum': 'Álbum / Lanzamiento',
    'search.allAlbums': 'Todos los álbumes',
    'search.filterInstrument': 'Instrumento',
    'search.allInstruments': 'Todos los instrumentos',
    'search.filterType': 'Formato',
    'search.allTypes': 'Todos',
    'search.filterLevel': 'Dificultad',
    'search.allLevels': 'Todas',
    'search.sortLabel': 'Ordenar por',
    'search.sortAlbum': 'Álbum y número de pista',
    'search.sortYearDesc': 'Año (más reciente primero)',
    'search.sortTitle': 'Título (A–Z)',
    'search.sortLevel': 'Dificultad',
    'search.clearFilters': 'Limpiar filtros',
    'search.statusAll': 'Mostrando las {total} fichas del catálogo',
    'search.statusFilteredOne': '{visible} de {total} ficha encontrada',
    'search.statusFilteredMany': '{visible} de {total} fichas encontradas',
    'search.emptyText':
      'No encontramos fichas con esos filtros. Prueba con otro término, limpia los filtros o colabora añadiendo la canción al repositorio.',
    'search.requestSong': 'Solicitar canción (Issue) ↗',
    'search.howToPr': 'Cómo enviar un PR ↗',

    // Artists & Albums
    'page.artists.title': 'Artistas — Open Chords',
    'artists.eyebrow': 'Directorio por artista',
    'artists.h1': 'Artistas en el catálogo',
    'artists.intro':
      'Cada artista agrupa sus álbumes, EPs y sencillos ordenados cronológicamente con todas las versiones por instrumento disponibles.',
    'artists.viewDiscography': 'Ver discografía →',
    'artists.directoryStats': '{albums} lanzamientos · {songs} canciones · Instrumentos: {list}',
    'artists.songCount': '{count} canciones',
    'artists.addTitle': '¿Quieres agregar otro artista?',
    'artists.addBody':
      'Open Chords es un repositorio abierto. Crea una carpeta para el artista y sus álbumes bajo src/content/charts/<artista>/<album>/ y abre un Pull Request.',
    'artists.seeGuide': 'Ver guía de colaboración',
    'artists.goGithub': 'Ir al repositorio en GitHub ↗',
    'crumb.catalog': 'Catálogo',
    'crumb.artists': 'Artistas',
    'artist.discography': 'Discografía · {range}',
    'artist.intro':
      '{charts} fichas disponibles en {albums} lanzamientos. Instrumentos actuales: {list}.',
    'artist.openAlbum': 'Abrir página del álbum →',
    'album.intro': '{artist} · {songs} canciones · Instrumentos: {list}.',
    'album.backToArtist': '← Volver a la discografía de {artist}',

    // Chart detail page & tools
    'chart.versions': 'Versiones:',
    'chart.addInstrument': '+ Añadir instrumento (PR) ↗',
    'chart.transpose': 'Transponer',
    'chart.original': 'Original (0)',
    'chart.reset': 'Restablecer',
    'chart.text': 'Texto',
    'chart.print': 'Imprimir',
    'chart.draftStrong': 'Ficha colaborativa en borrador:',
    'chart.draftBody':
      'esta progresión inicial está abierta a revisión auditiva de la comunidad. Si encuentras mejores voicings, capo o arreglos de guitarra, puedes reportar una corrección o proponer un Pull Request.',
    'chart.chordsUsed': 'Acordes usados:',
    'chart.diagramsTitle': 'Diagramas de acordes',
    'chart.diagramsSub': 'Guitarra · E A D G B e',
    'chart.diagramsSubLefty': 'Guitarra (Zurdo) · e B G D A E',
    'chart.lefty': 'Zurdo',
    'chart.hide': 'Ocultar',
    'chart.show': 'Mostrar',
    'chart.position': 'Posición {idx}/{total} ↻',
    'chart.factsTitle': 'Ficha técnica',
    'chart.factArtist': 'Artista',
    'chart.factAlbum': 'Álbum / Lanzamiento',
    'chart.factTrack': 'Pista',
    'chart.factInstrument': 'Instrumento',
    'chart.factKey': 'Tonalidad',
    'chart.factTuning': 'Afinación',
    'chart.tuneLink': '· Afinar →',
    'chart.factCapo': 'Capo',
    'chart.noCapo': 'Sin capo',
    'chart.fret': 'Traste {n}',
    'chart.factTempo': 'Tempo',
    'chart.factDuration': 'Duración',
    'chart.factLevel': 'Dificultad',
    'chart.factStatus': 'Estado',
    'chart.factContributor': 'Colaborador',
    'chart.factLicense': 'Licencia de la ficha',
    'chart.reportIssue': 'Reportar corrección (Issue) ↗',
    'chart.editPr': 'Editar / mejorar ficha (PR) ↗',
    'chart.prevTrack': '← Pista anterior',
    'chart.nextTrack': 'Siguiente pista →',
    'chart.autoscroll': 'Auto-scroll',
    'chart.pause': 'Pausar',
    'chart.resume': 'Reanudar',
    'chart.countdown': 'En {n}…',
    'chart.screenLock': 'Pantalla fija',
    'chart.keyBadge': 'Tono {key}',
    'chart.feat': '(con {name})',
    'chart.easyMode': 'Nivel sencillo',
    'search.noBarreFilter': 'Sin cejilla ({count})',

    // Song Insights, Practice Studio, 3-step Plan & Similar Songs
    'insights.eyebrow': 'Análisis de acordes',
    'insights.essentialHeadline': 'Lo esencial: {count} acordes cubren el {pct} % de la canción',
    'insights.mainLoopLabel': 'Vuelta principal',
    'insights.mainLoopMeta': 'Se repite {times}× ({pct} % del tema)',
    'insights.practiceLoopBtn': 'Practicar vuelta (0.75×)',
    'insights.transitionsLabel': 'Cambios más repetidos',
    'insights.noBarreBadge': '✓ Sin cejilla · Todos los acordes son abiertos',
    'insights.capoTip': 'Tip sin cejilla: con capo en traste {capo} tocas {chords}',
    'insights.applyCapo': 'Usar capo {capo}',
    'insights.diagramLegend':
      '{open} sin cejilla · {barre} con cejilla · Dedos: 1 índice, 2 medio, 3 anular, 4 meñique',
    'practice.eyebrow': 'Estudio interactivo',
    'practice.title': 'Reproductor y práctica en vivo',
    'practice.modeYoutube': '▶ Video YouTube',
    'practice.modeMetronome': 'Metrónomo offline',
    'practice.loadYoutube': 'Cargar video sincronizado de YouTube',
    'practice.ytHint': 'Acordes sincronizados con el video · Bucle A–B y velocidad variable',
    'practice.openYoutube': 'Ver en YouTube ↗',
    'practice.next': 'Siguiente',
    'practice.play': 'Reproducir',
    'practice.sound': 'Sonido',
    'practice.muted': 'Silencio',
    'practice.speed': 'Velocidad',
    'practice.loop': 'Bucle A–B',
    'practice.markA': 'Marcar A',
    'practice.markB': 'Marcar B',
    'practice.loopMain': 'Vuelta',
    'practice.clearLoop': 'Limpiar',
    'practice.measure': 'Compás {n}',
    'practice.laneTitle': 'Acordes · Compases',
    'practice.laneHint': 'Toca o arrastra para saltar',
    'practice.now': 'AHORA',
    'practice.beats': '{n} pulsos',
    'practice.syncLabel': 'Sincronización',
    'practice.restart': 'Reiniciar',
    'plan.eyebrow': 'Guía de estudio',
    'plan.title': 'Tu plan para practicar esta canción',
    'plan.step1Title': 'Domina los acordes esenciales',
    'plan.step1Body':
      '{chords} cubren el {pct} % del tema. Toca cada cuerda por separado comprobando que suenen limpias con los dedos indicados.',
    'plan.step2Title': 'Encadena la vuelta principal a 0.75×',
    'plan.step2Body':
      'Usa el bucle A–B sobre {loop} a 0.75× en el reproductor. Sube a 1× cuando cambies de acorde sin frenar el pulso.',
    'plan.step3Title': 'Completa la canción al tempo real',
    'plan.step3BodyWithSec':
      'Suma los acordes secundarios ({secondary}) o activa “Nivel sencillo” en la barra superior para practicar una versión simplificada.',
    'plan.step3BodyClean':
      'Toca la canción completa de principio a fin con {chords} al 100 % de velocidad cuidando la dinámica entre verso y coro.',
    'similar.eyebrow': 'Sigue practicando',
    'similar.title': 'Canciones con acordes parecidos',
    'similar.subtitle':
      'Comparten acordes esenciales con esta canción: lo que practiques aquí te sirve para tocarlas.',
    'similar.browseNoBarre': 'Canciones sin cejilla →',

    // Chart markdown boilerplate headings
    'md.progHeading': 'Progresión armónica (Guitarra)',
    'md.voicingsHeading': 'Acordes y posiciones sugeridas (E A D G B e)',
    'md.rhythmHeading': 'Rasgueo y guía rítmica',
    'md.improveHeading': 'Cómo mejorar esta ficha',
    'md.editorialNote':
      'Nota editorial: Open Chords publica estructuras armónicas, acordes, diagramas y guías de interpretación sin reproducir letras protegidas por derechos de autor.',
    'md.improveBody':
      '¿Tienes un voicing más fiel, el punteo del intro o el solo completo? Usa los botones de la barra lateral para reportar una corrección (Issue) o editar esta ficha mediante Pull Request, o añade una versión para bajo, ukulele o piano en esta misma carpeta.',

    // Tuner page
    'page.tuner.title': 'Afinador de guitarra cromático y por cuerda — Open Chords',
    'tuner.eyebrow': 'Herramienta en vivo · 100 % offline · Sin anuncios',
    'tuner.h1': 'Afinador de guitarra',
    'tuner.intro':
      'Afina con el micrófono de tu dispositivo en tiempo real o toca cada cuerda para escuchar su tono de referencia. Todo se procesa localmente en tu navegador, incluso sin conexión.',
    'tuner.labelTuning': 'Afinación',
    'tuner.labelMode': 'Modo',
    'tuner.modeAuto': 'Auto',
    'tuner.modeManual': 'Fijar cuerda',
    'tuner.modeChromatic': 'Cromático',
    'tuner.labelCalibration': 'Calibración',
    'tuner.micStart': 'Activar micrófono',
    'tuner.micStop': 'Detener micrófono',
    'tuner.privacy':
      'El audio se procesa en tiempo real dentro de tu dispositivo y nunca se graba ni se envía a ningún servidor.',
    'tuner.stringsTitle': 'Cuerdas y tonos de referencia',
    'tuner.stringsHint': 'Toca una cuerda para escuchar su nota guía (6ª grave → 1ª aguda)',
    'tuner.resetMarks': 'Reiniciar marcas ✓',
    'tuner.statusIdle': 'Activa el micrófono o pulsa una cuerda para escuchar el tono guía',
    'tuner.statusListening': 'Toca una cuerda al aire…',
    'tuner.statusListeningHold': 'Escuchando… toca una cuerda al aire',
    'tuner.statusInTune': '¡Afinada! ✓',
    'tuner.statusCloseFlat': 'Casi lista · sube un poco ↑',
    'tuner.statusFlat': 'Muy grave · sube la tensión ↑',
    'tuner.statusCloseSharp': 'Casi lista · baja un poco ↓',
    'tuner.statusSharp': 'Muy aguda · afloja un poco ↓',
    'tuner.statusPlayingRef': 'Reproduciendo tono de referencia ({note}) ♪',
    'tuner.badgeTuned': '✓ Afinada',
    'tuner.badgeTarget': 'Objetivo',
    'tuner.badgeTone': '♪ Tono',
    'tuner.refTag': 'Tono guía',
    'tuner.stringNum': 'Cuerda {n}',
    'tuner.targetFreq': 'Objetivo {hz} Hz',
    'tuner.errUnsupported':
      'Tu navegador no permite acceso al micrófono en este contexto. Asegúrate de abrir Open Chords con HTTPS o usa los tonos guía de cada cuerda.',
    'tuner.errNoWebAudio': 'Web Audio API no está disponible en este navegador.',
    'tuner.errDenied':
      'Permiso de micrófono denegado. Habilita el micrófono para este sitio en los ajustes de tu navegador (o usa los tonos guía de cada cuerda).',
    'tuner.errNotFound':
      'No se detectó ningún micrófono conectado. Puedes usar igualmente los tonos de referencia pulsando cada cuerda.',
    'tuner.errGeneric':
      'No se pudo iniciar el micrófono. Intenta nuevamente o utiliza los tonos de referencia de cada cuerda.',
    'tuner.tip1Title': 'Consejo de precisión',
    'tuner.tip1Body':
      'Si la nota está demasiado aguda, afloja un poco por debajo del tono objetivo y vuelve a subir apretando la clavija; así la cuerda mantiene mejor la afinación.',
    'tuner.tip2Title': 'Sonido limpio',
    'tuner.tip2Body':
      'Acerca el micrófono a la boca o pastillas de la guitarra y toca una sola cuerda al aire a la vez, silenciando las demás con la mano.',
    'tuner.tip3Title': '¿Ya estás afinado?',
    'tuner.tip3Body':
      'Explora el buscador de canciones o los artistas del catálogo con diagramas visuales y autoscroll manos libres.',

    // Instruments page
    'page.instruments.title': 'Instrumentos soportados — Open Chords',
    'instruments.eyebrow': 'Arquitectura multi-instrumento',
    'instruments.h1': 'Instrumentos soportados',
    'instruments.intro':
      'Cada canción puede tener múltiples versiones en paralelo —una por instrumento— dentro de su misma carpeta. Actualmente el catálogo inicia con versiones de Guitarra, y cualquier colaborador puede añadir versiones para otros instrumentos mediante Pull Request.',
    'instruments.chartsCount': '{count} fichas',
    'instruments.openPrs': 'Abierto a PRs',
    'instruments.defaultTuning': 'Afinación habitual',
    'instruments.notation': 'Notación',
    'instruments.explore': 'Explorar fichas de {name} →',
    'instruments.addFirst': 'Añadir primera versión de {name} (PR) ↗',

    // Collaborate page
    'page.collab.title': 'Colaborar — Open Chords',
    'collab.eyebrow': 'Comunidad abierta en GitHub',
    'collab.h1': 'Cómo colaborar en Open Chords',
    'collab.intro':
      'Open Chords se mantiene 100 % en GitHub y se despliega automáticamente en GitHub Pages en cada cambio aceptado en main. Puedes sumar canciones, corregir acordes o aportar nuevos instrumentos.',
    'collab.readContributing': 'Leer CONTRIBUTING.md ↗',
    'collab.requestSong': 'Solicitar una canción (Issue) ↗',
    'collab.reportFix': 'Reportar corrección (Issue) ↗',
    'collab.s1Title': '1. Añadir una canción o un instrumento (Pull Request)',
    'collab.s1P1':
      'Cada ficha es un archivo Markdown organizado por artista, álbum, canción e instrumento:',
    'collab.s1P2':
      'Al agregar un archivo con otro nombre de instrumento en la misma carpeta, el sitio genera automáticamente un selector de versiones en la página de la canción.',
    'collab.s2Title': '2. Reportar errores o proponer mejoras (Issues)',
    'collab.s2P1':
      'En la parte lateral de cada canción encontrarás el botón Reportar corrección (Issue), que prellena el formulario de GitHub con el nombre de la canción, el instrumento y la ruta exacta del archivo. Úsalo para señalar:',
    'collab.s2Li1': 'Acordes incorrectos, tonalidad real o posición de capo.',
    'collab.s2Li2': 'Secciones faltantes (intro, puente, solo, outro) o tablaturas de riffs.',
    'collab.s2Li3': 'Errores de afinación, tempo (BPM) o metadatos del álbum.',
    'collab.s3Title': '3. Política de contenido sin letras con copyright',
    'collab.s3P1':
      'Para mantener el proyecto legal, libre y sostenible como código abierto, las fichas de Open Chords se enfocan en progresiones armónicas por sección, diagramas de acordes, patrones de rasgueo, guías rítmicas y tablaturas originales de referencia, sin reproducir letras completas protegidas por derechos de autor.',
    'collab.s4Title': '4. Validación automática antes de desplegar',
    'collab.s4P1':
      'Todos los Pull Requests pasan por GitHub Actions (bun run check y bun run build) para validar el esquema del frontmatter, los enlaces y la compilación estática antes de integrarse y publicarse en GitHub Pages.',
    'collab.quickLinks': 'Accesos rápidos',
    'collab.repo': 'Repositorio',
    'collab.fixTemplate': 'Plantilla de corrección',
    'collab.openFixIssue': 'Abrir Issue de corrección ↗',
    'collab.requestLabel': 'Solicitar canción',
    'collab.openRequestIssue': 'Abrir Issue de solicitud ↗',
    'collab.supportedInst': 'Instrumentos admitidos',
    'collab.seeFullList': 'Ver lista completa →',

    // Offline page
    'page.offline.title': 'Sin conexión — Open Chords',
    'offline.eyebrow': 'Modo sin conexión (PWA)',
    'offline.h1': 'Sin conexión en este momento',
    'offline.intro':
      'No pudimos cargar esta página porque no hay conexión a internet. Todas las fichas de canciones que ya abriste antes se guardan automáticamente para que puedas seguir tocando sin señal.',
    'offline.goSaved': 'Ir al catálogo guardado',
    'offline.retry': 'Reintentar',
  },

  en: {
    // Global chrome & nav
    'skip.main': 'Skip to main content',
    'brand.sub': 'Ad-free · Open source',
    'nav.aria': 'Main navigation',
    'nav.menu': 'Menu',
    'nav.title': 'Navigation',
    'nav.close': 'Close menu',
    'nav.home': 'Home',
    'nav.homeDesc': 'Recent artists and highlights',
    'nav.search': 'Search',
    'nav.searchDesc': 'Catalog search and filters',
    'nav.artists': 'Artists',
    'nav.artistsDesc': 'Full discographies',
    'nav.tuner': 'Tuner',
    'nav.tunerDesc': 'Live mic tuner & reference tones',
    'nav.instruments': 'Instruments',
    'nav.instrumentsDesc': 'Guitar, ukulele, bass & more',
    'nav.contribute': 'Contribute',
    'nav.contributeDesc': 'Add chords or report fixes',
    'nav.installPwa': 'Install app (PWA)',
    'nav.installShort': 'Install app',
    'nav.viewGithub': 'View source on GitHub ↗',
    'nav.themeToggle': 'Switch light or dark theme',
    'lang.label': 'Language',
    'lang.aria': 'Change interface language',
    'lang.auto': 'Automatic (OS)',
    'wake.label': 'Keep screen on',
    'wake.aria': 'Keep screen awake',
    'wake.on': 'On',
    'wake.off': 'Off',
    'wake.titleOn': 'Keep screen on active (tap to allow sleep)',
    'wake.titleOff': 'Keep screen awake without locking',
    'footer.copy':
      'Open, free, installable (PWA), ad-free catalog of guitar chords and tablature.',
    'footer.contribute': 'How to contribute',
    'footer.source': 'Source code',
    'backToTop.aria': 'Back to top',
    'backToTop.label': 'Top',
    'pwa.title': 'Install Open Chords',
    'pwa.subtitle': 'Progressive Web App (PWA)',
    'pwa.body':
      'Install Open Chords to your home screen for fullscreen playback and offline access to your opened song charts.',
    'pwa.step1': 'Tap the Share button in the Safari toolbar.',
    'pwa.step2': 'Select Add to Home Screen.',
    'pwa.step3': 'Confirm by tapping Add.',
    'pwa.ok': 'Got it',

    // Searchable select
    'select.searchPlaceholder': 'Search option…',
    'select.searchAria': 'Filter options',
    'select.noResults': 'No matches',

    // Home page
    'page.home.title': 'Open Chords — Free, ad-free, open-source chords & tabs',
    'home.eyebrow': 'Community library · Offline PWA · Ad-free',
    'home.h1Line1': 'Chords & tablature.',
    'home.h1Line2': 'Open to everyone.',
    'home.intro':
      'A free, installable static catalog organized by artist, album, and instrument. Play distraction-free with chord diagrams, live transposition, dark mode, and hands-free autoscroll — and help grow the library via Pull Requests and Issues.',
    'home.ctaSearch': 'Search songs',
    'home.ctaArtists': 'Browse all artists',
    'home.ctaAdd': 'Add a song (PR)',
    'home.emblemPill': '100% Open Source',
    'home.emblemMeta': 'Offline PWA · Dark mode',
    'home.statCharts': 'Charts',
    'home.statArtists': 'Artists',
    'home.statAlbums': 'Albums & releases',
    'home.statInstruments': 'Supported instruments',
    'home.statActive': '({count} active)',
    'home.recentEyebrow': 'Recently added',
    'home.recentTitle': 'Recently added artists',
    'home.goSearch': 'Go to search →',
    'home.fullDirectory': 'Full directory →',
    'home.releasesAndSongs': '{albums} releases · {songs} songs',
    'home.instrumentsLabel': 'Instruments: {list}',
    'home.exploreDiscography': 'Explore discography →',
    'home.searchArtistSongs': 'Search their songs ↗',
    'home.collabTitle': 'Looking for a song or want to add an artist?',
    'home.collabBody':
      'Use the full catalog search to filter across all {count} charts, or open a Pull Request on GitHub to contribute new songs, fixes, and instruments.',
    'home.openSearch': 'Open search',
    'home.collabGuide': 'Contribution guide',

    // Search page
    'page.search.title': 'Search chords & tabs — Open Chords',
    'search.eyebrow': 'Catalog search',
    'search.h1': 'Search songs & chords',
    'search.intro':
      'Instantly filter all {count} charts by title, artist, album, year, instrument, key, capo, or difficulty.',
    'search.allSongs': 'All songs',
    'search.countMeta': '{charts} charts · {artists} artists',
    'search.inputLabel': 'Search by song, artist, album, year, key, capo, or tag',
    'search.placeholder':
      'e.g. “Wonderwall”, “Nothing Else Matters”, “Here Comes the Sun”, “capo 2”, “Am”…',
    'search.filterArtist': 'Artist',
    'search.allArtists': 'All artists',
    'search.filterAlbum': 'Album / Release',
    'search.allAlbums': 'All albums',
    'search.filterInstrument': 'Instrument',
    'search.allInstruments': 'All instruments',
    'search.filterType': 'Format',
    'search.allTypes': 'All formats',
    'search.filterLevel': 'Difficulty',
    'search.allLevels': 'All levels',
    'search.sortLabel': 'Sort by',
    'search.sortAlbum': 'Album & track number',
    'search.sortYearDesc': 'Year (newest first)',
    'search.sortTitle': 'Title (A–Z)',
    'search.sortLevel': 'Difficulty',
    'search.clearFilters': 'Clear filters',
    'search.statusAll': 'Showing all {total} charts in catalog',
    'search.statusFilteredOne': '{visible} of {total} chart found',
    'search.statusFilteredMany': '{visible} of {total} charts found',
    'search.emptyText':
      'No charts match those filters. Try another term, clear your filters, or contribute the song via GitHub.',
    'search.requestSong': 'Request a song (Issue) ↗',
    'search.howToPr': 'How to submit a PR ↗',

    // Artists & Albums
    'page.artists.title': 'Artists — Open Chords',
    'artists.eyebrow': 'Artist directory',
    'artists.h1': 'Artists in the catalog',
    'artists.intro':
      'Each artist groups their albums, EPs, and singles chronologically with all available instrument versions.',
    'artists.viewDiscography': 'View discography →',
    'artists.directoryStats': '{albums} releases · {songs} songs · Instruments: {list}',
    'artists.songCount': '{count} songs',
    'artists.addTitle': 'Want to add another artist?',
    'artists.addBody':
      'Open Chords is an open repository. Create a folder for the artist and albums under src/content/charts/<artist>/<album>/ and open a Pull Request.',
    'artists.seeGuide': 'Read contribution guide',
    'artists.goGithub': 'Open repository on GitHub ↗',
    'crumb.catalog': 'Catalog',
    'crumb.artists': 'Artists',
    'artist.discography': 'Discography · {range}',
    'artist.intro':
      '{charts} charts available across {albums} releases. Current instruments: {list}.',
    'artist.openAlbum': 'Open album page →',
    'album.intro': '{artist} · {songs} songs · Instruments: {list}.',
    'album.backToArtist': '← Back to {artist} discography',

    // Chart detail page & tools
    'chart.versions': 'Versions:',
    'chart.addInstrument': '+ Add instrument (PR) ↗',
    'chart.transpose': 'Transpose',
    'chart.original': 'Original (0)',
    'chart.reset': 'Reset',
    'chart.text': 'Text',
    'chart.print': 'Print',
    'chart.draftStrong': 'Open community draft:',
    'chart.draftBody':
      'this initial progression is open for community review. If you have more accurate voicings, capo, or guitar arrangements, please report a correction or submit a Pull Request.',
    'chart.chordsUsed': 'Chords used:',
    'chart.diagramsTitle': 'Chord diagrams',
    'chart.diagramsSub': 'Guitar · E A D G B e',
    'chart.diagramsSubLefty': 'Guitar (Left-handed) · e B G D A E',
    'chart.lefty': 'Left-handed',
    'chart.hide': 'Hide',
    'chart.show': 'Show',
    'chart.position': 'Voicing {idx}/{total} ↻',
    'chart.factsTitle': 'Chart info',
    'chart.factArtist': 'Artist',
    'chart.factAlbum': 'Album / Release',
    'chart.factTrack': 'Track',
    'chart.factInstrument': 'Instrument',
    'chart.factKey': 'Key',
    'chart.factTuning': 'Tuning',
    'chart.tuneLink': '· Tune →',
    'chart.factCapo': 'Capo',
    'chart.noCapo': 'No capo',
    'chart.fret': 'Fret {n}',
    'chart.factTempo': 'Tempo',
    'chart.factDuration': 'Duration',
    'chart.factLevel': 'Difficulty',
    'chart.factStatus': 'Status',
    'chart.factContributor': 'Contributor',
    'chart.factLicense': 'Chart license',
    'chart.reportIssue': 'Report correction (Issue) ↗',
    'chart.editPr': 'Edit / improve chart (PR) ↗',
    'chart.prevTrack': '← Previous track',
    'chart.nextTrack': 'Next track →',
    'chart.autoscroll': 'Auto-scroll',
    'chart.pause': 'Pause',
    'chart.resume': 'Resume',
    'chart.countdown': 'In {n}…',
    'chart.screenLock': 'Screen on',
    'chart.keyBadge': 'Key {key}',
    'chart.feat': '(feat. {name})',
    'chart.easyMode': 'Easy mode',
    'search.noBarreFilter': 'No barre ({count})',

    // Song Insights, Practice Studio, 3-step Plan & Similar Songs
    'insights.eyebrow': 'Chord analysis',
    'insights.essentialHeadline': 'The essentials: {count} chords cover {pct}% of the song',
    'insights.mainLoopLabel': 'Main loop',
    'insights.mainLoopMeta': 'Repeats {times}× ({pct}% of song)',
    'insights.practiceLoopBtn': 'Practice loop (0.75×)',
    'insights.transitionsLabel': 'Most repeated transitions',
    'insights.noBarreBadge': '✓ No barre chords · All shapes are open',
    'insights.capoTip': 'No-barre tip: with capo on fret {capo} you play {chords}',
    'insights.applyCapo': 'Use capo {capo}',
    'insights.diagramLegend':
      '{open} open · {barre} barre · Fingers: 1 index, 2 middle, 3 ring, 4 pinky',
    'practice.eyebrow': 'Interactive studio',
    'practice.title': 'Live practice & chord player',
    'practice.modeYoutube': '▶ YouTube Video',
    'practice.modeMetronome': 'Offline metronome',
    'practice.loadYoutube': 'Load synced YouTube video',
    'practice.ytHint': 'Chords synced to video · A–B loop & variable speed',
    'practice.openYoutube': 'Watch on YouTube ↗',
    'practice.next': 'Up next',
    'practice.play': 'Play',
    'practice.sound': 'Sound',
    'practice.muted': 'Muted',
    'practice.speed': 'Speed',
    'practice.loop': 'A–B Loop',
    'practice.markA': 'Set A',
    'practice.markB': 'Set B',
    'practice.loopMain': 'Main loop',
    'practice.clearLoop': 'Clear',
    'practice.measure': 'Bar {n}',
    'practice.laneTitle': 'Chords · Measures',
    'practice.laneHint': 'Tap or drag to jump',
    'practice.now': 'NOW',
    'practice.beats': '{n} beats',
    'practice.syncLabel': 'Sync offset',
    'practice.restart': 'Restart',
    'plan.eyebrow': 'Study guide',
    'plan.title': 'Your practice plan for this song',
    'plan.step1Title': 'Master the essential chords',
    'plan.step1Body':
      '{chords} cover {pct}% of the track. Pluck each string one by one to make sure every note rings cleanly with the shown finger numbers.',
    'plan.step2Title': 'Lock in the main loop at 0.75×',
    'plan.step2Body':
      'Use the A–B loop over {loop} at 0.75× in the player. Raise the speed to 1× once your chord changes stay steady on the beat.',
    'plan.step3Title': 'Play the full song at tempo',
    'plan.step3BodyWithSec':
      'Add the secondary chords ({secondary}) or enable “Easy mode” in the top toolbar to practice a simplified version.',
    'plan.step3BodyClean':
      'Play the full song start to finish using {chords} at 100% speed, focusing on dynamics between verse and chorus.',
    'similar.eyebrow': 'Keep practicing',
    'similar.title': 'Songs with similar chords',
    'similar.subtitle':
      'They share essential chords with this song—what you practice here carries right over.',
    'similar.browseNoBarre': 'No-barre songs →',

    // Chart markdown boilerplate headings
    'md.progHeading': 'Harmonic progression (Guitar)',
    'md.voicingsHeading': 'Suggested chords & voicings (E A D G B e)',
    'md.rhythmHeading': 'Strumming & rhythm guide',
    'md.improveHeading': 'How to improve this chart',
    'md.editorialNote':
      'Editorial note: Open Chords publishes harmonic structures, chords, diagrams, and playing guides without reproducing copyrighted lyrics.',
    'md.improveBody':
      'Have a more accurate voicing, the intro riff, or the full solo? Use the sidebar buttons to report a correction (Issue) or edit this chart via Pull Request, or add a bass, ukulele, or piano version in the same folder.',

    // Tuner page
    'page.tuner.title': 'Chromatic & string guitar tuner — Open Chords',
    'tuner.eyebrow': 'Live tool · 100% offline · Ad-free',
    'tuner.h1': 'Guitar tuner',
    'tuner.intro':
      'Tune in real time with your device microphone or tap any string to hear its reference tone. Everything runs locally in your browser, even offline.',
    'tuner.labelTuning': 'Tuning',
    'tuner.labelMode': 'Mode',
    'tuner.modeAuto': 'Auto',
    'tuner.modeManual': 'Lock string',
    'tuner.modeChromatic': 'Chromatic',
    'tuner.labelCalibration': 'Calibration',
    'tuner.micStart': 'Start microphone',
    'tuner.micStop': 'Stop microphone',
    'tuner.privacy':
      'Audio is processed locally in real time on your device and is never recorded or sent to any server.',
    'tuner.stringsTitle': 'Strings & reference tones',
    'tuner.stringsHint': 'Tap a string to hear its guide pitch (6th low → 1st high)',
    'tuner.resetMarks': 'Reset checkmarks ✓',
    'tuner.statusIdle': 'Start the microphone or tap a string to hear its reference tone',
    'tuner.statusListening': 'Pluck an open string…',
    'tuner.statusListeningHold': 'Listening… pluck an open string',
    'tuner.statusInTune': 'In tune! ✓',
    'tuner.statusCloseFlat': 'Almost there · tune slightly up ↑',
    'tuner.statusFlat': 'Too flat · tighten the string ↑',
    'tuner.statusCloseSharp': 'Almost there · tune slightly down ↓',
    'tuner.statusSharp': 'Too sharp · loosen slightly ↓',
    'tuner.statusPlayingRef': 'Playing reference tone ({note}) ♪',
    'tuner.badgeTuned': '✓ Tuned',
    'tuner.badgeTarget': 'Target',
    'tuner.badgeTone': '♪ Tone',
    'tuner.refTag': 'Guide tone',
    'tuner.stringNum': 'String {n}',
    'tuner.targetFreq': 'Target {hz} Hz',
    'tuner.errUnsupported':
      'Your browser does not allow microphone access here. Make sure Open Chords is served over HTTPS or use the string reference tones.',
    'tuner.errNoWebAudio': 'Web Audio API is not available in this browser.',
    'tuner.errDenied':
      'Microphone permission denied. Allow microphone access for this site in your browser settings (or use the reference tones).',
    'tuner.errNotFound':
      'No microphone detected. You can still use the reference tones by tapping each string.',
    'tuner.errGeneric':
      'Could not start the microphone. Try again or use each string’s reference tone.',
    'tuner.tip1Title': 'Precision tip',
    'tuner.tip1Body':
      'If a string is sharp, loosen slightly below pitch and tune back up by tightening the peg — the string will hold its tuning much better.',
    'tuner.tip2Title': 'Clean signal',
    'tuner.tip2Body':
      'Bring the microphone close to the soundhole or pickups and pluck one open string at a time while muting the rest.',
    'tuner.tip3Title': 'All tuned up?',
    'tuner.tip3Body':
      'Explore the song search or catalog artists with interactive chord diagrams and hands-free autoscroll.',

    // Instruments page
    'page.instruments.title': 'Supported instruments — Open Chords',
    'instruments.eyebrow': 'Multi-instrument architecture',
    'instruments.h1': 'Supported instruments',
    'instruments.intro':
      'Every song can host multiple parallel versions — one per instrument — inside its own folder. The catalog currently launches with Guitar charts, and anyone can add other instruments via Pull Request.',
    'instruments.chartsCount': '{count} charts',
    'instruments.openPrs': 'Open to PRs',
    'instruments.defaultTuning': 'Standard tuning',
    'instruments.notation': 'Notation',
    'instruments.explore': 'Browse {name} charts →',
    'instruments.addFirst': 'Add first {name} version (PR) ↗',

    // Collaborate page
    'page.collab.title': 'Contribute — Open Chords',
    'collab.eyebrow': 'Open community on GitHub',
    'collab.h1': 'How to contribute to Open Chords',
    'collab.intro':
      'Open Chords lives 100% on GitHub and deploys automatically to GitHub Pages on every accepted change to main. You can add songs, fix chords, or contribute new instruments.',
    'collab.readContributing': 'Read CONTRIBUTING.md ↗',
    'collab.requestSong': 'Request a song (Issue) ↗',
    'collab.reportFix': 'Report a correction (Issue) ↗',
    'collab.s1Title': '1. Add a song or instrument (Pull Request)',
    'collab.s1P1':
      'Each chart is a Markdown file organized by artist, album, song, and instrument:',
    'collab.s1P2':
      'Adding a file with another instrument name in the same folder automatically creates a version switcher on the song page.',
    'collab.s2Title': '2. Report errors or suggest improvements (Issues)',
    'collab.s2P1':
      'In the sidebar of every song you will find a Report correction (Issue) button that pre-fills GitHub with the song title, instrument, and exact file path. Use it to report:',
    'collab.s2Li1': 'Incorrect chords, actual key, or capo position.',
    'collab.s2Li2': 'Missing sections (intro, bridge, solo, outro) or riff tabs.',
    'collab.s2Li3': 'Tuning, tempo (BPM), or album metadata errors.',
    'collab.s3Title': '3. No copyrighted lyrics policy',
    'collab.s3P1':
      'To keep the project legal, free, and sustainable as open source, Open Chords charts focus on harmonic progressions by section, chord diagrams, strumming patterns, rhythm guides, and original reference tabs without reproducing full copyrighted lyrics.',
    'collab.s4Title': '4. Automated checks before deploy',
    'collab.s4P1':
      'Every Pull Request runs GitHub Actions (bun run check and bun run build) to validate frontmatter schemas, links, and static builds before merging and publishing to GitHub Pages.',
    'collab.quickLinks': 'Quick links',
    'collab.repo': 'Repository',
    'collab.fixTemplate': 'Correction template',
    'collab.openFixIssue': 'Open correction Issue ↗',
    'collab.requestLabel': 'Request a song',
    'collab.openRequestIssue': 'Open request Issue ↗',
    'collab.supportedInst': 'Supported instruments',
    'collab.seeFullList': 'View full list →',

    // Offline page
    'page.offline.title': 'Offline — Open Chords',
    'offline.eyebrow': 'Offline mode (PWA)',
    'offline.h1': 'You are currently offline',
    'offline.intro':
      'We could not load this page without an internet connection. Every song chart you opened previously is cached automatically so you can keep playing offline.',
    'offline.goSaved': 'Go to saved catalog',
    'offline.retry': 'Retry',
  },

  fr: {
    // Global chrome & nav
    'skip.main': 'Aller au contenu principal',
    'brand.sub': 'Sans pub · Open source',
    'nav.aria': 'Navigation principale',
    'nav.menu': 'Menu',
    'nav.title': 'Navigation',
    'nav.close': 'Fermer le menu',
    'nav.home': 'Accueil',
    'nav.homeDesc': 'Artistes récents et nouveautés',
    'nav.search': 'Rechercher',
    'nav.searchDesc': 'Recherche et filtres du catalogue',
    'nav.artists': 'Artistes',
    'nav.artistsDesc': 'Discographies complètes',
    'nav.tuner': 'Accordeur',
    'nav.tunerDesc': 'Accordeur en direct et notes guides',
    'nav.instruments': 'Instruments',
    'nav.instrumentsDesc': 'Guitare, ukulélé, basse et plus',
    'nav.contribute': 'Contribuer',
    'nav.contributeDesc': 'Ajouter des accords ou corriger',
    'nav.installPwa': "Installer l'app (PWA)",
    'nav.installShort': "Installer l'app",
    'nav.viewGithub': 'Voir le code sur GitHub ↗',
    'nav.themeToggle': 'Changer de thème clair ou sombre',
    'lang.label': 'Langue',
    'lang.aria': "Changer la langue de l'interface",
    'lang.auto': 'Automatique (système)',
    'wake.label': 'Écran actif',
    'wake.aria': 'Empêcher la mise en veille de l’écran',
    'wake.on': 'Actif',
    'wake.off': 'Off',
    'wake.titleOn': 'Écran maintenu actif (appuyer pour désactiver)',
    'wake.titleOff': 'Maintenir l’écran allumé sans verrouillage',
    'footer.copy':
      'Catalogue ouvert, gratuit, installable (PWA) et sans publicité d’accords et de tablatures.',
    'footer.contribute': 'Comment contribuer',
    'footer.source': 'Code source',
    'backToTop.aria': 'Retour en haut',
    'backToTop.label': 'Haut',
    'pwa.title': 'Installer Open Chords',
    'pwa.subtitle': 'Application web progressive (PWA)',
    'pwa.body':
      'Installez Open Chords sur votre écran d’accueil pour l’ouvrir en plein écran et consulter vos partitions enregistrées même hors ligne.',
    'pwa.step1': 'Touchez le bouton Partager dans la barre de Safari.',
    'pwa.step2': 'Sélectionnez Sur l’écran d’accueil.',
    'pwa.step3': 'Confirmez en touchant Ajouter.',
    'pwa.ok': 'Compris',

    // Searchable select
    'select.searchPlaceholder': 'Rechercher une option…',
    'select.searchAria': 'Filtrer les options',
    'select.noResults': 'Aucun résultat',

    // Home page
    'page.home.title': 'Open Chords — Accords et tablatures gratuits, sans pub et open source',
    'home.eyebrow': 'Bibliothèque communautaire · PWA hors ligne · Sans pub',
    'home.h1Line1': 'Accords et tablatures.',
    'home.h1Line2': 'Ouverts à tous.',
    'home.intro':
      'Un catalogue statique, gratuit et installable organisé par artiste, album et instrument. Jouez sans distraction avec diagrammes d’accords, transposition, mode sombre et défilement automatique mains libres, et enrichissez le répertoire par Pull Requests et Issues.',
    'home.ctaSearch': 'Rechercher un titre',
    'home.ctaArtists': 'Voir tous les artistes',
    'home.ctaAdd': 'Ajouter une chanson (PR)',
    'home.emblemPill': '100 % Open Source',
    'home.emblemMeta': 'PWA hors ligne · Mode sombre',
    'home.statCharts': 'Partitions',
    'home.statArtists': 'Artistes',
    'home.statAlbums': 'Albums et sorties',
    'home.statInstruments': 'Instruments pris en charge',
    'home.statActive': '({count} actif)',
    'home.recentEyebrow': 'Nouveautés',
    'home.recentTitle': 'Artistes ajoutés récemment',
    'home.goSearch': 'Ouvrir la recherche →',
    'home.fullDirectory': 'Répertoire complet →',
    'home.releasesAndSongs': '{albums} sorties · {songs} chansons',
    'home.instrumentsLabel': 'Instruments : {list}',
    'home.exploreDiscography': 'Explorer la discographie →',
    'home.searchArtistSongs': 'Chercher ses titres ↗',
    'home.collabTitle': 'Vous cherchez un titre ou souhaitez ajouter un artiste ?',
    'home.collabBody':
      'Utilisez la recherche complète pour filtrer parmi les {count} partitions du catalogue ou ouvrez une Pull Request sur GitHub pour proposer de nouveaux morceaux, corrections ou instruments.',
    'home.openSearch': 'Ouvrir la recherche',
    'home.collabGuide': 'Guide de contribution',

    // Search page
    'page.search.title': 'Rechercher des accords et tablatures — Open Chords',
    'search.eyebrow': 'Recherche du catalogue',
    'search.h1': 'Rechercher chansons et accords',
    'search.intro':
      'Filtrez instantanément les {count} partitions par titre, artiste, album, année, instrument, tonalité, capo ou difficulté.',
    'search.allSongs': 'Toutes les chansons',
    'search.countMeta': '{charts} partitions · {artists} artistes',
    'search.inputLabel':
      'Rechercher par chanson, artiste, album, année, tonalité, capo ou étiquette',
    'search.placeholder':
      'Ex. « Wonderwall », « Nothing Else Matters », « De música ligera », « capo 2 », « Am »…',
    'search.filterArtist': 'Artiste',
    'search.allArtists': 'Tous les artistes',
    'search.filterAlbum': 'Album / Sortie',
    'search.allAlbums': 'Tous les albums',
    'search.filterInstrument': 'Instrument',
    'search.allInstruments': 'Tous les instruments',
    'search.filterType': 'Format',
    'search.allTypes': 'Tous les formats',
    'search.filterLevel': 'Difficulté',
    'search.allLevels': 'Tous niveaux',
    'search.sortLabel': 'Trier par',
    'search.sortAlbum': 'Album et numéro de piste',
    'search.sortYearDesc': 'Année (plus récent)',
    'search.sortTitle': 'Titre (A–Z)',
    'search.sortLevel': 'Difficulté',
    'search.clearFilters': 'Effacer les filtres',
    'search.statusAll': 'Affichage des {total} partitions du catalogue',
    'search.statusFilteredOne': '{visible} sur {total} partition trouvée',
    'search.statusFilteredMany': '{visible} sur {total} partitions trouvées',
    'search.emptyText':
      'Aucune partition ne correspond à ces filtres. Essayez un autre terme, effacez les filtres ou proposez la chanson sur GitHub.',
    'search.requestSong': 'Demander une chanson (Issue) ↗',
    'search.howToPr': 'Comment envoyer une PR ↗',

    // Artists & Albums
    'page.artists.title': 'Artistes — Open Chords',
    'artists.eyebrow': 'Répertoire par artiste',
    'artists.h1': 'Artistes du catalogue',
    'artists.intro':
      'Chaque artiste regroupe ses albums, EP et singles par ordre chronologique avec toutes les versions d’instruments disponibles.',
    'artists.viewDiscography': 'Voir la discographie →',
    'artists.directoryStats': '{albums} sorties · {songs} chansons · Instruments : {list}',
    'artists.songCount': '{count} chansons',
    'artists.addTitle': 'Vous voulez ajouter un autre artiste ?',
    'artists.addBody':
      'Open Chords est un dépôt ouvert. Créez un dossier pour l’artiste et ses albums sous src/content/charts/<artiste>/<album>/ et ouvrez une Pull Request.',
    'artists.seeGuide': 'Voir le guide de contribution',
    'artists.goGithub': 'Voir le dépôt sur GitHub ↗',
    'crumb.catalog': 'Catalogue',
    'crumb.artists': 'Artistes',
    'artist.discography': 'Discographie · {range}',
    'artist.intro':
      '{charts} partitions disponibles sur {albums} sorties. Instruments actuels : {list}.',
    'artist.openAlbum': 'Ouvrir la page de l’album →',
    'album.intro': '{artist} · {songs} chansons · Instruments : {list}.',
    'album.backToArtist': '← Retour à la discographie de {artist}',

    // Chart detail page & tools
    'chart.versions': 'Versions :',
    'chart.addInstrument': '+ Ajouter un instrument (PR) ↗',
    'chart.transpose': 'Transposer',
    'chart.original': 'Original (0)',
    'chart.reset': 'Réinitialiser',
    'chart.text': 'Texte',
    'chart.print': 'Imprimer',
    'chart.draftStrong': 'Brouillon communautaire :',
    'chart.draftBody':
      'cette progression initiale est ouverte à la relecture de la communauté. Si vous avez de meilleurs voicings, un capo ou des arrangements plus fidèles, signalez une correction ou proposez une Pull Request.',
    'chart.chordsUsed': 'Accords utilisés :',
    'chart.diagramsTitle': "Diagrammes d'accords",
    'chart.diagramsSub': 'Guitare · E A D G B e',
    'chart.diagramsSubLefty': 'Guitare (Gaucher) · e B G D A E',
    'chart.lefty': 'Gaucher',
    'chart.hide': 'Masquer',
    'chart.show': 'Afficher',
    'chart.position': 'Position {idx}/{total} ↻',
    'chart.factsTitle': 'Fiche technique',
    'chart.factArtist': 'Artiste',
    'chart.factAlbum': 'Album / Sortie',
    'chart.factTrack': 'Piste',
    'chart.factInstrument': 'Instrument',
    'chart.factKey': 'Tonalité',
    'chart.factTuning': 'Accordage',
    'chart.tuneLink': '· Accorder →',
    'chart.factCapo': 'Capo',
    'chart.noCapo': 'Sans capo',
    'chart.fret': 'Case {n}',
    'chart.factTempo': 'Tempo',
    'chart.factDuration': 'Durée',
    'chart.factLevel': 'Difficulté',
    'chart.factStatus': 'Statut',
    'chart.factContributor': 'Contributeur',
    'chart.factLicense': 'Licence de la fiche',
    'chart.reportIssue': 'Signaler une correction (Issue) ↗',
    'chart.editPr': 'Modifier / améliorer (PR) ↗',
    'chart.prevTrack': '← Piste précédente',
    'chart.nextTrack': 'Piste suivante →',
    'chart.autoscroll': 'Défilement',
    'chart.pause': 'Pause',
    'chart.resume': 'Reprendre',
    'chart.countdown': 'Dans {n}…',
    'chart.screenLock': 'Écran actif',
    'chart.keyBadge': 'Tonalité {key}',
    'chart.feat': '(avec {name})',
    'chart.easyMode': 'Mode facile',
    'search.noBarreFilter': 'Sans barré ({count})',

    // Song Insights, Practice Studio, 3-step Plan & Similar Songs
    'insights.eyebrow': 'Analyse des accords',
    'insights.essentialHeadline': 'L’essentiel : {count} accords couvrent {pct} % du morceau',
    'insights.mainLoopLabel': 'Boucle principale',
    'insights.mainLoopMeta': 'Répétée {times}× ({pct} % du morceau)',
    'insights.practiceLoopBtn': 'Travailler la boucle (0.75×)',
    'insights.transitionsLabel': 'Enchaînements les plus fréquents',
    'insights.noBarreBadge': '✓ Sans barré · Tous les accords sont ouverts',
    'insights.capoTip': 'Astuce sans barré : avec un capodastre en case {capo} vous jouez {chords}',
    'insights.applyCapo': 'Capo {capo}',
    'insights.diagramLegend':
      '{open} ouverts · {barre} barrés · Doigts : 1 index, 2 majeur, 3 annulaire, 4 auriculaire',
    'practice.eyebrow': 'Studio interactif',
    'practice.title': 'Lecteur et pratique en direct',
    'practice.modeYoutube': '▶ Vidéo YouTube',
    'practice.modeMetronome': 'Métronome hors ligne',
    'practice.loadYoutube': 'Charger la vidéo YouTube synchronisée',
    'practice.ytHint': 'Accords synchronisés à la vidéo · Boucle A–B et vitesse variable',
    'practice.openYoutube': 'Voir sur YouTube ↗',
    'practice.next': 'Suivant',
    'practice.play': 'Lecture',
    'practice.sound': 'Son',
    'practice.muted': 'Muet',
    'practice.speed': 'Vitesse',
    'practice.loop': 'Boucle A–B',
    'practice.markA': 'Point A',
    'practice.markB': 'Point B',
    'practice.loopMain': 'Boucle',
    'practice.clearLoop': 'Effacer',
    'practice.measure': 'Mesure {n}',
    'practice.laneTitle': 'Accords · Mesures',
    'practice.laneHint': 'Touchez ou glissez pour sauter',
    'practice.now': 'ICI',
    'practice.beats': '{n} temps',
    'practice.syncLabel': 'Synchro',
    'practice.restart': 'Redémarrer',
    'plan.eyebrow': 'Guide de travail',
    'plan.title': 'Votre plan pour travailler ce morceau',
    'plan.step1Title': 'Maîtrisez les accords essentiels',
    'plan.step1Body':
      '{chords} couvrent {pct} % du titre. Jouez chaque corde séparément pour vérifier qu’elle sonne clairement avec les doigts indiqués.',
    'plan.step2Title': 'Enchaînez la boucle principale à 0.75×',
    'plan.step2Body':
      'Utilisez la boucle A–B sur {loop} à 0.75× dans le lecteur. Passez à 1× dès que vos changements restent réguliers sur le temps.',
    'plan.step3Title': 'Jouez le morceau entier au tempo',
    'plan.step3BodyWithSec':
      'Ajoutez les accords secondaires ({secondary}) ou activez « Mode facile » dans la barre supérieure pour une version simplifiée.',
    'plan.step3BodyClean':
      'Jouez le morceau complet du début à la fin avec {chords} à 100 % de vitesse en soignant les nuances entre couplet et refrain.',
    'similar.eyebrow': 'Continuez à pratiquer',
    'similar.title': 'Chansons aux accords similaires',
    'similar.subtitle':
      'Elles partagent des accords essentiels avec ce titre : ce que vous travaillez ici sert directement.',
    'similar.browseNoBarre': 'Chansons sans barré →',

    // Chart markdown boilerplate headings
    'md.progHeading': 'Progression harmonique (Guitare)',
    'md.voicingsHeading': 'Accords et positions suggérés (E A D G B e)',
    'md.rhythmHeading': 'Rythmique et guide de battement',
    'md.improveHeading': 'Comment améliorer cette partition',
    'md.editorialNote':
      'Note éditoriale : Open Chords publie des structures harmoniques, accords, diagrammes et guides de jeu sans reproduire de paroles protégées par le droit d’auteur.',
    'md.improveBody':
      'Vous avez une position plus fidèle, le riff d’intro ou le solo complet ? Utilisez les boutons latéraux pour signaler une correction (Issue) ou modifier cette fiche par Pull Request, ou ajoutez une version basse, ukulélé ou piano dans le même dossier.',

    // Tuner page
    'page.tuner.title': 'Accordeur de guitare chromatique et par corde — Open Chords',
    'tuner.eyebrow': 'Outil en direct · 100 % hors ligne · Sans pub',
    'tuner.h1': 'Accordeur de guitare',
    'tuner.intro':
      'Accordez en temps réel avec le microphone de votre appareil ou touchez chaque corde pour écouter sa note de référence. Tout est traité localement dans votre navigateur, même hors ligne.',
    'tuner.labelTuning': 'Accordage',
    'tuner.labelMode': 'Mode',
    'tuner.modeAuto': 'Auto',
    'tuner.modeManual': 'Fixer corde',
    'tuner.modeChromatic': 'Chromatique',
    'tuner.labelCalibration': 'Calibration',
    'tuner.micStart': 'Activer le micro',
    'tuner.micStop': 'Arrêter le micro',
    'tuner.privacy':
      'L’audio est analysé localement en temps réel sur votre appareil et n’est jamais enregistré ni envoyé à un serveur.',
    'tuner.stringsTitle': 'Cordes et notes de référence',
    'tuner.stringsHint': 'Touchez une corde pour entendre sa note guide (6e grave → 1re aiguë)',
    'tuner.resetMarks': 'Réinitialiser ✓',
    'tuner.statusIdle': 'Activez le micro ou touchez une corde pour écouter la note guide',
    'tuner.statusListening': 'Jouez une corde à vide…',
    'tuner.statusListeningHold': 'À l’écoute… jouez une corde à vide',
    'tuner.statusInTune': 'Accordée ! ✓',
    'tuner.statusCloseFlat': 'Presque · montez légèrement ↑',
    'tuner.statusFlat': 'Trop grave · tendez la corde ↑',
    'tuner.statusCloseSharp': 'Presque · baissez légèrement ↓',
    'tuner.statusSharp': 'Trop aiguë · détendez légèrement ↓',
    'tuner.statusPlayingRef': 'Lecture de la note guide ({note}) ♪',
    'tuner.badgeTuned': '✓ Accordée',
    'tuner.badgeTarget': 'Cible',
    'tuner.badgeTone': '♪ Note',
    'tuner.refTag': 'Note guide',
    'tuner.stringNum': 'Corde {n}',
    'tuner.targetFreq': 'Cible {hz} Hz',
    'tuner.errUnsupported':
      'Votre navigateur n’autorise pas l’accès au micro ici. Ouvrez Open Chords en HTTPS ou utilisez les notes guides de chaque corde.',
    'tuner.errNoWebAudio': 'Web Audio API n’est pas disponible sur ce navigateur.',
    'tuner.errDenied':
      'Accès au microphone refusé. Autorisez le micro dans les réglages du navigateur (ou utilisez les notes guides).',
    'tuner.errNotFound':
      'Aucun microphone détecté. Vous pouvez tout de même utiliser les notes guides en touchant chaque corde.',
    'tuner.errGeneric':
      'Impossible de démarrer le micro. Réessayez ou utilisez la note de référence de chaque corde.',
    'tuner.tip1Title': 'Conseil de précision',
    'tuner.tip1Body':
      'Si la note est trop aiguë, détendez légèrement sous la cible puis remontez en serrant la mécanique : la corde tiendra mieux l’accord.',
    'tuner.tip2Title': 'Signal clair',
    'tuner.tip2Body':
      'Approchez le micro de la rosace ou des micros de la guitare et jouez une seule corde à vide à la fois en étouffant les autres.',
    'tuner.tip3Title': 'Bien accordé ?',
    'tuner.tip3Body':
      'Explorez la recherche de chansons ou les artistes du catalogue avec diagrammes visuels et défilement mains libres.',

    // Instruments page
    'page.instruments.title': 'Instruments pris en charge — Open Chords',
    'instruments.eyebrow': 'Architecture multi-instruments',
    'instruments.h1': 'Instruments pris en charge',
    'instruments.intro':
      'Chaque chanson peut contenir plusieurs versions en parallèle — une par instrument — dans le même dossier. Le catalogue démarre avec la Guitare, et chacun peut ajouter d’autres instruments via Pull Request.',
    'instruments.chartsCount': '{count} partitions',
    'instruments.openPrs': 'Ouvert aux PR',
    'instruments.defaultTuning': 'Accordage standard',
    'instruments.notation': 'Notation',
    'instruments.explore': 'Explorer les partitions de {name} →',
    'instruments.addFirst': 'Ajouter la 1re version {name} (PR) ↗',

    // Collaborate page
    'page.collab.title': 'Contribuer — Open Chords',
    'collab.eyebrow': 'Communauté ouverte sur GitHub',
    'collab.h1': 'Comment contribuer à Open Chords',
    'collab.intro':
      'Open Chords est hébergé à 100 % sur GitHub et déployé automatiquement sur GitHub Pages à chaque modification acceptée sur main. Ajoutez des chansons, corrigez des accords ou proposez de nouveaux instruments.',
    'collab.readContributing': 'Lire CONTRIBUTING.md ↗',
    'collab.requestSong': 'Demander une chanson (Issue) ↗',
    'collab.reportFix': 'Signaler une correction (Issue) ↗',
    'collab.s1Title': '1. Ajouter une chanson ou un instrument (Pull Request)',
    'collab.s1P1':
      'Chaque partition est un fichier Markdown organisé par artiste, album, chanson et instrument :',
    'collab.s1P2':
      'En ajoutant un fichier portant un autre nom d’instrument dans le même dossier, le site génère automatiquement un sélecteur de versions sur la page de la chanson.',
    'collab.s2Title': '2. Signaler des erreurs ou proposer des améliorations (Issues)',
    'collab.s2P1':
      'Dans la barre latérale de chaque chanson, le bouton Signaler une correction (Issue) pré-remplit GitHub avec le titre, l’instrument et le chemin exact du fichier. Utilisez-le pour signaler :',
    'collab.s2Li1': 'Accords incorrects, tonalité réelle ou position du capo.',
    'collab.s2Li2': 'Sections manquantes (intro, pont, solo, outro) ou tablatures de riffs.',
    'collab.s2Li3': 'Erreurs d’accordage, de tempo (BPM) ou de métadonnées d’album.',
    'collab.s3Title': '3. Politique sans paroles protégées',
    'collab.s3P1':
      'Pour garder le projet légal, gratuit et durable en open source, les fiches Open Chords se concentrent sur les progressions harmoniques par section, diagrammes d’accords, motifs rythmiques et tablatures de référence originales, sans reproduire de paroles complètes sous copyright.',
    'collab.s4Title': '4. Validation automatique avant déploiement',
    'collab.s4P1':
      'Chaque Pull Request exécute GitHub Actions (bun run check et bun run build) afin de vérifier le schéma, les liens et la compilation statique avant publication sur GitHub Pages.',
    'collab.quickLinks': 'Accès rapides',
    'collab.repo': 'Dépôt',
    'collab.fixTemplate': 'Modèle de correction',
    'collab.openFixIssue': 'Ouvrir une Issue de correction ↗',
    'collab.requestLabel': 'Demander une chanson',
    'collab.openRequestIssue': 'Ouvrir une Issue de demande ↗',
    'collab.supportedInst': 'Instruments pris en charge',
    'collab.seeFullList': 'Voir la liste complète →',

    // Offline page
    'page.offline.title': 'Hors ligne — Open Chords',
    'offline.eyebrow': 'Mode hors ligne (PWA)',
    'offline.h1': 'Vous êtes actuellement hors ligne',
    'offline.intro':
      'Impossible de charger cette page sans connexion Internet. Toutes les partitions déjà consultées sont mises en cache automatiquement pour continuer à jouer hors ligne.',
    'offline.goSaved': 'Voir le catalogue enregistré',
    'offline.retry': 'Réessayer',
  },
};

const TERM_MAPS: Record<Locale, Record<string, string>> = {
  es: {},
  en: {
    // Statuses
    Verificado: 'Verified',
    Comunidad: 'Community',
    'Borrador abierto': 'Open draft',
    // Levels
    Principiante: 'Beginner',
    Intermedio: 'Intermediate',
    Avanzado: 'Advanced',
    // Formats
    Acordes: 'Chords',
    Tablatura: 'Tablature',
    'Acordes y tablatura': 'Chords & tabs',
    // Album types
    'Álbum de estudio': 'Studio album',
    'Edición Deluxe': 'Deluxe Edition',
    Recopilatorio: 'Compilation',
    Sencillo: 'Single',
    // Instruments
    Guitarra: 'Guitar',
    Bajo: 'Bass',
    Ukulele: 'Ukulele',
    'Piano / Teclado': 'Piano / Keyboard',
    Piano: 'Piano',
    Mandolina: 'Mandolin',
    Banjo: 'Banjo',
    Charango: 'Charango',
    'Cuatro / Requinto': 'Cuatro / Requinto',
    Acordeón: 'Accordion',
    'Otro instrumento': 'Other instrument',
    Otro: 'Other',
    // Voicing labels
    Abierto: 'Open',
    Cejilla: 'Barre',
    Fácil: 'Easy',
    Inversión: 'Inversion',
    Alternativo: 'Alternate',
    '4 dedos': '4 fingers',
    'Con bajo C': 'C bass',
    'Traste 6': 'Fret 6',
    'Traste 7': 'Fret 7',
    // Tuner presets
    'Estándar (E A D G B E)': 'Standard (E A D G B E)',
    'Medio tono abajo / Eb (Eb Ab Db Gb Bb Eb)': 'Half-step down / Eb (Eb Ab Db Gb Bb Eb)',
    'Un tono abajo / D Standard (D G C F A D)': 'Whole-step down / D Standard (D G C F A D)',
    'Open G (D G D G B D)': 'Open G (D G D G B D)',
    'Ukulele Estándar (G C E A)': 'Ukulele Standard (G C E A)',
  },
  fr: {
    // Statuses
    Verificado: 'Vérifié',
    Comunidad: 'Communauté',
    'Borrador abierto': 'Brouillon ouvert',
    // Levels
    Principiante: 'Débutant',
    Intermedio: 'Intermédiaire',
    Avanzado: 'Avancé',
    // Formats
    Acordes: 'Accords',
    Tablatura: 'Tablature',
    'Acordes y tablatura': 'Accords et tablatures',
    // Album types
    'Álbum de estudio': 'Album studio',
    'Edición Deluxe': 'Édition Deluxe',
    Recopilatorio: 'Compilation',
    Sencillo: 'Single',
    // Instruments
    Guitarra: 'Guitare',
    Bajo: 'Basse',
    Ukulele: 'Ukulélé',
    'Piano / Teclado': 'Piano / Clavier',
    Piano: 'Piano',
    Mandolina: 'Mandoline',
    Banjo: 'Banjo',
    Charango: 'Charango',
    'Cuatro / Requinto': 'Cuatro / Requinto',
    Acordeón: 'Accordéon',
    'Otro instrumento': 'Autre instrument',
    Otro: 'Autre',
    // Voicing labels
    Abierto: 'Ouvert',
    Cejilla: 'Barré',
    Fácil: 'Facile',
    Inversión: 'Renversement',
    Alternativo: 'Alternatif',
    '4 dedos': '4 doigts',
    'Con bajo C': 'Basse C',
    'Traste 6': 'Case 6',
    'Traste 7': 'Case 7',
    // Tuner presets
    'Estándar (E A D G B E)': 'Standard (E A D G B E)',
    'Medio tono abajo / Eb (Eb Ab Db Gb Bb Eb)': 'Demi-ton plus bas / Eb (Eb Ab Db Gb Bb Eb)',
    'Un tono abajo / D Standard (D G C F A D)': 'Un ton plus bas / D Standard (D G C F A D)',
    'Open G (D G D G B D)': 'Open G (D G D G B D)',
    'Ukulele Estándar (G C E A)': 'Ukulélé Standard (G C E A)',
  },
};

export const TUNER_PRESET_I18N: Record<
  string,
  Record<Locale, { name: string; instrument: string; description: string }>
> = {
  estandar: {
    es: {
      name: 'Estándar (E A D G B E)',
      instrument: 'Guitarra (6 cuerdas)',
      description: 'Afinación universal usada en la mayoría de canciones del catálogo.',
    },
    en: {
      name: 'Standard (E A D G B E)',
      instrument: 'Guitar (6 strings)',
      description: 'Universal tuning used across most songs in the catalog.',
    },
    fr: {
      name: 'Standard (E A D G B E)',
      instrument: 'Guitare (6 cordes)',
      description: 'Accordage universel utilisé pour la majorité des morceaux du catalogue.',
    },
  },
  'drop-d': {
    es: {
      name: 'Drop D (D A D G B E)',
      instrument: 'Guitarra (6 cuerdas)',
      description: '6ª cuerda bajada un tono a Re; muy usada en rock alternativo y acústico.',
    },
    en: {
      name: 'Drop D (D A D G B E)',
      instrument: 'Guitar (6 strings)',
      description: '6th string dropped a whole step to D; popular in alternative & acoustic rock.',
    },
    fr: {
      name: 'Drop D (D A D G B E)',
      instrument: 'Guitare (6 cordes)',
      description: '6e corde descendue d’un ton en Ré ; très utilisée en rock alternatif et acoustique.',
    },
  },
  'eb-estandar': {
    es: {
      name: 'Medio tono abajo / Eb (Eb Ab Db Gb Bb Eb)',
      instrument: 'Guitarra (6 cuerdas)',
      description: 'Todas las cuerdas medio tono abajo; común en rock clásico, grunge y voz cómoda.',
    },
    en: {
      name: 'Half-step down / Eb (Eb Ab Db Gb Bb Eb)',
      instrument: 'Guitar (6 strings)',
      description: 'All strings tuned down a half-step; classic rock, grunge, and relaxed vocals.',
    },
    fr: {
      name: 'Demi-ton plus bas / Eb (Eb Ab Db Gb Bb Eb)',
      instrument: 'Guitare (6 cordes)',
      description: 'Toutes les cordes baissées d’un demi-ton ; rock classique, grunge et chant plus grave.',
    },
  },
  'd-estandar': {
    es: {
      name: 'Un tono abajo / D Standard (D G C F A D)',
      instrument: 'Guitarra (6 cuerdas)',
      description: 'Todas las cuerdas un tono completo más graves para timbre más cálido y profundo.',
    },
    en: {
      name: 'Whole-step down / D Standard (D G C F A D)',
      instrument: 'Guitar (6 strings)',
      description: 'All strings tuned a full step lower for a warmer, heavier tone.',
    },
    fr: {
      name: 'Un ton plus bas / D Standard (D G C F A D)',
      instrument: 'Guitare (6 cordes)',
      description: 'Toutes les cordes un ton plus graves pour un timbre plus chaud et profond.',
    },
  },
  dadgad: {
    es: {
      name: 'DADGAD (D A D G A D)',
      instrument: 'Guitarra (6 cuerdas)',
      description: 'Afinación modal abierta ideal para fingerstyle, folk celta y acústico.',
    },
    en: {
      name: 'DADGAD (D A D G A D)',
      instrument: 'Guitar (6 strings)',
      description: 'Open modal tuning ideal for fingerstyle, Celtic folk, and acoustic arrangements.',
    },
    fr: {
      name: 'DADGAD (D A D G A D)',
      instrument: 'Guitare (6 cordes)',
      description: 'Accordage modal ouvert idéal pour le fingerstyle, le folk celtique et l’acoustique.',
    },
  },
  'open-g': {
    es: {
      name: 'Open G (D G D G B D)',
      instrument: 'Guitarra (6 cuerdas)',
      description: 'Afinación abierta en Sol mayor, clásica para slide, blues y rock acústico.',
    },
    en: {
      name: 'Open G (D G D G B D)',
      instrument: 'Guitar (6 strings)',
      description: 'Open G major tuning, classic for slide guitar, blues, and acoustic rock.',
    },
    fr: {
      name: 'Open G (D G D G B D)',
      instrument: 'Guitare (6 cordes)',
      description: 'Accordage ouvert en Sol majeur, classique pour le slide, le blues et le rock.',
    },
  },
  ukulele: {
    es: {
      name: 'Ukulele Estándar (G C E A)',
      instrument: 'Ukulele (4 cuerdas)',
      description: 'Afinación estándar reentrante para ukulele soprano, concierto y tenor.',
    },
    en: {
      name: 'Standard Ukulele (G C E A)',
      instrument: 'Ukulele (4 strings)',
      description: 'Standard re-entrant tuning for soprano, concert, and tenor ukuleles.',
    },
    fr: {
      name: 'Ukulélé Standard (G C E A)',
      instrument: 'Ukulélé (4 cordes)',
      description: 'Accordage standard ré-entrant pour ukulélés soprano, concert et ténor.',
    },
  },
};

export function isLocale(value: unknown): value is Locale {
  return value === 'es' || value === 'en' || value === 'fr';
}

export function detectSystemLocale(): Locale {
  if (typeof navigator === 'undefined') return 'es';
  const candidates = Array.isArray(navigator.languages) && navigator.languages.length > 0
    ? navigator.languages
    : [navigator.language || 'es'];
  for (const raw of candidates) {
    const code = String(raw).toLowerCase().slice(0, 2);
    if (isLocale(code)) return code;
  }
  return 'en';
}

export function getStoredLocale(): Locale | null {
  try {
    const val = localStorage.getItem(STORAGE_KEY);
    return isLocale(val) ? val : null;
  } catch {
    return null;
  }
}

export function getActiveLocale(): Locale {
  if (typeof document !== 'undefined') {
    const htmlLang = document.documentElement.lang?.toLowerCase().slice(0, 2);
    if (isLocale(htmlLang) && (getStoredLocale() === htmlLang || document.documentElement.dataset.i18nReady === '1')) {
      return htmlLang;
    }
  }
  return getStoredLocale() ?? detectSystemLocale();
}

export function t(
  key: string,
  params?: Record<string, string | number>,
  locale: Locale = getActiveLocale(),
): string {
  const table = DICT[locale] ?? DICT.es;
  let text = table[key] ?? DICT.es[key] ?? key;
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      text = text.replaceAll(`{${k}}`, String(v));
    }
  }
  return text;
}

export function translateTerm(term: string, locale: Locale = getActiveLocale()): string {
  if (locale === 'es') return term;
  const direct = TERM_MAPS[locale]?.[term];
  if (direct) return direct;
  // Handle "Cejilla N" -> "Barre N" / "Barré N"
  const barreMatch = term.match(/^Cejilla\s+(\d+)$/);
  if (barreMatch) {
    return locale === 'fr' ? `Barré ${barreMatch[1]}` : `Barre ${barreMatch[1]}`;
  }
  return term;
}

export function setLocale(choice: Locale | 'auto'): Locale {
  try {
    if (choice === 'auto') {
      localStorage.removeItem(STORAGE_KEY);
    } else {
      localStorage.setItem(STORAGE_KEY, choice);
    }
  } catch {
    // Ignore storage errors
  }

  const effective: Locale = choice === 'auto' ? detectSystemLocale() : choice;
  if (typeof document !== 'undefined') {
    document.documentElement.lang = effective;
    document.documentElement.dataset.i18nReady = '1';
    applyTranslations(document, effective);
    window.dispatchEvent(new CustomEvent('open-chords:lang-change', { detail: { lang: effective } }));
  }
  return effective;
}

function translateProseBoilerplate(root: Document | HTMLElement, locale: Locale) {
  const prose = root.querySelector<HTMLElement>('.prose[data-instrument]');
  if (!prose) return;

  for (const h2 of prose.querySelectorAll<HTMLElement>('h2')) {
    const orig = (h2.dataset.i18nOrig ??= h2.textContent?.trim() ?? '');
    if (orig.startsWith('Progresión armónica')) {
      h2.textContent = t('md.progHeading', undefined, locale);
    } else if (orig.startsWith('Acordes y posiciones sugeridas')) {
      h2.textContent = t('md.voicingsHeading', undefined, locale);
    } else if (orig.startsWith('Rasgueo y guía rítmica')) {
      h2.textContent = t('md.rhythmHeading', undefined, locale);
    } else if (orig.startsWith('Cómo mejorar esta ficha')) {
      h2.textContent = t('md.improveHeading', undefined, locale);
    }
  }

  for (const bq of prose.querySelectorAll<HTMLElement>('blockquote p')) {
    const orig = (bq.dataset.i18nOrig ??= bq.textContent?.trim() ?? '');
    if (orig.includes('Nota editorial:')) {
      bq.textContent = t('md.editorialNote', undefined, locale);
    }
  }

  const paragraphs = prose.querySelectorAll<HTMLElement>('p');
  for (const p of paragraphs) {
    const orig = (p.dataset.i18nOrig ??= p.textContent?.trim() ?? '');
    if (orig.startsWith('¿Tienes un voicing más fiel')) {
      p.textContent = t('md.improveBody', undefined, locale);
    }
  }
}

export function applyTranslations(
  root: Document | HTMLElement = document,
  locale: Locale = getActiveLocale(),
) {
  // 1. Standard text nodes via data-i18n (+ optional JSON params in data-i18n-args)
  for (const el of root.querySelectorAll<HTMLElement>('[data-i18n]')) {
    const key = el.dataset.i18n;
    if (!key) continue;
    let params: Record<string, string | number> | undefined;
    if (el.dataset.i18nArgs) {
      try {
        params = JSON.parse(el.dataset.i18nArgs);
        if (params && typeof params.list === 'string') {
          params.list = params.list
            .split(', ')
            .map((item) => translateTerm(item, locale))
            .join(', ');
        }
        if (params && typeof params.name === 'string' && el.dataset.i18nTranslateName === '1') {
          params.name = translateTerm(params.name, locale);
        }
      } catch {
        params = undefined;
      }
    }
    el.textContent = t(key, params, locale);
  }

  // 2. Attributes via data-i18n-attr="placeholder:key;aria-label:key;title:key"
  for (const el of root.querySelectorAll<HTMLElement>('[data-i18n-attr]')) {
    const spec = el.dataset.i18nAttr;
    if (!spec) continue;
    for (const pair of spec.split(';')) {
      const [attr, key] = pair.split(':').map((s) => s.trim());
      if (attr && key) {
        el.setAttribute(attr, t(key, undefined, locale));
      }
    }
  }

  // 3. Domain term badges/options via data-i18n-term (preserves original Spanish string as lookup key)
  for (const el of root.querySelectorAll<HTMLElement>('[data-i18n-term]')) {
    const orig = el.dataset.i18nTerm;
    if (!orig) continue;
    const suffix = el.dataset.i18nSuffix ?? '';
    el.textContent = `${translateTerm(orig, locale)}${suffix}`;
  }

  // 4. Document title if configured on <main data-i18n-title="...">
  if (root === document) {
    const titleHolder = document.querySelector<HTMLElement>('[data-i18n-title]');
    const titleKey = titleHolder?.dataset.i18nTitle;
    if (titleKey) {
      document.title = t(titleKey, undefined, locale);
    }
  }

  // 5. Translate Markdown boilerplate headings on song pages
  translateProseBoilerplate(root, locale);

  // 6. Sync language switcher UI indicators
  const stored = getStoredLocale();
  const codeBadge = document.querySelector<HTMLElement>('#lang-current-code');
  if (codeBadge) {
    codeBadge.textContent = LOCALE_LABELS[locale].code;
  }
  for (const btn of document.querySelectorAll<HTMLButtonElement>('[data-set-lang]')) {
    const val = btn.dataset.setLang;
    const isActive = val === 'auto' ? stored === null : stored === val;
    btn.classList.toggle('is-active', isActive);
    btn.setAttribute('aria-pressed', String(isActive));
  }
}

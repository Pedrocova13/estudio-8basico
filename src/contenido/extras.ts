import type { DesarrolloRaw, MapaRaw } from '../tipos.ts';

/** Preguntas de desarrollo y mapas conceptuales por unidad (id de unidad → contenido). La Formación Cristiana los trae en su propio archivo. */
export const EXTRAS: Record<string, { d: DesarrolloRaw[]; mapa: MapaRaw }> = {
  'mat-1': {
    d: [
      ['Explica cómo se resuelve −8 + 3 − (−5) y por qué restar un negativo equivale a sumar.', ['Restar un entero es sumar su opuesto: −(−5) = +5', 'Queda −8 + 3 + 5', '−8 + 3 = −5 y −5 + 5 = 0', 'Resultado: 0']],
      ['Simplifica (2³ · 2⁴) : 2⁵ y justifica cada propiedad usada.', ['Misma base al multiplicar: se suman los exponentes (2³·2⁴ = 2⁷)', 'Misma base al dividir: se restan los exponentes (2⁷ : 2⁵ = 2²)', 'Resultado: 2² = 4']],
    ],
    mapa: { centro: 'Enteros y potencias', ramas: [['Enteros', 'Valor absoluto', 'Opuesto', 'Regla de los signos'], ['Operaciones', 'Suma y resta', 'Multiplicación y división', 'Orden de las operaciones'], ['Potencias', 'Misma base: sumar o restar exponentes', 'Potencia de potencia: multiplicar', 'a⁰ = 1'], ['Errores comunes', '(−2)² ≠ −2²', 'Sumar bases']] },
  },
  'mat-2': {
    d: [
      ['Explica por qué √50 = 5√2 y cuándo conviene simplificar una raíz.', ['50 = 25 · 2 y 25 es cuadrado perfecto', '√(25·2) = √25 · √2 = 5√2', 'Simplificar permite comparar y operar raíces semejantes']],
      ['Ordena de menor a mayor 3/4, 0,7 y 5/8 y explica tu método.', ['Pasar todos a decimal: 0,75; 0,7; 0,625', 'Comparar cifra por cifra', 'Orden: 5/8 < 0,7 < 3/4']],
    ],
    mapa: { centro: 'Raíces y racionales', ramas: [['Raíces', 'Cuadrado perfecto', 'Raíz de un producto', 'Simplificación'], ['Racionales', 'Fracción a/b con b ≠ 0', 'Decimal finito o periódico', 'Recta numérica'], ['Operaciones', 'Común denominador', 'Multiplicar numeradores y denominadores', 'Dividir: multiplicar por el inverso'], ['Comparar', 'Pasar a decimal', 'Amplificar fracciones']] },
  },
  'mat-3': {
    d: [
      ['Resuelve 3(x − 2) = x + 8 paso a paso y comprueba la solución.', ['Distribuir: 3x − 6 = x + 8', 'Agrupar: 2x = 14', 'x = 7', 'Comprobar: 3·5 = 15 y 7 + 8 = 15']],
      ['Plantea y resuelve: «el doble de un número aumentado en 5 es 21».', ['Incógnita: x', 'Ecuación: 2x + 5 = 21', '2x = 16', 'x = 8']],
    ],
    mapa: { centro: 'Álgebra y ecuaciones', ramas: [['Lenguaje algebraico', 'Variable e incógnita', 'Términos semejantes', 'Traducir enunciados'], ['Ecuaciones', 'Operación inversa', 'Lo que haces a un lado lo haces al otro', 'Comprobar'], ['Paréntesis', 'Propiedad distributiva', 'Cambio de signo con −'], ['Problemas', 'Definir la incógnita', 'Plantear', 'Resolver y responder']] },
  },
  'mat-4': {
    d: [
      ['Un triángulo rectángulo tiene catetos 6 y 8. Calcula la hipotenusa y explica el teorema que usas.', ['Pitágoras: c² = a² + b²', 'c² = 36 + 64 = 100', 'c = 10', 'Solo vale en triángulos rectángulos; la hipotenusa es el lado más largo']],
      ['Calcula el volumen de un cilindro de radio 3 cm y altura 10 cm (usa π ≈ 3,14).', ['V = π · r² · h', 'V = 3,14 · 9 · 10', 'V = 282,6', 'Unidad: cm³']],
    ],
    mapa: { centro: 'Geometría', ramas: [['Pitágoras', 'Triángulo rectángulo', 'a² + b² = c²', 'Ternas: 3-4-5'], ['Áreas', 'Triángulo: b·h/2', 'Círculo: π·r²', 'Trapecio'], ['Volúmenes', 'Prisma: área base · altura', 'Cilindro: π·r²·h', 'Unidades al cubo'], ['Errores comunes', 'Confundir radio y diámetro', 'Unidades distintas']] },
  },
  'mat-5': {
    d: [
      ['Un producto de $20.000 tiene 15 % de descuento. Calcula el precio final y explica dos formas de hacerlo.', ['Descuento: 15 % de 20.000 = 3.000', 'Precio final: 17.000', 'Otra forma: pagar el 85 %: 0,85 · 20.000 = 17.000']],
      ['Distingue proporcionalidad directa e inversa con un ejemplo de cada una.', ['Directa: si una aumenta, la otra aumenta en la misma razón (kilos y precio)', 'Inversa: si una aumenta, la otra disminuye (obreros y días de trabajo)', 'Directa: cociente constante; inversa: producto constante']],
    ],
    mapa: { centro: 'Porcentajes y proporciones', ramas: [['Porcentaje', 'Parte de 100', 'Fracción y decimal equivalentes', 'Descuentos y aumentos'], ['Directa', 'y/x constante', 'Regla de tres simple', 'Gráfico: recta por el origen'], ['Inversa', 'x·y constante', 'Regla de tres inversa', 'Gráfico: curva'], ['Interés', 'Simple: sobre el capital', 'Compuesto: sobre el total']] },
  },
  'mat-6': {
    d: [
      ['Dada f(x) = 2x + 3, calcula f(4) y f(−1) e interpreta el 2 y el 3.', ['f(4) = 11 y f(−1) = 1', 'El 2 es la pendiente: cuánto sube y por cada x', 'El 3 es el coeficiente de posición: dónde corta al eje y']],
      ['¿Qué diferencia hay entre una función lineal y una afín? Da un ejemplo de cada una.', ['Lineal: f(x) = mx, pasa por el origen (ej. f(x) = 3x)', 'Afín: f(x) = mx + n con n ≠ 0 (ej. f(x) = 3x + 2)', 'La afín está desplazada en el eje y']],
    ],
    mapa: { centro: 'Funciones lineal y afín', ramas: [['Lineal', 'f(x) = mx', 'Pasa por el origen', 'Proporcionalidad directa'], ['Afín', 'f(x) = mx + n', 'n: corte con el eje y', 'm: pendiente'], ['Gráfico', 'Tabla de valores', 'Recta', 'Dos puntos bastan'], ['Aplicaciones', 'Taxi: tarifa fija + por km', 'Planes de celular']] },
  },
  'mat-7': {
    d: [
      ['Nombra las tres transformaciones isométricas y qué conservan.', ['Traslación, rotación y reflexión', 'Conservan la forma y el tamaño (longitudes y ángulos)', 'Cambian solo posición u orientación']],
      ['Refleja el punto (3, 2) respecto del eje y y explica el resultado.', ['La reflexión respecto del eje y cambia el signo de x', 'Resultado: (−3, 2)', 'La distancia al eje se mantiene']],
    ],
    mapa: { centro: 'Isometrías', ramas: [['Traslación', 'Vector de desplazamiento', 'Misma dirección y sentido'], ['Rotación', 'Centro y ángulo', 'Sentido horario o antihorario'], ['Reflexión', 'Eje de simetría', 'Imagen especular'], ['Propiedad común', 'Conservan longitudes', 'Conservan ángulos']] },
  },
  'mat-8': {
    d: [
      ['Calcula media, mediana y moda de 4, 6, 6, 8, 11 y explica qué indica cada una.', ['Media: 35/5 = 7', 'Mediana: valor central = 6', 'Moda: el más frecuente = 6', 'La media se afecta por valores extremos; la mediana no']],
      ['Se lanza un dado. ¿Cuál es la probabilidad de obtener un número par? Explica con la regla de Laplace.', ['Casos favorables: 2, 4, 6 = 3', 'Casos posibles: 6', 'P = 3/6 = 1/2', 'Casos igualmente probables']],
    ],
    mapa: { centro: 'Estadística y probabilidad', ramas: [['Tendencia central', 'Media', 'Mediana', 'Moda'], ['Gráficos', 'Barras', 'Circular', 'Histograma'], ['Probabilidad', 'Laplace: favorables / posibles', 'Entre 0 y 1', 'Evento seguro e imposible'], ['Cuidado', 'Muestra representativa', 'Gráficos engañosos']] },
  },
  'len-1': {
    d: [
      ['Distingue narrador protagonista, testigo y omnisciente y explica cómo cambia lo que sabemos de la historia.', ['Protagonista: 1.ª persona, cuenta su propia historia', 'Testigo: observa y cuenta lo que ve', 'Omnisciente: 3.ª persona, conoce pensamientos de todos', 'El tipo de narrador limita o amplía la información']],
      ['Explica la diferencia entre personaje principal, secundario y ambiente psicológico.', ['Principal: sostiene la acción', 'Secundario: acompaña o contrasta', 'Ambiente físico: lugar y época', 'Ambiente psicológico: clima emocional']],
    ],
    mapa: { centro: 'Narrativa', ramas: [['Narrador', 'Protagonista', 'Testigo', 'Omnisciente'], ['Personajes', 'Principales y secundarios', 'Caracterización directa e indirecta'], ['Ambiente', 'Físico', 'Social', 'Psicológico'], ['Estructura', 'Inicio', 'Desarrollo (conflicto)', 'Desenlace']] },
  },
  'len-2': {
    d: [
      ['Define hablante lírico y explica por qué no es lo mismo que el autor.', ['El hablante lírico es la voz creada en el poema', 'El autor es la persona real', 'El hablante puede expresar emociones que el autor no vivió']],
      ['Explica con un ejemplo la diferencia entre metáfora y comparación.', ['Comparación: usa nexo (tus ojos son como estrellas)', 'Metáfora: identifica sin nexo (tus ojos son estrellas)', 'Ambas crean imágenes sensoriales']],
    ],
    mapa: { centro: 'Género lírico', ramas: [['Hablante y objeto lírico', 'Actitud lírica', 'Motivo lírico'], ['Figuras', 'Metáfora', 'Comparación', 'Personificación', 'Hipérbole'], ['Verso', 'Rima consonante y asonante', 'Estrofa'], ['Temple de ánimo', 'Nostalgia', 'Esperanza', 'Angustia']] },
  },
  'len-3': {
    d: [
      ['Identifica las partes de un texto argumentativo y explica la función de cada una.', ['Tesis: postura del autor', 'Argumentos: razones que la apoyan', 'Conclusión: cierre que refuerza la tesis', 'Los argumentos deben ser pertinentes y estar respaldados']],
      ['Describe una falacia que hayas visto en un texto o debate y por qué debilita el argumento.', ['Falacia: razonamiento que parece válido pero no lo es', 'Ejemplo: ataque a la persona en vez de a la idea', 'No prueba la tesis, desvía la discusión']],
    ],
    mapa: { centro: 'Argumentación', ramas: [['Tesis', 'Postura clara', 'Al inicio o al final'], ['Argumentos', 'De autoridad', 'De ejemplo', 'Lógicos'], ['Comprensión', 'Idea principal', 'Inferencias', 'Vocabulario en contexto'], ['Cuidado con', 'Falacias', 'Datos sin fuente']] },
  },
  'len-4': {
    d: [
      ['Explica la diferencia entre acotación y diálogo en un texto dramático.', ['Diálogo: lo que dicen los personajes', 'Acotación: indicaciones del autor para actores y puesta en escena', 'Las acotaciones no se dicen en voz alta']],
      ['Describe las partes de la estructura dramática.', ['Presentación o exposición', 'Conflicto o nudo', 'Clímax', 'Desenlace']],
    ],
    mapa: { centro: 'Género dramático', ramas: [['Texto', 'Diálogos', 'Acotaciones', 'Actos y escenas'], ['Estructura', 'Presentación', 'Conflicto', 'Desenlace'], ['Representación', 'Actores', 'Escenografía', 'Dirección'], ['Subgéneros', 'Tragedia', 'Comedia', 'Drama']] },
  },
  'len-5': {
    d: [
      ['Explica cuándo se tildan las palabras agudas, graves y esdrújulas.', ['Agudas: llevan tilde si terminan en n, s o vocal (canción)', 'Graves: llevan tilde si NO terminan en n, s o vocal (árbol)', 'Esdrújulas y sobresdrújulas: siempre (pájaro)']],
      ['Corrige y justifica: «Haber si vienes, a veces no se que hacer».', ['«A ver» (del verbo ver), no «haber»', '«Sé» del verbo saber lleva tilde (tilde diacrítica)', '«Qué» lleva tilde porque es interrogativo indirecto: «no sé qué hacer»']],
    ],
    mapa: { centro: 'Gramática y ortografía', ramas: [['Acentuación', 'Agudas', 'Graves', 'Esdrújulas', 'Tilde diacrítica'], ['Verbos', 'Tiempo', 'Modo', 'Persona'], ['Oración', 'Sujeto', 'Predicado', 'Complementos'], ['Ortografía', 'Mayúsculas', 'Signos de puntuación', 'Uso de b/v, c/s/z']] },
  },
  'len-6': {
    d: [
      ['Compara una noticia y una opinión (columna): propósito y lenguaje.', ['Noticia: informar con objetividad (quién, qué, cuándo, dónde)', 'Opinión: persuadir, con punto de vista', 'La noticia usa lenguaje denotativo; la opinión admite valoraciones']],
      ['¿Cómo se detecta una noticia falsa? Da tres criterios.', ['Revisar la fuente', 'Contrastar con otros medios', 'Fijarse en fecha, autor y evidencia', 'Desconfiar de titulares alarmistas']],
    ],
    mapa: { centro: 'Medios y textos no literarios', ramas: [['Medios', 'Prensa', 'Radio y TV', 'Redes digitales'], ['Géneros periodísticos', 'Noticia', 'Reportaje', 'Columna'], ['Intención', 'Informar', 'Persuadir', 'Entretener'], ['Lectura crítica', 'Fuente', 'Sesgo', 'Contraste']] },
  },
  'len-7': {
    d: [
      ['Planifica un discurso de 2 minutos sobre el cuidado del medioambiente: ¿qué partes tendría?', ['Introducción que capte la atención', 'Tesis o mensaje central', 'Argumentos con ejemplos', 'Cierre con llamado a la acción']],
      ['¿Qué elementos tiene una buena reseña?', ['Datos de la obra', 'Breve resumen sin contar el final', 'Valoración argumentada', 'Recomendación']],
    ],
    mapa: { centro: 'Producción de textos', ramas: [['Planificar', 'Propósito', 'Destinatario', 'Esquema'], ['Escribir', 'Borrador', 'Coherencia', 'Conectores'], ['Revisar', 'Ortografía', 'Claridad', 'Reescritura'], ['Formatos', 'Discurso', 'Reseña', 'Relato de terror']] },
  },
  'his-1': {
    d: [
      ['Explica qué es el Humanismo y cómo cambió la forma de ver al ser humano en el Renacimiento.', ['Antropocentrismo: el ser humano en el centro', 'Rescate de la cultura grecolatina', 'Valoración de la razón, el arte y el conocimiento', 'Se mantiene la fe, pero cambia el enfoque']],
      ['Describe el papel del mecenazgo y de la imprenta en el Renacimiento.', ['Mecenas: familias ricas que financian artistas (Medici)', 'Imprenta de Gutenberg (c. 1450) difunde ideas y libros', 'Más personas acceden al conocimiento']],
    ],
    mapa: { centro: 'Renacimiento', ramas: [['Ideas', 'Humanismo', 'Antropocentrismo', 'Razón y experiencia'], ['Arte', 'Perspectiva', 'Leonardo, Miguel Ángel, Rafael'], ['Difusión', 'Imprenta', 'Mecenazgo', 'Ciudades italianas'], ['Ciencia', 'Observación', 'Copérnico y Galileo']] },
  },
  'his-2': {
    d: [
      ['Explica las causas de la Reforma protestante.', ['Críticas a abusos de la Iglesia (venta de indulgencias)', 'Lutero: 95 tesis (1517)', 'Imprenta difunde las ideas', 'Intereses políticos de príncipes alemanes']],
      ['¿Qué buscó la Contrarreforma? Menciona dos medidas.', ['Reafirmar la fe católica y corregir abusos', 'Concilio de Trento', 'Compañía de Jesús', 'Inquisición']],
    ],
    mapa: { centro: 'Reforma y Contrarreforma', ramas: [['Reforma', 'Lutero', 'Calvino', 'Enrique VIII'], ['Causas', 'Indulgencias', 'Imprenta', 'Política'], ['Contrarreforma', 'Concilio de Trento', 'Jesuitas'], ['Consecuencias', 'División del cristianismo', 'Guerras de religión']] },
  },
  'his-3': {
    d: [
      ['Explica por qué los europeos buscaron nuevas rutas y qué permitió los viajes.', ['Acceso a especias y metales preciosos', 'Caída de Constantinopla (1453) dificultó rutas', 'Progresos náuticos: carabela, brújula, astrolabio', 'Apoyo de las monarquías']],
      ['Describe dos consecuencias de la conquista para los pueblos indígenas.', ['Caída demográfica por enfermedades y trabajo forzado', 'Encomienda y pérdida de tierras', 'Mestizaje y sincretismo cultural', 'Evangelización']],
    ],
    mapa: { centro: 'Descubrimiento y conquista', ramas: [['Causas', 'Especias y oro', 'Avances técnicos', 'Apoyo de la Corona'], ['Viajes', 'Colón 1492', 'Magallanes-Elcano'], ['Conquista', 'Cortés (aztecas)', 'Pizarro (incas)', 'Almagro y Valdivia en Chile'], ['Consecuencias', 'Demográficas', 'Culturales', 'Económicas']] },
  },
  'his-4': {
    d: [
      ['Describe la sociedad colonial chilena: grupos y su posición.', ['Peninsulares y criollos en la cima', 'Mestizos, indígenas y negros con menos derechos', 'Sociedad estamental y jerárquica', 'Importancia de la tierra: hacienda']],
      ['¿Qué funciones tenían el Cabildo y la Real Audiencia?', ['Cabildo: gobierno local de la ciudad', 'Real Audiencia: tribunal y consejo del gobernador', 'Gobernador: máxima autoridad en la colonia']],
    ],
    mapa: { centro: 'Chile colonial', ramas: [['Sociedad', 'Peninsulares', 'Criollos', 'Mestizos', 'Indígenas'], ['Economía', 'Agricultura', 'Minería', 'Comercio con monopolio'], ['Instituciones', 'Gobernador', 'Cabildo', 'Real Audiencia'], ['Iglesia', 'Misiones', 'Educación']] },
  },
  'his-5': {
    d: [
      ['Explica qué son los derechos humanos y por qué son universales.', ['Derechos inherentes a toda persona', 'Declaración Universal de 1948', 'Universales, inalienables e indivisibles', 'El Estado debe garantizarlos']],
      ['Distingue derechos y deberes ciudadanos con ejemplos.', ['Derecho: votar, educación, expresión', 'Deber: respetar la ley, pagar impuestos, respetar a otros', 'Derechos y deberes se complementan']],
    ],
    mapa: { centro: 'Formación ciudadana', ramas: [['Derechos humanos', 'Declaración de 1948', 'Civiles y políticos', 'Económicos y sociales'], ['Ciudadanía', 'Derechos', 'Deberes', 'Participación'], ['Democracia', 'Voto', 'Separación de poderes'], ['Instituciones', 'Constitución', 'Tribunales']] },
  },
  'his-6': {
    d: [
      ['Explica los sectores de la economía con un ejemplo de cada uno en Chile.', ['Primario: extracción (minería, pesca)', 'Secundario: transforma (industria)', 'Terciario: servicios (comercio, turismo)']],
      ['¿Qué relación hay entre trabajo, derechos laborales y desarrollo?', ['El trabajo genera ingresos y bienestar', 'Derechos: contrato, salario justo, seguridad', 'El desarrollo sostenible considera personas y medioambiente']],
    ],
    mapa: { centro: 'Trabajo y desarrollo', ramas: [['Sectores', 'Primario', 'Secundario', 'Terciario'], ['Geografía económica', 'Norte: minería', 'Centro: agricultura', 'Sur: forestal y turismo'], ['Trabajo', 'Contrato', 'Derechos laborales'], ['Desarrollo', 'Crecimiento', 'Sostenibilidad']] },
  },
  'bio-1': {
    d: [
      ['Describe el recorrido del alimento desde la boca hasta la absorción.', ['Boca: masticación y amilasa', 'Esófago: peristaltismo', 'Estómago: jugo gástrico (proteínas)', 'Intestino delgado: absorción de nutrientes']],
      ['¿Qué funciones cumplen el hígado y el páncreas en la digestión?', ['Hígado: produce bilis (emulsiona grasas)', 'Páncreas: jugo pancreático con enzimas', 'Vierten sus secreciones al duodeno']],
    ],
    mapa: { centro: 'Digestión', ramas: [['Tubo digestivo', 'Boca', 'Esófago', 'Estómago', 'Intestinos'], ['Glándulas', 'Salivales', 'Hígado', 'Páncreas'], ['Procesos', 'Ingestión', 'Digestión', 'Absorción', 'Egestión'], ['Nutrientes', 'Carbohidratos', 'Proteínas', 'Lípidos']] },
  },
  'bio-2': {
    d: [
      ['Explica el recorrido de la sangre en la circulación mayor y menor.', ['Menor: corazón → pulmones → corazón (oxigena)', 'Mayor: corazón → cuerpo → corazón (reparte oxígeno)', 'Venas, arterias y capilares']],
      ['¿Cómo ocurre el intercambio de gases en los alvéolos?', ['Aire llega a los alvéolos', 'O₂ pasa a los capilares por difusión', 'CO₂ pasa de la sangre al aire y se exhala']],
    ],
    mapa: { centro: 'Circulación y respiración', ramas: [['Corazón', 'Aurículas', 'Ventrículos', 'Válvulas'], ['Vasos', 'Arterias', 'Venas', 'Capilares'], ['Vías respiratorias', 'Tráquea', 'Bronquios', 'Alvéolos'], ['Sangre', 'Glóbulos rojos', 'Plasma', 'Plaquetas']] },
  },
  'bio-3': {
    d: [
      ['Distingue bacterias y virus y explica por qué los antibióticos no sirven contra los virus.', ['Bacterias: células vivas procariontes', 'Virus: partículas que necesitan una célula huésped', 'Antibióticos atacan estructuras bacterianas', 'Contra virus: vacunas y antivirales']],
      ['¿Cómo funciona una vacuna?', ['Contiene antígenos atenuados o fragmentos', 'El sistema inmune produce anticuerpos y memoria', 'Protege ante una infección futura']],
    ],
    mapa: { centro: 'Microorganismos y salud', ramas: [['Tipos', 'Bacterias', 'Virus', 'Hongos', 'Protozoos'], ['Defensa', 'Barreras físicas', 'Inmunidad', 'Anticuerpos'], ['Prevención', 'Higiene', 'Vacunas', 'Agua segura'], ['Enfermedades', 'Contagio', 'Síntomas', 'Tratamiento']] },
  },
  'bio-4': {
    d: [
      ['Explica qué es una alimentación equilibrada y da ejemplos de cada grupo.', ['Variedad de grupos de alimentos', 'Frutas y verduras, cereales, proteínas, lácteos', 'Porciones adecuadas', 'Agua y poca azúcar y sal']],
      ['Menciona tres hábitos que previenen enfermedades crónicas.', ['Actividad física regular', 'Alimentación saludable', 'Dormir bien', 'Evitar tabaco y alcohol']],
    ],
    mapa: { centro: 'Alimentación saludable', ramas: [['Nutrientes', 'Macronutrientes', 'Vitaminas y minerales', 'Agua'], ['Hábitos', 'Actividad física', 'Sueño', 'Hidratación'], ['Riesgos', 'Obesidad', 'Diabetes', 'Hipertensión'], ['Herramientas', 'Etiquetas', 'Pirámide']] },
  },
  'bio-5': {
    d: [
      ['Explica la función de los riñones.', ['Filtran la sangre', 'Eliminan desechos como la urea', 'Regulan agua y sales', 'Forman la orina']],
      ['¿Qué es la homeostasis? Da un ejemplo.', ['Equilibrio del medio interno', 'Ejemplo: sudar para bajar la temperatura', 'Mecanismos de retroalimentación']],
    ],
    mapa: { centro: 'Excreción y homeostasis', ramas: [['Sistema urinario', 'Riñones', 'Uréteres', 'Vejiga', 'Uretra'], ['Nefrona', 'Filtración', 'Reabsorción'], ['Otros órganos', 'Piel (sudor)', 'Pulmones (CO₂)'], ['Homeostasis', 'Temperatura', 'Glucosa', 'Agua']] },
  },
  'bio-6': {
    d: [
      ['Describe el ciclo menstrual en términos generales.', ['Duración aproximada de 28 días', 'Maduración y ovulación del óvulo', 'El endometrio se prepara; si no hay fecundación se elimina (menstruación)', 'Regulado por hormonas']],
      ['¿Qué es la sexualidad responsable y qué implica?', ['Decisiones informadas', 'Respeto y consentimiento', 'Prevención de ITS y embarazos no planificados', 'Proyecto de vida']],
    ],
    mapa: { centro: 'Reproducción humana', ramas: [['Sistema femenino', 'Ovarios', 'Útero', 'Trompas'], ['Sistema masculino', 'Testículos', 'Conductos', 'Próstata'], ['Fecundación', 'Gametos', 'Cigoto', 'Embarazo'], ['Prevención', 'Información', 'Métodos de protección', 'Consentimiento']] },
  },
  'bio-7': {
    d: [
      ['Explica una cadena alimentaria con productores, consumidores y descomponedores.', ['Productores: plantas, hacen fotosíntesis', 'Consumidores: primarios, secundarios', 'Descomponedores devuelven nutrientes al suelo', 'La energía disminuye en cada nivel']],
      ['¿Por qué se pierde biodiversidad y qué se puede hacer?', ['Deforestación, contaminación, cambio climático', 'Especies introducidas', 'Conservación y áreas protegidas', 'Consumo responsable']],
    ],
    mapa: { centro: 'Ecosistemas', ramas: [['Componentes', 'Bióticos', 'Abióticos'], ['Niveles tróficos', 'Productores', 'Consumidores', 'Descomponedores'], ['Relaciones', 'Depredación', 'Competencia', 'Mutualismo'], ['Cuidado', 'Biodiversidad', 'Contaminación']] },
  },
  'qf-1': {
    d: [
      ['Explica por qué una fuerza neta distinta de cero cambia el movimiento (primera y segunda leyes de Newton).', ['Sin fuerza neta, el cuerpo mantiene reposo o MRU (inercia)', 'Con fuerza neta, acelera: F = m · a', 'A mayor masa, menor aceleración']],
      ['¿Qué es la presión y por qué un cuchillo afilado corta mejor?', ['Presión = fuerza / área', 'Menor área, mayor presión con la misma fuerza', 'Unidad: pascal (N/m²)']],
    ],
    mapa: { centro: 'Fuerzas y presión', ramas: [['Fuerza', 'Se mide en newton', 'Es un vector', 'Fuerza neta'], ['Leyes de Newton', 'Inercia', 'F = m·a', 'Acción y reacción'], ['Presión', 'P = F/A', 'En líquidos aumenta con la profundidad'], ['Ejemplos', 'Roce', 'Peso', 'Normal']] },
  },
  'qf-2': {
    d: [
      ['Distingue cambio físico y cambio químico con dos ejemplos de cada uno.', ['Físico: no cambia la sustancia (hielo que se derrite, romper papel)', 'Químico: se forman sustancias nuevas (oxidación, combustión)', 'Señales: gas, color, calor, precipitado']],
      ['Explica la ley de conservación de la masa.', ['En una reacción la masa total de reactivos es igual a la de productos', 'Los átomos se reordenan, no desaparecen', 'Por eso se balancean las ecuaciones']],
    ],
    mapa: { centro: 'Materia y cambios', ramas: [['Materia', 'Sustancias puras', 'Mezclas'], ['Cambios físicos', 'Cambios de estado', 'Disolución'], ['Cambios químicos', 'Combustión', 'Oxidación'], ['Leyes', 'Conservación de la masa', 'Ecuaciones balanceadas']] },
  },
  'qf-3': {
    d: [
      ['Explica con el modelo cinético por qué un gas se expande y llena su recipiente.', ['Partículas en movimiento constante y desordenado', 'Poca atracción entre partículas', 'Chocan contra las paredes: presión']],
      ['Describe qué ocurre con las partículas cuando se calienta hielo hasta convertirse en vapor.', ['Sólido: partículas ordenadas que vibran', 'Fusión: se desordenan y fluyen', 'Ebullición: se separan y se mueven libremente']],
    ],
    mapa: { centro: 'Estados de la materia', ramas: [['Sólido', 'Forma y volumen fijos', 'Partículas ordenadas'], ['Líquido', 'Volumen fijo, forma variable'], ['Gas', 'Se expande', 'Partículas lejanas'], ['Cambios', 'Fusión', 'Evaporación', 'Condensación', 'Sublimación']] },
  },
  'qf-4': {
    d: [
      ['Describe las partículas del átomo, su carga y su ubicación.', ['Protones (+) y neutrones (0) en el núcleo', 'Electrones (−) en la envoltura', 'Átomo neutro: protones = electrones']],
      ['Explica cómo se organiza la tabla periódica y qué comparten los elementos de un grupo.', ['Ordenados por número atómico creciente', 'Periodos (filas) y grupos (columnas)', 'Mismo grupo: propiedades químicas parecidas (electrones de valencia)']],
    ],
    mapa: { centro: 'Átomo y tabla periódica', ramas: [['Partículas', 'Protones', 'Neutrones', 'Electrones'], ['Números', 'Número atómico Z', 'Número másico A'], ['Tabla', 'Periodos', 'Grupos', 'Metales y no metales'], ['Modelos', 'Dalton', 'Thomson', 'Rutherford', 'Bohr']] },
  },
  'qf-5': {
    d: [
      ['Explica la ley de Ohm y calcula la corriente con 12 V y 4 Ω.', ['V = I · R', 'I = V / R = 12 / 4', 'I = 3 A']],
      ['Compara circuitos en serie y en paralelo.', ['Serie: un solo camino; la misma corriente; si uno falla, se corta todo', 'Paralelo: varios caminos; igual voltaje en cada rama', 'En casa los artefactos se conectan en paralelo']],
    ],
    mapa: { centro: 'Electricidad', ramas: [['Magnitudes', 'Voltaje (V)', 'Corriente (A)', 'Resistencia (Ω)'], ['Ley de Ohm', 'V = I·R'], ['Circuitos', 'Serie', 'Paralelo'], ['Seguridad', 'Conductores y aislantes', 'Fusibles', 'Cuidado con el agua']] },
  },
  'qf-6': {
    d: [
      ['Distingue calor y temperatura.', ['Temperatura: medida de la agitación media de las partículas', 'Calor: energía que se transfiere por diferencia de temperatura', 'Fluye del cuerpo más caliente al más frío']],
      ['Describe las tres formas de transferencia de calor con un ejemplo cada una.', ['Conducción: cuchara en sopa caliente', 'Convección: corrientes en un líquido o gas', 'Radiación: calor del Sol']],
    ],
    mapa: { centro: 'Calor y temperatura', ramas: [['Temperatura', 'Termómetro', '°C, K y °F'], ['Calor', 'Energía en tránsito', 'Joule o caloría'], ['Transferencia', 'Conducción', 'Convección', 'Radiación'], ['Efectos', 'Dilatación', 'Cambios de estado']] },
  },
  'qf-7': {
    d: [
      ['Compara ondas sonoras y luminosas: medio de propagación y tipo de onda.', ['Sonido: onda mecánica longitudinal, necesita medio', 'Luz: onda electromagnética transversal, se propaga en el vacío', 'La luz es mucho más rápida que el sonido']],
      ['Explica con el eco y con un espejo los fenómenos de reflexión.', ['Reflexión: la onda rebota en una superficie', 'Eco: sonido reflejado que llega después', 'Espejo: ángulo de incidencia = ángulo de reflexión']],
    ],
    mapa: { centro: 'Ondas', ramas: [['Elementos', 'Amplitud', 'Longitud de onda', 'Frecuencia'], ['Sonido', 'Mecánica', 'Tono y volumen', 'Eco'], ['Luz', 'Electromagnética', 'Reflexión y refracción', 'Espectro'], ['Fenómenos', 'Reflexión', 'Refracción', 'Difracción']] },
  },
  'ing-1': {
    d: [
      ['Explain when we use the present perfect and give two examples. (Explica cuándo se usa y da dos ejemplos.)', ['Experiences or actions with a result in the present: I have visited Chile', 'Structure: have/has + past participle', 'Common markers: ever, never, already, yet, just, for, since']],
      ['What is the difference between «for» and «since»? Write a sentence with each.', ['For: duration (for two years)', 'Since: starting point (since 2020)', 'I have lived here for five years / since 2021']],
    ],
    mapa: { centro: 'Present perfect', ramas: [['Form', 'have / has', 'Past participle', "Negative: haven't / hasn't"], ['Use', 'Life experience', 'Recent actions', 'Unfinished time'], ['Markers', 'ever / never', 'already / yet / just', 'for / since'], ['Mistakes', 'Not with finished time (yesterday)']] },
  },
  'ing-2': {
    d: [
      ['Explain how to form comparatives and superlatives of short and long adjectives.', ['Short: tall → taller → the tallest', 'Long: more / the most + adjective (more interesting)', 'Irregular: good → better → the best']],
      ['Write three sentences comparing two things you know.', ['Use than for comparatives', 'Use the + superlative', 'Check spelling changes: big → bigger']],
    ],
    mapa: { centro: 'Comparatives and superlatives', ramas: [['Short adjectives', '-er / the -est', 'Double the consonant: big → bigger'], ['Long adjectives', 'more… than', 'the most…'], ['Irregular', 'good-better-best', 'bad-worse-worst'], ['As… as', 'Equality', 'not as… as']] },
  },
  'ing-3': {
    d: [
      ['Explain the difference between past simple and past continuous with an example.', ['Past simple: finished action (I ate)', 'Past continuous: action in progress (I was eating)', 'When I arrived, she was cooking: interruption']],
      ['Complete: «While I ____ (walk), it ____ (start) to rain».', ['While I was walking', 'it started to rain', 'Continuous for the longer action; simple for the interruption']],
    ],
    mapa: { centro: 'Past simple vs. continuous', ramas: [['Past simple', 'Regular -ed', 'Irregular verbs', "Did / didn't"], ['Past continuous', 'was / were + -ing'], ['Connectors', 'when', 'while', 'as'], ['Use', 'Finished actions', 'Background actions']] },
  },
  'ing-4': {
    d: [
      ['When do we use «will» and when «going to»? Give one example of each.', ["Will: spontaneous decisions, predictions, promises (I'll help you)", "Going to: plans and evidence (I'm going to study tonight)", "Look at those clouds: it's going to rain"]],
      ['Rewrite as a plan: «I study English tomorrow».', ['I am going to study English tomorrow', 'am/is/are + going to + base verb']],
    ],
    mapa: { centro: 'Future forms', ramas: [['Will', 'Promises', 'Predictions', 'Decisions on the spot'], ['Going to', 'Plans', 'Evidence'], ['Form', 'will + verb', 'be going to + verb'], ['Time words', 'tomorrow', 'next week', 'soon']] },
  },
  'ing-5': {
    d: [
      ['Explain the structure of the first conditional and give an example.', ['If + present simple, will + base verb', 'Real or possible future situations', 'If it rains, we will stay home']],
      ['Complete: «If you ____ (study), you ____ (pass) the test».', ['If you study, you will pass the test', 'Present simple in the if-clause, never will']],
    ],
    mapa: { centro: 'First conditional', ramas: [['Form', 'If + present simple', 'will + base verb'], ['Use', 'Real possibilities', 'Warnings and promises'], ['Order', 'If clause first uses comma', 'Can be reversed without comma'], ['Mistake', 'No will after if']] },
  },
  'ing-6': {
    d: [
      ['Distinguish «should», «must» and «have to».', ['Should: advice (You should sleep more)', 'Must: strong obligation or rule from the speaker', 'Have to: external obligation (I have to wear a uniform)', "Mustn't = prohibition; don't have to = not necessary"]],
      ['Write two rules for your school using modal verbs.', ['Use must / have to for rules', "Use mustn't for prohibitions", 'Base verb after modals']],
    ],
    mapa: { centro: 'Modals', ramas: [['Should', 'Advice', 'Recommendation'], ['Must', 'Strong obligation', "Mustn't: prohibition"], ['Have to', 'External rule', "Don't have to: not necessary"], ['Rule', 'Base verb after modal', 'No -s in 3rd person']] },
  },
  'ing-7': {
    d: [
      ['Explain how to use much, many, a lot of, some and any.', ['Many: countable plural (many books)', 'Much: uncountable, mostly negatives and questions', 'A lot of: both', 'Some: affirmative; any: negative and questions']],
      ['Write four sentences about your daily routine with quantifiers.', ['Countable vs. uncountable', 'Correct verb form', 'Use a lot of and some']],
    ],
    mapa: { centro: 'Quantifiers', ramas: [['Countable', 'many', 'few', 'a few'], ['Uncountable', 'much', 'little', 'a little'], ['Both', 'a lot of', 'some', 'any'], ['Vocabulary', 'Food', 'Daily routine', 'Places']] },
  },
};

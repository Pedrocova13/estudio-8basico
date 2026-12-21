import type { PreguntaRaw } from '../tipos.ts';

/** Preguntas adicionales por unidad (id de unidad → preguntas). Se suman al final de las de cada unidad. Habilidades: R recordar, A aplicar, N analizar. */
export const PREGUNTAS_EXTRA: Record<string, PreguntaRaw[]> = {
  'mat-1': [
    ['Calcula (−3)² − 2³ + (−1)⁵.', ['−2', '0', '−18', '16'], 1, '(−3)² = 9; 2³ = 8; (−1)⁵ = −1. Entonces 9 − 8 − 1 = 0.', 3, 'A'],
    ['Si a = −2 y b = 3, ¿cuál es el valor de a² · b − a · b²?', ['30', '−6', '6', '−30'], 0, 'a²·b = 4·3 = 12; a·b² = (−2)·9 = −18; 12 − (−18) = 30.', 3, 'A'],
  ],
  'mat-2': [
    ['¿Cuál de estos números es irracional?', ['√49', '√2', '0,25', '−3/4'], 1, '√2 tiene infinitos decimales no periódicos. √49 = 7 y los otros son racionales.', 2, 'R'],
    ['Calcula 2/3 + 1/4 · 2.', ['7/6', '3/7', '5/12', '1/2'], 0, 'Primero el producto: 1/4 · 2 = 1/2. Luego 2/3 + 1/2 = 4/6 + 3/6 = 7/6.', 3, 'A'],
  ],
  'mat-3': [
    ['Resuelve 5x − 3 = 2x + 12.', ['x = 5', 'x = 3', 'x = 15', 'x = 9/7'], 0, '5x − 2x = 12 + 3; 3x = 15; x = 5.', 2, 'A'],
    ['La suma de tres números consecutivos es 45. ¿Cuál es el mayor?', ['16', '15', '14', '13'], 0, 'x + (x+1) + (x+2) = 45; 3x + 3 = 45; x = 14. El mayor es 16.', 3, 'N'],
  ],
  'mat-4': [
    ['Una escalera de 5 m se apoya en una pared y su base está a 3 m. ¿A qué altura llega?', ['4 m', '2 m', '8 m', '√34 m'], 0, 'h² + 3² = 5²; h² = 16; h = 4 m.', 3, 'A'],
    ['Si se duplica el radio de un círculo, su área:', ['Se duplica', 'Se cuadruplica', 'Se triplica', 'Queda igual'], 1, 'A = π·r². Con 2r: π·(2r)² = 4π·r².', 3, 'N'],
  ],
  'mat-5': [
    ['Un precio sube 20 % y luego baja 20 %. El precio final respecto del original es:', ['El mismo', '4 % menor', '4 % mayor', '20 % menor'], 1, '1,2 · 0,8 = 0,96: queda 96 % del original.', 3, 'N'],
    ['4 obreros hacen una obra en 12 días. ¿Cuántos días tardarán 6 obreros (mismo ritmo)?', ['8', '18', '6', '9'], 0, 'Proporcionalidad inversa: 4·12 = 48 = 6·d; d = 8.', 2, 'A'],
  ],
  'mat-6': [
    ['¿Cuál es la pendiente de la recta que pasa por (1, 3) y (3, 7)?', ['2', '1/2', '4', '−2'], 0, 'm = (7 − 3)/(3 − 1) = 4/2 = 2.', 2, 'A'],
    ['La función f(x) = −x + 4 corta al eje x en:', ['x = 4', 'x = −4', 'x = 0', 'x = 1/4'], 0, 'f(x) = 0 → −x + 4 = 0 → x = 4.', 3, 'A'],
  ],
  'mat-7': [
    ['Al rotar el punto (2, 0) en 90° antihorario respecto del origen, se obtiene:', ['(0, 2)', '(0, −2)', '(−2, 0)', '(2, 2)'], 0, 'Una rotación de 90° antihoraria lleva (x, y) a (−y, x): (2, 0) → (0, 2).', 3, 'A'],
  ],
  'mat-8': [
    ['La mediana de 3, 9, 5, 7, 1 es:', ['5', '7', '5,4', '9'], 0, 'Ordenados: 1, 3, 5, 7, 9. El valor central es 5.', 2, 'A'],
    ['Se lanzan dos monedas. ¿Cuál es la probabilidad de obtener dos caras?', ['1/4', '1/2', '1/3', '3/4'], 0, 'Casos posibles: CC, CS, SC, SS. Favorable: CC. P = 1/4.', 3, 'A'],
  ],
  'len-1': [
    ['Un narrador que cuenta en tercera persona, sabe lo que piensa cada personaje y comenta los hechos es:', ['Omnisciente', 'Testigo', 'Protagonista', 'Hablante lírico'], 0, 'El narrador omnisciente conoce los pensamientos de todos.', 2, 'R'],
    ['En un cuento, la caracterización indirecta se logra cuando:', ['Otro personaje explica quién es', 'El narrador lo califica directamente', 'Sus acciones y palabras muestran cómo es', 'Se describe solo su físico'], 2, 'Indirecta: se deduce por lo que hace y dice.', 3, 'N'],
  ],
  'len-2': [
    ['«El tiempo es un río que se lleva todo» contiene una:', ['Metáfora', 'Comparación', 'Hipérbole', 'Onomatopeya'], 0, 'Identifica tiempo = río sin nexo comparativo.', 2, 'A'],
    ['Dos versos riman en forma asonante cuando:', ['Coinciden solo las vocales desde la última vocal tónica', 'Coinciden vocales y consonantes', 'No tienen ninguna coincidencia', 'Tienen la misma cantidad de sílabas'], 0, 'En la rima asonante coinciden únicamente las vocales (casa – gata).', 3, 'R'],
  ],
  'len-3': [
    ['En un texto argumentativo, «Como dijo un experto…» es un argumento de:', ['Autoridad', 'Ejemplo', 'Causa', 'Comparación'], 0, 'Se apoya en la palabra de una persona reconocida.', 2, 'A'],
    ['Un autor dice: «Todos mis amigos usan esa app, así que es la mejor». Esto es una falacia porque:', ['Generaliza con una muestra pequeña y no prueba la calidad', 'Cita a un experto', 'Usa datos científicos', 'No tiene tesis'], 0, 'Es una generalización apresurada: la popularidad entre pocos amigos no demuestra calidad.', 3, 'N'],
  ],
  'len-4': [
    ['Las acotaciones en una obra dramática sirven para:', ['Indicar gestos, lugares y movimientos', 'Narrar la historia en tercera persona', 'Reemplazar los diálogos', 'Resumir el final'], 0, 'Orientan la puesta en escena y no las dicen los actores.', 1, 'R'],
    ['El momento de mayor tensión de una obra dramática es el:', ['Clímax', 'Prólogo', 'Epílogo', 'Reparto'], 0, 'El clímax es el punto culminante del conflicto.', 2, 'R'],
  ],
  'len-5': [
    ['La palabra «canción» es:', ['Aguda con tilde', 'Grave sin tilde', 'Esdrújula', 'Aguda sin tilde'], 0, 'La sílaba tónica es la última y termina en n, por eso lleva tilde.', 2, 'R'],
  ],
  'len-6': [
    ['El titular «¡INCREÍBLE! Descubren el secreto que nadie quiere que sepas» es típico de:', ['Un mensaje sensacionalista que exige revisar la fuente', 'Una noticia objetiva', 'Un texto científico', 'Una reseña'], 0, 'Usa lenguaje alarmista para atraer clics; conviene contrastar.', 3, 'N'],
    ['Una columna de opinión se caracteriza por:', ['Presentar el punto de vista de quien escribe', 'Ser un registro neutral de hechos', 'Contar un cuento', 'No tener autor'], 0, 'Es un texto argumentativo con firma.', 2, 'R'],
  ],
  'len-7': [
    ['En un relato de terror, un buen ambiente se logra con:', ['Descripciones sensoriales que generen tensión', 'Chistes constantes', 'Datos estadísticos', 'Solo diálogos cortos sin contexto'], 0, 'Los sonidos, la luz y los silencios crean suspenso.', 2, 'A'],
    ['Un conector que indica oposición es:', ['Sin embargo', 'Además', 'Por lo tanto', 'Después'], 0, '«Sin embargo» contrasta dos ideas.', 1, 'R'],
  ],
  'his-1': [
    ['¿Qué invento de Gutenberg ayudó a difundir las ideas humanistas?', ['La imprenta de tipos móviles', 'El telescopio', 'La pólvora', 'La brújula'], 0, 'Hacia 1450, permitió copiar libros más rápido y barato.', 1, 'R'],
    ['El antropocentrismo renacentista afirma que:', ['El ser humano es el centro de interés y de la reflexión', 'Dios deja de importar para todos', 'La naturaleza es inútil', 'Solo importa la Edad Media'], 0, 'No elimina la fe; cambia el foco hacia las capacidades humanas.', 3, 'N'],
  ],
  'his-2': [
    ['Las 95 tesis de Lutero (1517) criticaban principalmente:', ['La venta de indulgencias', 'La imprenta', 'El viaje de Colón', 'La monarquía inglesa'], 0, 'Fueron el inicio de la Reforma.', 2, 'R'],
    ['¿Qué orden religiosa fundada por Ignacio de Loyola fue clave en la Contrarreforma?', ['Compañía de Jesús', 'Benedictinos', 'Franciscanos', 'Templarios'], 0, 'Los jesuitas, aprobados en 1540, fortalecieron la educación y las misiones.', 2, 'R'],
  ],
  'his-3': [
    ['¿Qué efecto tuvo la llegada de enfermedades europeas a América?', ['Una gran disminución de la población indígena', 'Un aumento de la población indígena', 'Ninguno', 'Solo afectó a los europeos'], 0, 'Los indígenas no tenían defensas ante viruela o sarampión.', 2, 'A'],
    ['La encomienda consistía en:', ['Entregar indígenas a un español que debía protegerlos y evangelizarlos a cambio de tributo o trabajo', 'Una moneda', 'Un impuesto a la Iglesia', 'Un barco'], 0, 'En la práctica derivó en abusos y trabajo forzado.', 2, 'R'],
  ],
  'his-4': [
    ['En la sociedad colonial, los criollos eran:', ['Hijos de españoles nacidos en América', 'Españoles nacidos en España', 'Indígenas libres', 'Esclavos africanos'], 0, 'Los españoles nacidos en la península eran los peninsulares.', 1, 'R'],
    ['El monopolio comercial establecía que:', ['Las colonias solo podían comerciar con la metrópoli', 'Cualquier país podía comerciar', 'No había comercio', 'El comercio era libre'], 0, 'Beneficiaba a España y limitaba a las colonias.', 2, 'R'],
  ],
  'his-5': [
    ['La Declaración Universal de los Derechos Humanos se proclamó en:', ['1948', '1789', '1990', '1810'], 0, 'La aprobó la ONU tras la Segunda Guerra Mundial.', 1, 'R'],
    ['Votar en una elección es un ejemplo de:', ['Derecho político que también es una forma de participación', 'Un deber militar', 'Un derecho económico', 'Una sanción'], 0, 'Los derechos políticos permiten participar en las decisiones.', 2, 'A'],
  ],
  'his-6': [
    ['La minería del cobre pertenece al sector:', ['Primario', 'Secundario', 'Terciario', 'Cuaternario'], 0, 'Extrae un recurso natural.', 1, 'A'],
    ['Un desarrollo sostenible busca:', ['Satisfacer necesidades actuales sin comprometer las de futuras generaciones', 'Crecer sin límites', 'Detener toda industria', 'Cuidar solo la economía'], 0, 'Equilibra economía, sociedad y ambiente.', 2, 'R'],
  ],
  'bio-1': [
    ['La bilis ayuda a:', ['Emulsionar las grasas', 'Digerir proteínas', 'Absorber agua', 'Producir insulina'], 0, 'La produce el hígado y se almacena en la vesícula.', 2, 'R'],
  ],
  'bio-2': [
    ['La sangre rica en oxígeno llega al corazón por:', ['Las venas pulmonares', 'Las arterias pulmonares', 'La vena cava', 'La aorta'], 0, 'Vuelve de los pulmones a la aurícula izquierda.', 3, 'A'],
    ['¿Qué estructura permite el intercambio de gases en los pulmones?', ['Alvéolos', 'Bronquios', 'Tráquea', 'Laringe'], 0, 'Sus paredes delgadas están rodeadas de capilares.', 1, 'R'],
  ],
  'bio-3': [
    ['Una enfermedad causada por un virus es:', ['La gripe', 'La tuberculosis', 'La caries', 'La intoxicación por salmonela'], 0, 'La gripe la causa el virus influenza; las otras son bacterianas.', 2, 'A'],
    ['Las vacunas funcionan porque:', ['Entrenan al sistema inmune para reconocer un agente', 'Matan a todos los microbios', 'Son antibióticos', 'Reemplazan la higiene'], 0, 'Se genera memoria inmunológica.', 2, 'A'],
  ],
  'bio-4': [
    ['El exceso de azúcar y sal en la dieta se asocia con:', ['Riesgo de obesidad e hipertensión', 'Mejor atención', 'Más huesos', 'Mayor crecimiento de pelo'], 0, 'Aumenta el riesgo de enfermedades crónicas.', 2, 'A'],
    ['Las etiquetas «ALTO EN» en los alimentos chilenos indican:', ['Nutrientes críticos en exceso', 'Alimentos recomendados', 'Fecha de vencimiento', 'País de origen'], 0, 'Advierten de calorías, grasas saturadas, azúcares o sodio altos.', 1, 'R'],
  ],
  'bio-5': [
    ['La nefrona es:', ['La unidad funcional del riñón', 'Un hueso', 'Un tipo de hormona', 'Parte del pulmón'], 0, 'Filtra la sangre y forma la orina.', 1, 'R'],
    ['Si una persona suda mucho, la homeostasis ayuda a:', ['Reponer agua y mantener la temperatura', 'Eliminar proteínas', 'Aumentar el azúcar', 'Dejar de respirar'], 0, 'Se activa la sed y se regula la pérdida de agua.', 3, 'N'],
  ],
  'bio-6': [
    ['Una decisión responsable sobre sexualidad incluye:', ['Informarse y respetar el consentimiento', 'Seguir la presión del grupo', 'Ignorar la prevención', 'Decidir sin información'], 0, 'Implica autonomía, respeto y cuidado.', 2, 'A'],
  ],
  'bio-7': [
    ['En una cadena alimentaria, los descomponedores:', ['Reciclan la materia orgánica en nutrientes', 'Producen su propio alimento por fotosíntesis', 'Son siempre depredadores', 'No participan'], 0, 'Hongos y bacterias devuelven nutrientes al suelo.', 2, 'R'],
    ['Si desaparecen los depredadores de un ecosistema, es probable que:', ['Aumenten las poblaciones de sus presas y se desequilibre el sistema', 'Todo siga igual', 'Aumente la fotosíntesis siempre', 'Desaparezcan los productores de inmediato'], 0, 'El equilibrio depende de las relaciones entre especies.', 3, 'N'],
  ],
  'qf-1': [
    ['Una caja de 10 kg se empuja con 30 N sin roce. Su aceleración es:', ['3 m/s²', '0,3 m/s²', '300 m/s²', '10 m/s²'], 0, 'a = F/m = 30/10 = 3 m/s².', 3, 'A'],
    ['Para aumentar la presión que ejerce un objeto sin cambiar su peso:', ['Reducir el área de contacto', 'Aumentar el área de contacto', 'Quitarle masa', 'Calentarlo'], 0, 'P = F/A: con menos área, más presión.', 2, 'A'],
  ],
  'qf-2': [
    ['En una reacción en un recipiente cerrado, la masa total:', ['Se mantiene constante', 'Aumenta', 'Disminuye', 'Desaparece'], 0, 'Ley de conservación de la masa.', 2, 'R'],
  ],
  'qf-3': [
    ['Al enfriar un gas hasta condensarlo, sus partículas:', ['Se acercan y se mueven más lento', 'Se alejan', 'Se detienen del todo', 'Desaparecen'], 0, 'Pierden energía cinética y aumentan las atracciones.', 2, 'A'],
    ['El paso directo de sólido a gas se llama:', ['Sublimación', 'Fusión', 'Condensación', 'Solidificación'], 0, 'Ejemplo: hielo seco.', 1, 'R'],
  ],
  'qf-4': [
    ['Un átomo tiene 11 protones y 12 neutrones. Su número másico es:', ['23', '11', '12', '1'], 0, 'A = protones + neutrones = 23.', 2, 'A'],
    ['Los elementos de un mismo grupo comparten:', ['El número de electrones de valencia', 'La masa', 'El número de protones', 'El número de periodo'], 0, 'Por eso tienen propiedades químicas parecidas.', 2, 'R'],
  ],
  'qf-5': [
    ['En un circuito en serie con 3 ampolletas, si una se funde:', ['Se apagan todas', 'Siguen las demás', 'Se enciende más una', 'Nada cambia'], 0, 'El circuito se corta.', 2, 'A'],
    ['¿Qué corriente circula por una resistencia de 10 Ω con 5 V?', ['0,5 A', '2 A', '50 A', '5 A'], 0, 'I = V/R = 5/10 = 0,5 A.', 2, 'A'],
  ],
  'qf-6': [
    ['El calor se transmite por radiación cuando:', ['La energía viaja como ondas electromagnéticas, sin necesidad de medio', 'Se toca un cuerpo caliente', 'El aire sube al calentarse', 'Se mezcla un líquido'], 0, 'Ejemplo: el calor del Sol.', 2, 'R'],
    ['Un material aislante térmico:', ['Conduce mal el calor', 'Conduce muy bien el calor', 'No tiene átomos', 'Solo conduce electricidad'], 0, 'Se usa para conservar temperatura.', 1, 'R'],
  ],
  'qf-7': [
    ['Una onda sonora no puede propagarse en:', ['El vacío', 'El aire', 'El agua', 'El acero'], 0, 'El sonido necesita un medio material.', 2, 'R'],
  ],
  'ing-1': [
    ['Choose the correct sentence.', ["She has never eaten sushi.", "She never has eat sushi.", "She has never ate sushi.", "She have never eaten sushi."], 0, 'Has + never + past participle (eaten).', 2, 'A'],
    ['«I have lived here ___ 2020.»', ['since', 'for', 'during', 'from'], 0, 'Since + punto de inicio; for + duración.', 2, 'A'],
  ],
  'ing-2': [
    ['«This book is ___ than that one.»', ['more interesting', 'interestinger', 'most interesting', 'the interesting'], 0, 'Adjetivos largos: more + adjective + than.', 2, 'A'],
    ['What is the superlative of «good»?', ['the best', 'the goodest', 'the most good', 'the better'], 0, 'Irregular: good – better – best.', 1, 'R'],
  ],
  'ing-3': [
    ['«When I arrived, she ___ dinner.»', ['was cooking', 'cooked', 'cooks', 'has cooked'], 0, 'Acción en progreso cuando ocurrió otra: past continuous.', 2, 'A'],
    ['Choose the past simple of «go».', ['went', 'goed', 'gone', 'going'], 0, 'Go es irregular: went.', 1, 'R'],
  ],
  'ing-4': [
    ['«Look at the sky! It ___ rain.»', ['is going to', 'will to', 'does', 'is'], 0, 'Evidencia presente: be going to.', 2, 'A'],
    ['«I think she ___ win the game.»', ['will', 'is going', 'does', 'goes'], 0, 'Predicción basada en opinión: will.', 2, 'A'],
  ],
  'ing-5': [
    ['«If it rains tomorrow, we ___ at home.»', ['will stay', 'stay would', 'stayed', 'would stayed'], 0, 'If + present simple, will + verbo base.', 2, 'A'],
    ['Which sentence is NOT a correct first conditional?', ['If you will study, you pass.', 'If you study, you will pass.', 'You will pass if you study.', 'If she calls, I will answer.'], 0, 'No se usa will en la cláusula if.', 3, 'N'],
  ],
  'ing-6': [
    ['«You ___ wear a seat belt. It is the law.»', ['must', 'mustn\'t', 'should not', 'can'], 0, 'Obligación fuerte por ley.', 2, 'A'],
    ['«You ___ park here. It is forbidden.»', ["mustn't", "don't have to", 'should', 'might'], 0, 'Mustn\'t expresa prohibición.', 2, 'A'],
  ],
  'ing-7': [
    ['«There isn\'t ___ milk in the fridge.»', ['much', 'many', 'a few', 'few'], 0, 'Milk es incontable: much (en negativas).', 2, 'A'],
    ['«How ___ apples do you want?»', ['many', 'much', 'a little', 'little'], 0, 'Apples es contable: many.', 1, 'A'],
  ],
};

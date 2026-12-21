/** Comprensión lectora: textos originales con preguntas de nivel creciente (literal, inferencia, valoración). */
export interface TextoLectura {
  id: string;
  titulo: string;
  tipo: string;
  texto: string[];
  q: { nivel: 'Literal' | 'Inferencia' | 'Valoración'; enunciado: string; opciones: string[]; correcta: number; explicacion: string }[];
}

export const LECTURAS: TextoLectura[] = [
  {
    id: 'lect-faro',
    titulo: 'El último farol',
    tipo: 'Cuento',
    texto: [
      'En el pueblo de Caleta Sur quedaba un solo farol encendido, y lo cuidaba don Ismael. Cada tarde subía la cuesta con su escalera de madera, limpiaba el vidrio con un trapo húmedo y cambiaba la mecha. Los vecinos decían que era un trabajo inútil: ya nadie pescaba de noche y la municipalidad pensaba retirar el farol a fin de año.',
      'Una noche de agosto, el viento se llevó la luz de todo el valle. Nadie podía ver el camino de vuelta desde la playa. Entonces apareció una luz pequeña y obstinada en lo alto del cerro. Una familia entera que regresaba con linternas apagadas caminó hacia ella, paso a paso, hasta llegar a la puerta de su casa.',
      'Al día siguiente nadie habló de retirar el farol. Don Ismael siguió subiendo la cuesta, aunque ahora algún niño le llevaba la escalera.',
    ],
    q: [
      { nivel: 'Literal', enunciado: '¿Por qué los vecinos pensaban que el trabajo de don Ismael era inútil?', opciones: ['Porque el farol estaba roto', 'Porque ya nadie pescaba de noche', 'Porque don Ismael era muy viejo', 'Porque el viento apagaba el farol'], correcta: 1, explicacion: 'El texto dice: «ya nadie pescaba de noche y la municipalidad pensaba retirar el farol».' },
      { nivel: 'Literal', enunciado: '¿Qué ocurrió una noche de agosto?', opciones: ['El farol se rompió', 'El viento apagó la luz de todo el valle', 'Llegó la municipalidad a retirar el farol', 'Una familia se perdió en el mar'], correcta: 1, explicacion: 'Se dice que «el viento se llevó la luz de todo el valle».' },
      { nivel: 'Inferencia', enunciado: '¿Por qué «nadie habló de retirar el farol» al día siguiente?', opciones: ['Porque se olvidaron del tema', 'Porque entendieron que el farol sí era útil', 'Porque don Ismael pagó por mantenerlo', 'Porque la municipalidad cambió de opinión por una multa'], correcta: 1, explicacion: 'Lo ocurrido en la noche mostró el valor del farol; es una conclusión que se infiere, no se dice directamente.' },
      { nivel: 'Inferencia', enunciado: 'La luz del farol se describe como «pequeña y obstinada». ¿Qué sugiere «obstinada»?', opciones: ['Que era muy brillante', 'Que seguía firme a pesar de las condiciones', 'Que molestaba a los vecinos', 'Que cambiaba de color'], correcta: 1, explicacion: '«Obstinada» significa persistente; la luz resiste el viento.' },
      { nivel: 'Valoración', enunciado: '¿Cuál es la idea central del cuento?', opciones: ['Los faroles son más útiles que las linternas', 'Un trabajo constante, aunque parezca inútil, puede ser valioso para otros', 'Los niños deben ayudar a los viejos', 'Hay que desconfiar de las municipalidades'], correcta: 1, explicacion: 'El mensaje es el valor del esfuerzo perseverante, que se comprende cuando llega la necesidad.' },
    ],
  },
  {
    id: 'lect-sueno',
    titulo: 'Dormir también es estudiar',
    tipo: 'Texto informativo',
    texto: [
      'Durante mucho tiempo se creyó que dormir era solo descansar. Hoy se sabe que, mientras dormimos, el cerebro continúa trabajando. En las fases profundas del sueño, repasa lo aprendido durante el día y fortalece las conexiones entre neuronas que usamos con más frecuencia.',
      'Un estudio con estudiantes comparó a dos grupos que memorizaron la misma lista de palabras. El primer grupo durmió ocho horas; el segundo se quedó despierto toda la noche. Al día siguiente, quienes durmieron recordaron en promedio un 20 % más de palabras.',
      'Por esta razón, los especialistas recomiendan estudiar con anticipación y dormir bien antes de una prueba, en lugar de «trasnochar». Trasnochar puede dar la sensación de haber estudiado más, pero reduce la capacidad de recordar y de concentrarse.',
    ],
    q: [
      { nivel: 'Literal', enunciado: '¿Qué hace el cerebro en las fases profundas del sueño?', opciones: ['Se apaga completamente', 'Repasa lo aprendido y fortalece conexiones', 'Olvida lo aprendido', 'Produce nuevas palabras'], correcta: 1, explicacion: 'Lo dice el primer párrafo.' },
      { nivel: 'Literal', enunciado: 'En el estudio mencionado, ¿qué grupo recordó más palabras?', opciones: ['El que se quedó despierto', 'El que durmió ocho horas', 'Ambos recordaron igual', 'No se menciona'], correcta: 1, explicacion: 'Quienes durmieron recordaron en promedio un 20 % más.' },
      { nivel: 'Inferencia', enunciado: '¿Por qué el texto recomienda estudiar «con anticipación»?', opciones: ['Para tener más tiempo libre el día de la prueba', 'Para poder dormir bien antes de la prueba sin dejar de repasar', 'Porque las pruebas son más fáciles', 'Porque dormir es innecesario'], correcta: 1, explicacion: 'Si se estudia con tiempo, no es necesario trasnochar y el sueño ayuda a consolidar lo aprendido.' },
      { nivel: 'Inferencia', enunciado: 'La expresión «dar la sensación de haber estudiado más» sugiere que:', opciones: ['Trasnochar realmente aumenta el estudio', 'La impresión puede ser engañosa', 'Estudiar de noche es ilegal', 'Los especialistas no están de acuerdo'], correcta: 1, explicacion: 'Se contrasta la «sensación» con el resultado real: se recuerda menos.' },
      { nivel: 'Valoración', enunciado: '¿Qué tipo de argumento usa el texto para apoyar su tesis?', opciones: ['Una anécdota personal', 'Un dato de un estudio', 'Una opinión famosa', 'Una definición de diccionario'], correcta: 1, explicacion: 'Cita los resultados de un estudio con dos grupos.' },
    ],
  },
  {
    id: 'lect-poema',
    titulo: 'Cartas al mar',
    tipo: 'Poema',
    texto: [
      'Te escribo, mar, porque nadie me escucha',
      'con la paciencia que tienes de olas.',
      'Te cuento que mi casa cabe en una maleta',
      'y que en cada puerto me duele otro nombre.',
      '',
      'Tú vas y vuelves y nunca te despides;',
      'yo me despido siempre y nunca vuelvo.',
      'Guárdame, entonces, entre tu sal y tu silencio,',
      'por si algún día regreso convertido en viento.',
    ],
    q: [
      { nivel: 'Literal', enunciado: '¿A quién se dirige el hablante lírico?', opciones: ['A un amigo', 'Al mar', 'A su casa', 'Al viento'], correcta: 1, explicacion: 'Lo indica el verbo «te escribo, mar».' },
      { nivel: 'Inferencia', enunciado: 'El verso «mi casa cabe en una maleta» sugiere que el hablante:', opciones: ['Tiene una casa muy pequeña', 'Se desplaza constantemente y tiene pocas pertenencias', 'Es muy rico', 'Odia viajar'], correcta: 1, explicacion: 'Es una imagen de vida errante o de migración.' },
      { nivel: 'Inferencia', enunciado: '¿Qué contraste plantea la segunda estrofa entre el mar y el hablante?', opciones: ['El mar es feliz y él triste', 'El mar vuelve siempre; él se va y no regresa', 'El mar habla y él calla', 'El mar es viejo y él joven'], correcta: 1, explicacion: '«Tú vas y vuelves… yo me despido siempre y nunca vuelvo».' },
      { nivel: 'Inferencia', enunciado: '«Convertido en viento» es una:', opciones: ['Comparación', 'Metáfora', 'Hipérbole', 'Onomatopeya'], correcta: 1, explicacion: 'Identifica al hablante con el viento sin usar «como».' },
      { nivel: 'Valoración', enunciado: '¿Qué sentimiento predomina en el poema?', opciones: ['Alegría', 'Nostalgia y desarraigo', 'Enojo', 'Indiferencia'], correcta: 1, explicacion: 'Habla de partidas, de dolor por los nombres y de un deseo de regreso.' },
    ],
  },
];

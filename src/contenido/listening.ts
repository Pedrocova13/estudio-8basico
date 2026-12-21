/**
 * Listenings al estilo de los exámenes Cambridge (nivel B1): textos ORIGINALES.
 * Se leen con la voz del navegador (en-GB). Los audios y transcripciones del libro del colegio son de su editorial:
 * no están incluidos; en la pantalla se pueden cargar los archivos de audio propios.
 */
export interface Listening {
  id: string;
  titulo: string;
  tipo: string;
  /** Texto que se lee en voz alta. */
  guion: string;
  /** Preguntas: opción múltiple (A, B, C) como en el examen, o completar con una palabra o número. */
  q: ({ tipo: 'mc'; enunciado: string; opciones: string[]; correcta: number } | { tipo: 'hueco'; enunciado: string; respuesta: string })[];
}

export const LISTENINGS: Listening[] = [
  {
    id: 'lis-1',
    titulo: 'A message about a school trip',
    tipo: 'Part 1 · mensaje breve',
    guion:
      'Hello, everyone. This is Mr Parker. I am calling about the school trip to the science museum next Thursday. The bus will leave at eight fifteen, not eight o’clock as I said before, so please be at the front gate by eight. You should bring a packed lunch and a bottle of water. There is no need to bring money, because the museum shop will be closed. If it rains, we will still go, so remember to bring a jacket. Please give your permission form to your form teacher by Tuesday.',
    q: [
      { tipo: 'mc', enunciado: 'What time will the bus leave?', opciones: ['8:00', '8:15', '8:30'], correcta: 1 },
      { tipo: 'mc', enunciado: 'Why do students not need money?', opciones: ['Lunch is free', 'The museum is free', 'The shop will be closed'], correcta: 2 },
      { tipo: 'mc', enunciado: 'What will happen if it rains?', opciones: ['The trip will be cancelled', 'The trip will go ahead', 'The trip will change to Friday'], correcta: 1 },
      { tipo: 'hueco', enunciado: 'Students must give their form to their teacher by ______ (day).', respuesta: 'tuesday' },
    ],
  },
  {
    id: 'lis-2',
    titulo: 'Talking about hobbies',
    tipo: 'Part 2 · conversación',
    guion:
      'Anna: So, Leo, what do you do after school? Leo: On Mondays and Wednesdays I play football with my cousin, but I really prefer climbing. There is a new wall at the sports centre and it is great fun. Anna: Climbing? Isn’t it dangerous? Leo: Not really. You wear a harness and the instructor checks everything twice. I started three months ago and I am already doing the medium routes. What about you? Anna: I am learning the guitar. I practise for half an hour every day, usually before dinner. Leo: Do you play in a band? Anna: Not yet, but my teacher says I will be ready for the school concert in June.',
    q: [
      { tipo: 'mc', enunciado: 'Which sport does Leo like best?', opciones: ['Football', 'Climbing', 'Swimming'], correcta: 1 },
      { tipo: 'mc', enunciado: 'Why does Leo say climbing is not dangerous?', opciones: ['He is very experienced', 'The wall is low', 'Safety equipment is checked carefully'], correcta: 2 },
      { tipo: 'hueco', enunciado: 'Leo started climbing ______ months ago (number).', respuesta: '3|three' },
      { tipo: 'mc', enunciado: 'When will Anna be ready to play at a concert?', opciones: ['In June', 'Next week', 'In December'], correcta: 0 },
    ],
  },
  {
    id: 'lis-3',
    titulo: 'A radio report: a new park',
    tipo: 'Part 3 · informe',
    guion:
      'And now the local news. The city has opened a new park near the river. It has a playground, two football pitches and a path for bikes that is four kilometres long. More than two thousand people visited the park on its first weekend. The mayor said that the park was built on an old factory site, and that three hundred trees were planted last winter. The park is open every day from seven in the morning until nine at night, and entry is free. Next month, a small café will open next to the lake.',
    q: [
      { tipo: 'hueco', enunciado: 'The path for bikes is ______ kilometres long (number).', respuesta: '4|four' },
      { tipo: 'mc', enunciado: 'Where was the park built?', opciones: ['Next to a school', 'On an old factory site', 'Beside the sea'], correcta: 1 },
      { tipo: 'mc', enunciado: 'What will open next month?', opciones: ['A swimming pool', 'A café', 'A bike shop'], correcta: 1 },
      { tipo: 'mc', enunciado: 'How much does it cost to go in?', opciones: ['Nothing', 'A small fee', 'It depends on the day'], correcta: 0 },
    ],
  },
  {
    id: 'lis-4',
    titulo: 'Booking a table',
    tipo: 'Part 4 · llamada',
    guion:
      'Good evening, Bella Pasta, how can I help you? I’d like to book a table for Saturday, please. Certainly. For how many people? Six. And what time? Seven thirty would be perfect. I am sorry, we are full at seven thirty. I can offer you a table at six forty-five or at nine. Let me think. Six forty-five is fine, thank you. Can I have your name? It is Claire Martin, that is C-L-A-I-R-E, Martin. And a phone number? Oh six, two, one, four, eight, nine. Thank you. Do you have any special requirements? Yes, one of my friends cannot eat nuts. No problem, we will tell the chef.',
    q: [
      { tipo: 'mc', enunciado: 'How many people is the table for?', opciones: ['4', '6', '8'], correcta: 1 },
      { tipo: 'mc', enunciado: 'What time will they have the table?', opciones: ['6:45', '7:30', '9:00'], correcta: 0 },
      { tipo: 'hueco', enunciado: 'The caller’s surname is ______.', respuesta: 'martin' },
      { tipo: 'hueco', enunciado: 'One of the friends cannot eat ______.', respuesta: 'nuts' },
    ],
  },
];

/** Vocabulario para practicar pronunciación: [palabra, pista en español]. */
export const PRONUNCIACION: [string, string][] = [
  ['comfortable', 'cómodo'], ['vegetable', 'verdura'], ['Wednesday', 'miércoles'], ['February', 'febrero'], ['library', 'biblioteca'],
  ['sandwich', 'sándwich'], ['through', 'a través de'], ['thought', 'pensé / pensamiento'], ['enough', 'suficiente'], ['necessary', 'necesario'],
  ['schedule', 'horario'], ['photograph', 'fotografía'], ['environment', 'medio ambiente'], ['sixth', 'sexto'], ['clothes', 'ropa'],
  ['interesting', 'interesante'], ['literature', 'literatura'], ['rural', 'rural'], ['squirrel', 'ardilla'], ['recipe', 'receta'],
];

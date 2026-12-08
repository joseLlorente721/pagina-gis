import type { TreeCatalog } from "../domain/catalog";

// Opening catalog. The bot adds note cards in front of the star; those live in the data file.
//
// herName   What the page calls her. Leave "" and the page says "ti".
// yourName  How the last line is signed.
//
// A real photo: save it as public/images/us.jpg.
// It replaces the empty gold frame. Square-ish photos look best.
//
// Rewrite any sentence that does not sound like you. She will read all of it.
// {her} and {you} are replaced with the names above.

export const christmasSeed: TreeCatalog = {
  herName: "",
  yourName: "Jose",
  pageTitle: "Navidad",
  lede: "Gira el árbol. La estrella espera al final.",
  hint: "Arrástralo para girarlo. Las flechas pasan a la siguiente bola.",
  noun: "bola",
  sceneLabel: "Un árbol de Navidad. Arrástralo para girarlo.",
  finaleNote: "La estrella está encendida. Es la última.",
  waiting: "La estrella sigue esperando.",

  welcome: {
    kicker: "Navidad",
    title: "Elige una bola",
    paragraphs: [
      "Todas son para ti. Una carta, una pregunta, una foto, unas cuantas cosas pequeñas, y una estrella que no va primero.",
      "Arrastra el árbol para girarlo. Las bolas están colgadas alrededor. Toca la que queda al frente, o usa las flechas.",
    ],
  },

  // Order is the path the arrows follow: up the tree, then the star.
  ornaments: [
    {
      id: "december",
      label: "Diciembre",
      color: "gold",
      kind: "note",
      kicker: "Empieza aquí",
      title: "Nuestro diciembre",
      paragraphs: [
        "Bienvenida a nuestro pequeño diciembre. ❤️",
        "He preparado algo especial para ti. Durante los próximos días encontrarás pequeñas sorpresas, palabras, recuerdos y actividades que tienen algo en común: todas están hechas pensando en ti.",
        "No sé si podré regalarte todo lo bonito que mereces, pero quiero regalarte estos pequeños momentos.",
        "Así que abre una bolita cada día y déjate sorprender. Te quiero. 🎄",
      ],
    },
    {
      id: "letter",
      label: "Una carta",
      color: "ruby",
      kind: "letter",
      title: "Una carta",
      paragraphs: [
        "Si pudiera regalarte algo que no se agotara, te regalaría la certeza de lo especial que eres.",
        "Me gusta que existas, que tengas tu propia manera de ver el mundo, tus ocurrencias, tus gestos y esas pequeñas cosas que quizás ni siquiera notas, pero que hacen que seas tú.",
        "Ojalá pudieras verte alguna vez desde mis ojos, aunque fuera por un instante. Quizás entonces entenderías por qué me pareces alguien tan maravillosa.",
        "Hoy mi regalo son estas palabras, pero lo que realmente quiero regalarte es un recordatorio: eres la persona que quiero llenar de muchísimo amor el resto de mis días. ❤️",
      ],
    },
    {
      id: "round",
      label: "Romántica",
      color: "blush",
      kind: "round",
      kicker: "Tercera ronda",
      title: "Un poquito más romántica",
      questions: [
        {
          id: "personality",
          prompt: "¿Qué es lo que más me gusta de tu personalidad?",
          placeholder: "Lo que se nota cuando estás tú…",
        },
        {
          id: "together",
          prompt: "¿Qué es lo que más me gusta hacer cuando estamos juntos?",
          placeholder: "Un plan, un silencio, una costumbre…",
        },
        {
          id: "date",
          prompt: "Si pudiera organizar una cita perfecta contigo, ¿cómo la imaginarías?",
          placeholder: "El lugar, la hora, lo que haríamos…",
        },
        {
          id: "word",
          prompt: "¿Qué palabra utilizaría para describir lo que significas para mí?",
          placeholder: "Una sola palabra",
        },
        {
          id: "wish",
          prompt: "¿Qué es lo que más deseo que nunca nos falte?",
          placeholder: "Algo que quiero que siga aquí…",
        },
      ],
    },
    {
      id: "reasons",
      label: "Razones",
      color: "ruby",
      kind: "reasons",
      kicker: "Para ti",
      title: "Nueve razones",
      intro: "Hoy quiero regalarte nueve razones por las que eres alguien especial para mí.",
      items: [
        "Tus ojos.",
        "Tu manera de ser.",
        "Tus ocurrencias.",
        "La forma en que cuentas las cosas.",
        "Tu ternura.",
        "Tus pequeños gestos.",
        "Tu manera de mirar el mundo.",
        "Tu cara de enojada cuando hago algo estúpido.",
        "Simplemente, que seas tú.",
      ],
      note: "Hay muchísimas más, pero no me alcanzaría todo esto para contarte toditas.",
    },
    {
      id: "song",
      label: "Canción",
      color: "sapphire",
      kind: "song",
      kicker: "Dale play",
      title: "Cuando te pienso",
      track: "73SGUxXPloaU5CfeKkJf5D",
      paragraphs: [
        "Esta es una pequeña canción que me recuerda a ti. Siempre que quiero sentirte cerca, la escucho de vez en cuando y recuerdo todo lo que siento por ti.",
      ],
    },
    {
      id: "story",
      label: "Cuento",
      color: "gold",
      kind: "note",
      kicker: "Érase una vez",
      title: "La casita",
      paragraphs: [
        "Érase una mujer que vivía en una casita alejada de todo. Todos los días, al levantarse, se tomaba su Milo caliente. Le encantaba comer galletas en la mañana y escuchar música mientras hacía sus quehaceres.",
        "Afuera había nieve y frío. Era la víspera de Navidad, así que hizo sus arreglos navideños, se puso las botas y preparó comida para varias personas, aunque por esos lados no venía nadie desde hacía mucho tiempo. Le encantaba leer los libros viejos que le habían dejado sus papás.",
        "Un día llegó una helada fuerte. La madera de la casa crujía, el viento entraba por la chimenea y las ventanas parecían querer abrirse. Ella tenía mucho miedo.",
        "Entonces sonó un golpe en la puerta. Afuera había un hombre: había estado cortando árboles para conseguir leña, cargaba un gran saco y venía cansado y con frío. Ella, para ayudarlo, lo dejó pasar. Estaba congelándose, así que le acercó una manta y le dio de su Milo caliente.",
        "De repente, todas las ventanas se abrieron. El frío empezó a llevarse el calor de la casa. Todo salía disparado con el viento, el fuego se apagó enseguida y la nieve empezó a cubrir el suelo.",
        "El hombre, con las fuerzas que le quedaban, cerró las ventanas y las puertas para protegerla. Le devolvió la manta y el Milo, y gastó lo último que tenía en volver a encender la chimenea. Consiguió salvarla, pero el frío lo venció y se desmayó.",
        "Ella se preocupó. Lo abrazó para compartir su calor y lo cubrió con la manta, pero nada era suficiente. Se acercó y le dio un beso, como recompensa por haberla salvado.",
        "El hombre entreabrió los ojos, vio su rostro hermoso y sonrió. Le dio las gracias por haberle salvado la vida.",
        "Desde ese día prometió protegerla, vivir a su lado el resto de su vida y amarla con todo su corazón.",
      ],
    },
    {
      id: "moments",
      label: "Momentos",
      color: "sapphire",
      kind: "collage",
      kicker: "De los dos",
      title: "Un pedacito de tiempo",
      paragraphs: [
        "Aquí están algunas de mis fotos favoritas contigo.",
        "He seleccionado mis momentos favoritos y cada uno de tus humores, y de cada uno de ellos me enamoro más.",
        "Te quiero mucho, mi pastelito.",
      ],
    },
    {
      id: "memory",
      label: "Dos tazas",
      color: "emerald",
      kind: "note",
      image: "/images/cocoa.jpg",
      imageAlt: "Dos tazas de chocolate en el alféizar de una ventana, con nieve afuera",
      kicker: "Quedarnos",
      title: "La hora sin plan",
      paragraphs: [
        "Lo que guardo nunca es el plan. Es la hora de después, cuando seguimos ahí y ninguno de los dos ha empezado a irse.",
        "Si este invierno tiene una forma, quiero que se parezca a dos tazas y a ningún otro lugar donde estar.",
      ],
    },
    {
      id: "choice",
      label: "Tú eliges",
      color: "ice",
      kind: "choice",
      kicker: "Esta noche, si fuera nuestra",
      title: "Tú eliges",
      prompt: "Si el resto de la noche ya estuviera decidido, ¿cuál te quedarías?",
      options: [
        {
          id: "out",
          label: "Afuera. Aire frío, demasiadas luces.",
          reply: "Entonces salimos. Yo me quedo del lado de la calle donde pega el viento, para que tú no tengas que hacerlo.",
        },
        {
          id: "in",
          label: "Adentro. Una manta, una película, sin necesidad de argumento.",
          reply: "Entonces nos quedamos. Yo hago el chocolate, y tú eliges algo que ya hayamos visto.",
        },
      ],
    },
    {
      id: "night",
      label: "Las luces",
      color: "amber",
      kind: "note",
      image: "/images/lights.jpg",
      imageAlt: "Una calle nevada de noche, con hilos de luces cálidas y un árbol en la plaza",
      kicker: "Salir",
      title: "Un paseo que quiero",
      paragraphs: [
        "Una noche de este invierno quiero el frío y demasiadas luces. Una calle como esta, o cualquier calle, mientras tú seas la persona a mi lado.",
        "Podemos hablar todo el camino, o no. Con eso soy fácil de complacer.",
      ],
    },
    {
      id: "quiet",
      label: "El silencio",
      color: "blush",
      kind: "note",
      kicker: "Sin prisa",
      title: "El silencio bueno",
      paragraphs: [
        "Hay un silencio tuyo que no pide que yo lo llene. Me gusta quedarme ahí.",
        "Si una noche no tenemos nada que contar, eso también cuenta. Me quedo igual.",
      ],
    },
    {
      id: "morning",
      label: "Mañana",
      color: "sapphire",
      kind: "note",
      kicker: "Después",
      title: "Mañana también",
      paragraphs: [
        "La parte que más quiero no es la noche. Es la mañana de después, cuando seguimos en el mismo día.",
        "Quiero el café, la luz rara de la ventana, y que ninguno de los dos tenga que irse todavía.",
      ],
    },
    {
      id: "star",
      label: "La estrella",
      color: "gold",
      kind: "star",
      kicker: "Llegaste hasta aquí",
      title: "Feliz Navidad",
      lockedTitle: "La estrella tiene paciencia",
      lockedBody: "Todavía quedan bolas en el árbol. Se enciende cuando hayas pasado por las demás.",
      paragraphs: [
        "Abriste el árbol entero. Eso me gusta de ti. No dejas la última luz apagada.",
        "Así que aquí está, sin nada más colgando de ella.",
        "Te quiero. No he terminado de conocerte, y no quiero terminar.",
        "El año que viene quiero más horas que nunca estuvieron en el plan. Las voy a dejar libres para ti.",
      ],
      sign: "{you}",
    },
  ],
};

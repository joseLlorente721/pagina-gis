import type { GiftContent } from "./types";

// Birthday copy. Same rules as lib/content.ts: rewrite anything that does not sound like you.
// herName and yourName can differ from the Christmas page. Leave herName "" and it says "ti".
// A photo at public/images/us.jpg fills the frame here too.

export const cake: GiftContent = {
  herName: "",
  yourName: "Jose",
  pageTitle: "Cumpleaños",
  lede: "Gira el pastel. El deseo espera al final.",
  hint: "Arrástralo para girarlo. Las flechas pasan a la siguiente vela.",
  noun: "vela",
  sceneLabel: "Un pastel de cumpleaños. Arrástralo para girarlo.",
  finaleNote: "El deseo está encendido. Es el último.",
  waiting: "El deseo sigue esperando.",
  sky: "birthday",

  welcome: {
    kicker: "Cumpleaños",
    title: "Elige una vela",
    paragraphs: [
      "Todas son para ti. Una carta, una pregunta, una foto, unas cuantas cosas pequeñas, y un deseo que no va primero.",
      "Arrastra el pastel para girarlo. Las velas dan toda la vuelta. Toca la que queda al frente, o usa las flechas.",
    ],
  },

  ornaments: [
    {
      id: "letter",
      label: "Una carta",
      color: "ruby",
      kind: "letter",
      kicker: "Ábrela cuando quieras",
      title: "Una carta",
      paragraphs: [
        "{her},",
        "Te hice un pastel porque una fecha en el calendario es una forma pequeña de sostener un año entero de ti.",
        "Cada vela es algo que te habría dicho en voz alta, de una en una. Ninguna caduca. Tómate el camino largo alrededor.",
        "Me alegra que este cumpleaños te tenga a ti.",
      ],
      sign: "{you}",
    },
    {
      id: "things",
      label: "Cosas pequeñas",
      color: "blush",
      kind: "reveal",
      kicker: "De una en una",
      title: "Cosas pequeñas",
      intro: "No un discurso. Las cosas que noto porque son tuyas.",
      items: [
        "Haces que un día normal se sienta como si ya lo hubiéramos elegido.",
        "Me gusta el silencio que te da cuando estás feliz.",
        "Te acuerdas de cosas pequeñas que olvidé haberte contado.",
        "No hacer nada contigo es lo más fácil que hago.",
        "Eres valiente de una forma que no se anuncia.",
        "Te busco en un cuarto antes de buscar a nadie más.",
        "Eres mi persona favorita para no tener planes.",
      ],
    },
    {
      id: "question",
      label: "Una pregunta",
      color: "gold",
      kind: "questions",
      kicker: "Te toca",
      title: "Dos preguntas",
      note: "Lo que escribas se queda en este teléfono, en este navegador. No puedo verlo a menos que me lo enseñes.",
      questions: [
        {
          id: "year",
          prompt: "¿Qué es una cosa que quieres que este año tenga más?",
          placeholder: "Un lugar, una costumbre, un tipo de día…",
        },
        {
          id: "kept",
          prompt: "¿Qué es una cosa diminuta que hago y te gusta, y nunca me has dicho?",
          placeholder: "Sé honesta. Lo puedo aguantar.",
        },
      ],
    },
    {
      id: "photo",
      label: "Nosotros",
      color: "sapphire",
      kind: "photo",
      image: "/images/frame.jpg",
      imageAlt: "Un marco dorado vacío en un estante de madera",
      personalPhoto: "/images/us.jpg",
      personalAlt: "Una foto de nosotros",
      kicker: "Un marco",
      title: "Nosotros",
      caption: "Esta es mi favorita, incluso antes de decir por qué.",
      emptyCaption:
        "Dejé este marco vacío a propósito. Aquí va una foto de verdad de nosotros, y prefiero esperar una que inventarla.",
    },
    {
      id: "day",
      label: "Este día",
      color: "emerald",
      kind: "note",
      kicker: "Sin agenda",
      title: "El día en sí",
      paragraphs: [
        "No necesito que el cumpleaños sea impresionante. Necesito que sea tuyo, y quiero estar en él.",
        "Si el plan se desarma y al final seguimos juntos, eso cuenta. Eso cuenta más.",
      ],
    },
    {
      id: "choice",
      label: "Tú eliges",
      color: "ice",
      kind: "choice",
      kicker: "Si la noche es nuestra",
      title: "Tú eliges",
      prompt: "Si el resto de la noche ya estuviera decidido, ¿cuál te quedarías?",
      options: [
        {
          id: "out",
          label: "Afuera. Un lugar con luces, y ningún sitio al que tengamos que ir después.",
          reply: "Entonces salimos. Yo me quedo del lado ruidoso de la mesa, para que tú no tengas que hacerlo.",
        },
        {
          id: "in",
          label: "Adentro. Pastel, una manta, y nadie más a quien atender.",
          reply: "Entonces nos quedamos. Yo corto el pastel, y tú decides hasta qué hora podemos quedarnos.",
        },
      ],
    },
    {
      id: "next",
      label: "El siguiente",
      color: "amber",
      kind: "note",
      kicker: "Dentro de un año",
      title: "Deja espacio",
      paragraphs: [
        "Quiero que el año que viene tenga horas que nunca estuvieron en una lista. Las voy a dejar libres para ti.",
        "Dime cuando quieras una. Voy a decir que sí antes de preguntar qué es.",
      ],
    },
    {
      id: "wish",
      label: "El deseo",
      color: "gold",
      kind: "star",
      kicker: "Encendiste las demás",
      title: "Feliz cumpleaños",
      lockedTitle: "El deseo tiene paciencia",
      lockedBody: "Todavía quedan velas en el pastel. Se enciende cuando hayas pasado por las demás.",
      paragraphs: [
        "Diste toda la vuelta. Eso me gusta de ti. No dejas la última luz apagada.",
        "Así que aquí está, sin nada más encima.",
        "Te quiero. No he terminado de conocerte, y no quiero terminar.",
        "Pide un deseo si quieres uno. Yo ya tengo el mío.",
      ],
      sign: "{you}",
    },
  ],
};

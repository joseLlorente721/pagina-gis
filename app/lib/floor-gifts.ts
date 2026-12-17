export type FloorGift = {
  id: string;
  opens: string;
  size: "small" | "large";
  tone: "berry" | "pine" | "gold";
  label: string;
  kicker: string;
  title: string;
  kind: "coupon" | "note" | "unwrap";
  paragraphs: string[];
};

export const floorGifts: FloorGift[] = [
  {
    id: "date",
    opens: "2026-12-18",
    size: "small",
    tone: "berry",
    label: "18",
    kicker: "Un cupón",
    title: "Una cita",
    kind: "coupon",
    paragraphs: [
      "Este cupón vale una cita. El día, la hora y el plan los eliges tú.",
      "Lo puedes cobrar cuando quieras.",
    ],
  },
  {
    id: "detail",
    opens: "2026-12-21",
    size: "small",
    tone: "pine",
    label: "21",
    kicker: "Debajo del árbol",
    title: "Un detalle",
    kind: "note",
    paragraphs: ["Un abrazo largo, de esos que no se sueltan pronto. Es tuyo cuando lo pidas."],
  },
  {
    id: "christmas",
    opens: "2026-12-24",
    size: "large",
    tone: "gold",
    label: "24",
    kicker: "Para ti",
    title: "¡Feliz Navidad! 🎄❤️",
    kind: "unwrap",
    paragraphs: [
      "Hoy quiero desearte una noche llena de tranquilidad, alegría, abrazos sinceros y momentos que te hagan feliz.",
      "Ojalá la vida te regale muchísimas razones para sonreír, sueños que se hagan realidad y personas que sepan cuidar ese corazón tan bonito que tienes.",
      "Gracias por ser parte de mi vida y por permitirme compartir contigo pequeños pedacitos de ella.",
      "Que nunca te falte la magia, ni siquiera cuando termine diciembre.",
      "Tengo un regalo preparado para ti.",
    ],
  },
];

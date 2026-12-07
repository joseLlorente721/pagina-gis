"use client";

import CakeScene from "./CakeScene";
import Gift from "./Gift";
import { cake } from "../lib/birthday";

export default function Birthday() {
  return <Gift content={cake} Scene={CakeScene} storagePrefix="cake" />;
}

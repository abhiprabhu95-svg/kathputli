/* Mirchi and Jamun: proportions from their design sheets, in units (Mirchi 1.55 tall, Jamun 2.3) */
window.CAST = {
  mirchi: { K: 5.72e-4, torso: { y: 0.30 }, head: { y: 0.58 }, scarf: { y: 0.56, px: 0.44, py: 0.3, s: 0.95 }, arm: { s: 0.68, x: 0.165, y: 0.83 }, hand: { s: 0.56, py: 0.86, grip: 0.55 }, leg: { s: 0.56, x: 0.11, y: 0.40, stand: 0.15, px: 0.36, ankle: 0.8 }, tail: { s: 1.25, x: 0.06, y: 0.4 } },
  jamun: { K: 8.76e-4, torso: { y: 0.26 }, head: { y: 1.10 }, scarf: { y: 1.06, px: 0.5, py: 0.3, s: 0.9 }, arm: { s: 0.62, x: 0.37, y: 1.18, fat: 1.05 }, hand: { s: 0.62, py: 0.82, grip: 0.5 }, leg: { s: 0.62, x: 0.25, y: 0.56, stand: 0.28, px: 0.46, ankle: 0.8 } },
  textures(img, tex, who) { const o = {}; for (const k in tex) if (k.startsWith(who + "_")) o[k.slice(who.length + 1)] = tex[k]; return o; },
  files() { const o = {}, F = [..."ABCDEFGH"].map((m) => "mouth" + m).concat(["Blink", "Happy", "Wow", "Sly"].map((e) => "eyes" + e), ["torso", "scarf", "arm", "armRoot", "leg", "handRest", "handOpen", "handReach", "handFist"]);
    for (const w of ["mirchi", "jamun"]) for (const f of F.concat(w === "mirchi" ? ["tail", "pupils", "handPoint", "handPointBack", "handFlat", "handSide"] : ["handHip", "handHold", "handLift"])) o[w + "_" + f] = `${w}_${f}.webp`; return o; },
};

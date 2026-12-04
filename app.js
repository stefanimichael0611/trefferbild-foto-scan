
/* ===================== Hilfsfunktionen: Richtung & Icon-Generierung ===================== */

const RICHTUNGEN8 = ["N","NE","E","SE","S","SW","W","NW"];
const DIR_VEC = { N:[0,-1], NE:[1,-1], E:[1,0], SE:[1,1], S:[0,1], SW:[-1,1], W:[-1,0], NW:[-1,-1] };
const DEUTSCH = {N:"oben",NE:"rechts oben",E:"rechts",SE:"rechts unten",S:"unten",SW:"links unten",W:"links",NW:"links oben", "": "ohne Richtung", null:"ohne Richtung"};

// Pseudozufall mit festem Seed, damit ein Muster immer gleich aussieht
function seededRand(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return function() {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

// Erzeugt ein SVG einer Punktwolke für ein Muster: richtung (8 Himmelsrichtungen oder "" = zentral),
// streuung: "eng" | "mittel" | "weit", typ: "technik" | "lage" | "streuung"
function patternSvg(richtung, streuung, typ, seed, renderSize) {
  renderSize = renderSize || 72;
  const size = 96, cx = size/2, cy = size/2, ringR = 34;
  const rnd = seededRand(seed || 1);
  const n = 9;
  const pts = [];
  const vec = DIR_VEC[richtung] || [0,0];
  const vlen = Math.hypot(vec[0], vec[1]) || 1;
  const ux = vec[0]/vlen, uy = vec[1]/vlen;

  let offsetMag, spread;
  if (typ === "lage") { offsetMag = 16; spread = 5; }
  else if (typ === "streuung") { offsetMag = 0; spread = 20; }
  else { offsetMag = richtung ? 12 : 0; spread = 9; }
  if (streuung === "eng") spread *= 0.55;
  if (streuung === "weit") spread *= 1.7;

  for (let i=0;i<n;i++) {
    const baseX = cx + ux*offsetMag;
    const baseY = cy + uy*offsetMag;
    const ang = rnd()*Math.PI*2;
    const rad = rnd()*spread;
    pts.push([baseX + Math.cos(ang)*rad, baseY + Math.sin(ang)*rad]);
  }

  const circles = pts.map(p => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="3.1" fill="#1d7a4c" fill-opacity="0.82"/>`).join("");
  return `<svg width="${renderSize}" height="${renderSize}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg">
    <circle cx="${cx}" cy="${cy}" r="${ringR}" fill="none" stroke="#cfccc3" stroke-width="1.5"/>
    <circle cx="${cx}" cy="${cy}" r="${ringR*0.42}" fill="none" stroke="#e4e2dc" stroke-width="1.2"/>
    <circle cx="${cx}" cy="${cy}" r="1.6" fill="#9c9a92"/>
    ${circles}
  </svg>`;
}

// Fest gezeichnetes Muster: Treffer linear wie an einer Perlenschnur verteilt,
// von 12 Uhr (Ringwert ca. 8,9) bis 6 Uhr (Ringwert ca. 8,2), plus 2 gute Zehner.
function patternSvgPerlenschnur(renderSize) {
  renderSize = renderSize || 72;
  const size = 96, cx = 48, cy = 48, ringR = 34;
  const yTop = cy - ringR*0.55;
  const yBottom = cy + ringR*0.92;
  const jitter = [1.2, -1.0, 1.4, -0.6, 0.8, -1.3, 0.5, -0.9];
  const n = jitter.length;
  const linie = jitter.map((j,i) => {
    const t = i/(n-1);
    const y = yTop + t*(yBottom-yTop);
    return [cx+j, y];
  });
  const zehner = [[cx+3.0, cy-1.5], [cx-2.0, cy+2.5]];
  const circles = linie.map(p => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="3.1" fill="#1d7a4c" fill-opacity="0.82"/>`).join("")
    + zehner.map(p => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="3.1" fill="#0f5733" fill-opacity="0.92"/>`).join("");
  return `<svg width="${renderSize}" height="${renderSize}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg">
    <circle cx="${cx}" cy="${cy}" r="${ringR}" fill="none" stroke="#cfccc3" stroke-width="1.5"/>
    <circle cx="${cx}" cy="${cy}" r="${ringR*0.42}" fill="none" stroke="#e4e2dc" stroke-width="1.2"/>
    <circle cx="${cx}" cy="${cy}" r="1.6" fill="#9c9a92"/>
    ${circles}
  </svg>`;
}

// Fest gezeichnetes Muster: Haupthäufung unten links, dazu 2 Ausreißer deutlich
// weiter oben (Richtung Zentrum/9,2er-Bereich).
function patternSvgLinksUntenAusreisser(renderSize) {
  renderSize = renderSize || 72;
  const size = 96, cx = 48, cy = 48, ringR = 34;
  const punkte = [
    [49.6, 56.5], [41.6, 58.3], [48.1, 53.1], [30.0, 50.8],
    [31.4, 48.9], [48.1, 60.5], [37.3, 57.6],
    [40.1, 27.5], [42.5, 29.0]
  ];
  const circles = punkte.map(p => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="3.1" fill="#1d7a4c" fill-opacity="0.82"/>`).join("");
  return `<svg width="${renderSize}" height="${renderSize}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg">
    <circle cx="${cx}" cy="${cy}" r="${ringR}" fill="none" stroke="#cfccc3" stroke-width="1.5"/>
    <circle cx="${cx}" cy="${cy}" r="${ringR*0.42}" fill="none" stroke="#e4e2dc" stroke-width="1.2"/>
    <circle cx="${cx}" cy="${cy}" r="1.6" fill="#9c9a92"/>
    ${circles}
  </svg>`;
}

// Fest gezeichnetes Muster: Treffer wandern vom Zentrum grob in eine Uhrzeiten-Richtung,
// mit leichtem Jitter quer zur Richtung (keine exakte Linie), plus 1-2 gute Zehner nahe der Mitte.
const UHR_RICHTUNGEN = {
  "2uhr":   { winkel: 2,   ursachen: "Die Treffer wandern vom Zentrum grob Richtung 2 Uhr (rechts oben), ohne exakt auf einer Linie zu liegen. Das deutet auf ein Zusammenspiel aus einer leicht nach oben drückenden Ursache (Mittelfinger/Griff) und einer seitlichen Komponente nach rechts (zu weit durchgesteckter Abzugsfinger, zu viel Finger am Abzug) hin.", merksatz: "Hoch und rechts zusammen: Griff UND Finger prüfen, nicht nur einen davon." },
  "4-30uhr":{ winkel: 4.5, ursachen: "Die Treffer wandern vom Zentrum grob Richtung 4:30 Uhr (rechts unten), ohne exakt auf einer Linie zu liegen. Das spricht für ein Zusammenspiel aus Spannungsverlust zum Ende des Abzugswegs (Finger drückt abrupt bzw. Griff lässt leicht nach) und zu viel Finger am Abzug (Zug nach rechts).", merksatz: "Stoß statt Ziehen plus zu viel Finger = tief rechts." },
  "10uhr":  { winkel: 10,  ursachen: "Die Treffer wandern vom Zentrum grob Richtung 10 Uhr (links oben), ohne exakt auf einer Linie zu liegen. Das deutet auf ein Zusammenspiel aus Mittelfinger-/Griffdruck (Höhe) und zu wenig Finger am Abzug (Zug nach links) hin.", merksatz: "Zu wenig Finger plus Griffdruck = hoch links." },
  "7uhr":   { winkel: 7,   ursachen: "Die Treffer wandern vom Zentrum grob Richtung 7 Uhr (links unten), ohne exakt auf einer Linie zu liegen. Klassisch bei zu wenig Finger am Abzug kombiniert mit nachlassender Griffspannung oder abruptem Auslösen nach dem Gedanken „jetzt!“.", merksatz: "Zu wenig Finger plus Zug nach unten = tief links." },
};

function patternSvgUhrRichtung(key, renderSize) {
  renderSize = renderSize || 72;
  const def = UHR_RICHTUNGEN[key];
  const size = 96, cx = 48, cy = 48, ringR = 34;
  const angle = def.winkel / 12 * 2 * Math.PI; // 0 = 12 Uhr, im Uhrzeigersinn
  const dx = Math.sin(angle), dy = -Math.cos(angle);
  // Senkrecht zur Richtung, für den Quer-Jitter
  const px = -dy, py = dx;
  const abstaende = [0.30, 0.42, 0.55, 0.68, 0.80, 0.92];
  const querJitter = [0.6, -0.9, 0.4, -0.5, 0.8, -0.3];
  const punkte = abstaende.map((a, i) => {
    const r = ringR * a;
    const x = cx + dx*r + px*querJitter[i];
    const y = cy + dy*r + py*querJitter[i];
    return [x, y];
  });
  const zehner = [[cx+1.5, cy-1.8], [cx-1.8, cy+1.2]];
  const circles = punkte.map(p => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="3.1" fill="#1d7a4c" fill-opacity="0.82"/>`).join("")
    + zehner.map(p => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="3.1" fill="#0f5733" fill-opacity="0.92"/>`).join("");
  return `<svg width="${renderSize}" height="${renderSize}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg">
    <circle cx="${cx}" cy="${cy}" r="${ringR}" fill="none" stroke="#cfccc3" stroke-width="1.5"/>
    <circle cx="${cx}" cy="${cy}" r="${ringR*0.42}" fill="none" stroke="#e4e2dc" stroke-width="1.2"/>
    <circle cx="${cx}" cy="${cy}" r="1.6" fill="#9c9a92"/>
    ${circles}
  </svg>`;
}

function patternVisual(p, size) {
  size = size || 72;
  if (p && p.photo) {
    return `<img src="${p.photo}" alt="${escapeHtml(p.name||"")}" width="${size}" height="${size}" style="width:${size}px;height:${size}px;border-radius:50%;object-fit:cover;display:block;margin:0 auto;border:1px solid var(--border);">`;
  }
  if (p && p.customSvg === "perlenschnur") {
    return patternSvgPerlenschnur(size);
  }
  if (p && p.customSvg === "links_unten_ausreisser") {
    return patternSvgLinksUntenAusreisser(size);
  }
  if (p && p.customSvg && p.customSvg.indexOf("richtung:") === 0) {
    return patternSvgUhrRichtung(p.customSvg.slice("richtung:".length), size);
  }
  return patternSvg(p.richtung, p.streuung, p.typ, p.seed, size);
}

/* ===================== Startbibliothek: 10 m Luftpistole Auflage ===================== */

const PATTERN_PHOTOS = {
  hoch: "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAoHBwgHBgoICAgLCgoLDhgQDg0NDh0VFhEYIx8lJCIfIiEmKzcvJik0KSEiMEExNDk7Pj4+JS5ESUM8SDc9Pjv/2wBDAQoLCw4NDhwQEBw7KCIoOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozv/wAARCADcANwDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwDZudFv5LmcjSWkDSM6yecijk5Iwc+pFVr3w5qd2yMYbWDCFN0t0MqDz8uF4z3614pJquoS/wCsv7l/96Zj/Wq7SyOfndm+pJoburMiUFLc931PR4p9SF295piGOQyRySXjIysQM8D3BqOY6aL0X1xrfh5LlUKLIZWYqCCCAPMA7mvCs1ueFfCl/wCK9S+zWi7IUwZ7hh8sS/1PoKB8p7JbyWGq3vk6V4isppPJQOkcQmJ2KF3dcAcCjVb208PeWdV8Ui1aTlEW0QsffGCce9YOteINF+Gml/2HoMSTamwzKz4O0/3pD3Povb+fkt/f3ep3kl5e3D3E8py8jnJP+fSmxcp65L4w8Gp5fl+ItQUpEsZ8m2+/tzgnKdee2Kibx74Ui6atr8uP7uF/wryCilcfKj19fip4atY0it7bViqKFGdmT16kknPJqKT4vaSB8mmai/8AvXCr/KvJqKLsdkenyfF60B/daBIfd7wjPfnA96rSfFx2+54fth/v3DtXnNFF2OyPQG+L2rKoWDS9PiUdBhzj9aryfFnxG33Y7BPpAT/M1xFFK7CyOuk+KHil+l3An+7bJ/UVWf4ieK5DzrEi/wC5Gi/yFc1RRcLI3JPGvieX72uXv4S4/lVSTxDrU3+t1e+f63D/AONZ1AoAnkvLqX/WXMz/AO9IT/Woic9TTaWkMnsr660+6S6s7iSCZDlXjbBFeh6T480vxDaDSPGFtEQ/C3QXC59TjlD/ALQ4rzWlFO4mrnZeLPh9d6EjX+nO17ppG7evLxr6nHUf7Q/SuPrqvB/jy98OOtrcbrvTWOGgJ5j9Smen06GtzxR4JstW0/8A4SPwiVmgkBaW1jH5lB2I7p+VO1wvbc85oopakoK7fwXefZ9ImT/p4J/8dWuJrV0q7NvbOoOMvn9BQDMGlpKsWFjc6lfQ2VpEZZ53CIg7k0yTQ8MeGr3xRq6WFoNq/emmI+WJO5P9B3r0rxT4k0/4eaMnhrw4FF+VzJLwTFkffb1c9h2/Kpr65sfhR4OSysyk2s3gzvI+83dz/sr0A7n8a8cnnlup5J55GllkYs7ucliepJqthbjZJHmlaWR2d3JZmY5LE9STTaKKkYUtT2llPevthTOOrHgCtaPw4uP3twxP+wv+NAGFRW5L4c4/c3HPo6/4Vk3NpPaSbJkKk9D2P0NAyGiiigAooooAXNFJS0gCij60tABRRRQAUtFFACiug8J+LL3wtqHnQEy20hHn25OA49R6MOxrnxThQOx6T4w8K2XiDTP+Et8MASLIC9zbouCcfeYL2YfxD8RXm1dL4L8XXHhXVNx3SWMxAuIQe395f9ofqOK1/iF4St7ZU8S6Jtk0y8wziP7sbN0Yf7LfoeKe+pK00OEpysQODimU4dOtSUVa9a+Hei2nhfw7ceMtZGxmjJgU9Vj6ZH+0x4Ht9a4bwR4cbxN4lt7NlP2ZP3tyw7IOo/HgfjXTfFrxKt1qEfh6xIW1sMeaE6GTGAv0UcfUmrXchnF+INcu/EWsz6neN88p+VAeI1HRR7AVmUUUhi1La273dzHAn3nOM+nvUVbXhiIPeTSEcpHx+JoA3be1jtYFhiXCr+vuak21KFpdvtTERbaiubSK7hMMq5U/mD6irW2jbQBw13bPZ3LwSdVPB9R2NQV0Pie3G2C4A5yUY/qP61z1IYUUUUDClpKKAHUUUtIBKWgClxQFhKKWigYU4UlKKQC13/w48TQgv4W1jbLp99lIhJ0Rm6r7Bv0P1rgKUEqwIJBHcdRQnYGrmz4t8NzeF9dlsJNzwt89vKf40PT8R0P0rFFeqnb8Svh8ScNrek/nJx/JwP8AvoV5Tj1/WqYk+h6v4SjTwN8NbrxFOgF5eqHiB6nPEa/nlq8jmlknmeaVy8kjFmY9WJ5Jr0n4xawhvLLw/bYWGzjEkir0DEYUfgv868zpslBS0UlIYtbfhaULfyxHrJHx9QaxKmtbh7S6juI/vRtn6+1AHfbaXFMtbiK8tknhbKOPxB9DUwFUIbikIqQCjbn/AApCuYHighbCJe7S5/IGuWrX8RX63d8I4mzHACoI7nuazrSzur+4W3s7eW4mf7scSFmP4CkUiGiu70r4P+Jr8K90INPQ9pn3P/3yuf1rbHwd0u0H/Ey8VRxt6BET/wBCanZiujyml716r/wqbw7N8tt4uRn7DMTfoGqlf/BXWIYzJp+pWl4vYMDET+PI/WizDmR5wKWtHV/DusaBLs1TT5rbJwHZco30YcH86z6llIKMUoopDDFJinUUAJS0UUDFHWigUUAdH4F8RHw54mguXci1mPk3A/2Cev4HB/Otzxv8P9T/AOEnuLjRrPzrS6xMNvRGOdw/MZ/GuBr3TwD4ss77wnbLqF6kVza5t33nlwuNrf8AfJH5VUbbMiV90eJeINUfW9fvdSfrcTM4HovYflis+ikoAWkopaACikpaALunapcabKXhIKN96NujV01r4m06ZR5rNbv3DDI/MVxlLQB3T69pca7jeK3sikmsTVPEr3KNBZq0UbDDO33mH9KwMkd69B+HHgeDVg/iDXAqaTa5ZVkOFmK9ST/cHf16etPVhoiDwV8NLzxGi6jqLtY6X94ORh5h/s56D/aP4ZruH8SaB4Ttm0/wvp8TsOGn52sfUt95/wCVY+ueM5/Eu6308NDpYbZDGq4acDjcR2Hov5+2YmjajINwtWA/2iF/mafoS/MTV9b1fW9wvNUu1jP/ACygk8pB+A/rmuTvPD8uS9q5mY/wMPmP09a61dHvfOWN4HjB6uRlQPqK27WzhtYwsS892PU0WuK9jyT7DdjINrICDggp0q3Ya3rGjShrK/u7R17JIyj8uhrv9e09XiN4i4dOJMfxD1/Cudlt4rhNkqBx79qTVirm5o3xduWj+xeJrGLUbV/ld0QB8e6n5W/SrWr/AA90bxLp7az4Iuo27vZlsLn0GeUb2PHvXnWo6c1jICCWif7rHt7GptC1/UfD2oLfadOYpBwynlZF/usO4pX7jt1RSuLea1ne3uIniliYq8brhlPoRTK9d1Cx0v4raA2qaYiW2vWigSwk/f8ARSe4P8LduhryWWKSCV4ZUaOSNirIwwVI4IIpNWKTuMopaKQxKKWkoAUUtFFABShyowCRSUUCKtFFFWSFFFFIApaSloAKKSloA1/C2gTeJfENrpcRKiVsyuB9yMcs35friu/+Jet4ktfAmgII4IFRZ1Q9TjKp9APmPv8ASnfDCCHw54O1jxfcoCwVo4c9wvYfVyo/CuZ8HpJf6hf6vdMZJ3bBc9SzElj/AJ9apCZ3Oj6TBpNhDDEA0ixgNJ3Y4/QVeNNt3823jb/Zwfwp5GRmrMmyaBQIy3rVe6s12mSEYI5ZR39xVy3jaRFVB9T6VZ8mCL/WSZb0oEc3JGssLxnkMpBrjQMV6dIuhRk+dmAAZZssAB9awdR8C77Y3uhXa3sJ5EZYFj/usOD9Dg1LRaZxd1bC6tZISPvDg+h7VyX1rtwrK+1gVYHBBGCDXFSkefJjpvP86zZrE0/DmvXfhvWYdSsz80Zw8ZPEqHqp+v8APBrt/iXotpqum2vjbRhut7tVF0AOQTwGPvn5T7gV5pXpvwp1CHVLLU/B+oHdb3cLSRA9s8OB+jfgaa7BLueZ0tWNQsptM1G5sLgYltpWif6g4qCoKExSYpaKYCCnUlLQAlFLSUAVaKKKsgKKKKACiiikAUtJWhpOjXWrzlIAFjX78rfdX/6/tQB6T41J0P4QaDpCAK135bSD1+XzG/8AHmFYHgNgdNu48/MJgSPYr/8AWNd346sLTUE0qC6hEiW0bBFLEDoo5x9KxtE03TLK6ZEtUiWcBSVJHI6d60tqRfQv2VyIW8uQ4Rj19DWoIzIyonVjgVQu9LeJS8JLqOqnqP8AGrXhnfNfmMsSiRlgPQ5A/rTINWRktVW2iPzYyTUGPxrLn1Qm7lYRZIcgHd6Hin/2vGYWad1t1QEsxPAHrmmKxjeLL4CYWcXUqpkP8hWVo2tXmiXYntX+Un95ET8sg9CP69ar314l/ey3KupV2+XDA8dv0qsJUYlYgZnHVIvmI+vYfjWbZrGLeiR2PjWC2v8Aw4fFemodwT/SEA59Mn3BwD6jFeNg1634M1SOLTtY0vX5re3s76LEKbt5UkFWztz7H8K8uu9LvbFd88BEeceYpDIfxHFRzxlszoeHrU1ecGl5plbNbXhHUzo/izTL4NhY7hQ/+4x2t+hNYgpwbb8w6jmkZndfF3ThY+OJJkHy3kKTfVh8rf8AoNcRXpnxlXzf+EfvcfNNasD/AOOt/U15jTluKOw6ikzRSKClFJmigBaKKKAKtFSXMJt7mWFusblT+BxUdWQFFFFABRRRQA+GJ55khjGXkYKo9Sa9SsNPi0vT47SEcIPmb+83c1wHhdFfxJZAjIEhP5AmvSyOOaqJMje8UjzIbCcdGQjP4A1zuM10d2PtvhC3mHLWxAP4fKf0IrnwKohGlZartQRXWSBwJByfxrR0k28Wtq0MqMtzGwVVYZ3DB6fTmudxxWdrd9LpFtb6tb/6+xuY5U9+cEfQgkUbBYv6zqGn6Ne3MV7dxxPHIf3ecv6j5Rz0rgvEXiqTVwbW2Uw2gPOfvSfX0HtXcfETw9H4s0m28a+H188PCPtUSDLbR3x6r0I9ADXk1Q2WkaGj6Z/aNy29jHbxDdK4HOOwHuf8T2rpxsSIQwxrFCv3Y16D3Pqfc1V0qEW+i26gEGcmZ/fkqv6D9TVmvKxNVylyrZH3uSYGFKgq0l70vwQopUdkJ2nGRgjqCPQjvSUVynvNJqzMbWtKjij+3Wi7IiwWWIf8syehH+yf0PHcVi9Qa7i2jinnFvcAmGf91IAcfKeP04P4VWXwNdQ+J9OtIybi0ubpI/Mxygzkhh9Aea9XDzdSOu6PgM5wccLX9z4Zar9UdF8Y/wB1beG7Y/ejtWJ/JB/SvMM133xl1Bbrxmlqh+WztlQj0ZiWP6EVwGa6JbnjR2HZoptLUlC0ZpM0UAOFFIKWgDR8ZWn2Hxjq9uBgJdyYHsTkfzrFrsPitbfZviDqBxxMI5R+KD+orj60e5mtgooopDCiiigC3pd39g1S2uu0UgY/Tv8ApXrAKuoZSGVhkEdxXjldl4T8URxxJpuoSBFXiGZugH90/wBDVJkyR6d4bmSVLnTJvuTKWXP0wf0wfwrEnt5LW4kt5R88bbT7+9SQSvbzxzxH5kIZT2Nbms2qanZR6taLkhcSoOuB/UfyqzM50LzXNeOrtYtKitQfnnk3Y/2V/wDrkVv32oWumWpuLuURr2H8TewHevMta1SfV9Qe6lUov3Y07KvYVMmVFGx4L8dah4Ouz5Q+0WUrZmtmOAT/AHlPZvfv3rt5tO+G3jpvtdtfjRb+Tl4yViy3urfKfqpFeQ0ZqLl2PSdd0aLQbqHT4LpbuKOBNky4w/XPQkdazKy/Dl2s1u+nMcSKxkh/2uPmX68Aj8a1K8jER5aj8z9GyivGthIWeq0fyFooorA9UltEaS8hRerSKB+delaEm26mv24jhJIP16/p/OuM8NabNc3i3CpnaSsQ9X9foBz+VdtqLx2NlHpsJycZkb1//Wa9TBQai5PqfC8R4iM68aUfsrX5niHiue5uvFWpz3f+ukuXY+wz8v4YxWTXQeOlVfFM5X+KOMn67a54V0vc8BPQXNFJRSGOzRmm0UAPzSk02iiwHf8AxrttnimzuQOJ7JfzVmH+FedV7N8Z9Ge60PT9YiyRZsYZR6Kx4P5jH414zVvchbBRRRSGFFFFAAPpRRRQBo2Gv6ppqhLa8dYx/A3zL+RrtfBHj3VYNU/0+OObTm4nCptKnswx1Pt6V53HG8sixxqWdzhQO5r1HR9Ag0yyjidVklUZYkcbu+KauTKyNXxR4PikJ17RlF1bTDeyqS5QeqZ/h9h0rkCobhlB9iK7vTNWuNKk/d4eEnLRE4H1Hoa0rjSdG8SIZLYrDcHloyuOfp/UVVjO55Fe6Jb3SFoVEMvYj7p+ormZopIJWilUq6nBBr1TVvCeqaY5ZbaSeD+/EN+PrjmuK8S2g2Jc42up2ODwcdqlotM59HaNw6MVZSCGBwQa6nSNZj1W6itL4iG4lbaLgD5WJ6bh2JPcflXK1PaWd3ezCOztpp5M8LChY/pWU4RmrSR2YbFVsNPnpOx6M3hu+Vsbrcj183H8+at2PhndMqzyecx6Qw55+rH+n51teFtE8R3mkq+uWZs2iH+skYb5F9SvY+ucVtfarPTYitggmkYcy9R+Y6/QVEcJTTud9XiDGzjyppeaQkMMGg2oYqjXLrtRF6KPQe3qe9ZLuzs80r8nLOx/U0XNxt33N3MFHVnkbaP1rgfFvjKO6gfTdLcmJ+Jp+m8f3V9vU966tEjwryk7vc5rX9QGqa5dXi/ckk+T/dHA/QVn0lFZmwuaM0lFADs0U2igLjs0tNzW/ofg3W/ENk15p1qZYVkMZb/aABP8xQO59C3djbazos+nXWDDdo0Z/EZBHuOv4V8yavplxo2rXOm3S7ZraQo3vjofoRz+Ne76tq9xbfDm31y0OZrVba6A/vDKhgfqCRXLfFHRbfxBodn410gb0aJRcbRzs7MfdT8p/D0rR6mSPJaKKKgsKKKKACiiigDb8NW6m7W4cZCyKo9uea9OYYY15voePsHHUSHP6V6DY3S3lmkwPOMMPQ96pGciUjNIMqQykgg8EHpVqGxubgBo4iVP8THAqY6NdgZBiJ9A/wD9aqIJbTxDqVthfNWZR0Eoyfz61Tv/AIiadHbSPq/h6K5CHaygo+TnH8S02S3lt32yxshPTPQ/jXnfjO8UXT2iHJMhd8dvQUnoVHVnXj4meCYzui8FoH658mEf0qK5+Ns8UbR6PoFraDsXfP8A46oUV5bRU3ZpZG/rvjjxF4iDJqGpSGA/8sIv3cf/AHyOv45rIgv721GLe7nhHokhUfpVeikMmuLy5uzm4uJZj6yOW/nUVJRSAWikooAWikooAWikpaAJIIZLmeOCFDJLIwREHVmJwB+dfRWk3mh+ANFsdBvNRit50hEkgz99mJ3N+YI+gFeb/CbQITd3HivUyI7DSlZkduhkAyT/AMBHP1IrkPFGvS+JfEN3qswIEr4jQ/wIOFX8v1zVLTUl66HremA6l8FpYvvMNMkXHuhP+Fcp8KfFUME0vhfVSr2N/kRCT7quRgqfZv512Hw5H2nwdd2Dc7JrmDHseR/OvCDuik4JVkPUdQRTvomCW6Oi8c+EpvCWvPbYZrSbL2sh/iT0PuOh/wDr1zdezaBqVj8UfCL6Bq0ipq9om6OYj5jjgSD19GFeTaxpF7oepzadfwmKeFsMOxHYg9wexpNdRp9ClRRRSGFFFFAGroVyEla3Y4EnK/WvSvB2lybGv5z+5biOI9HI/iP07V5HCjPMiJwzMAPrXv1oEtbWK26CFAgP0GKqJnPQ0FdW78+9PJAHbFVQVPRh+dI0iL/ED7CtTIknaIxFXUOvcHpXiHi/RbjRtak82Rpo7gmSOVurDPIPuK9kdy59B2Fcr8Q7Jbnwy1xj57WRXB9idp/mPyqJalQdmeT0UUtZm4UUUUAFFFFABRRRQAUUUUAFaOg6Ld+IdYt9MslzLO2Nx6Ivdj7Ac1QjjeWRY40Z3chVVRkknoAK9fsre2+Evg97+7WOTxFqS7Yojz5f+z9F4LepwKaE2Z/xK1i00DRbXwJorYigRTeOOpPUKfcn5j+Ary6pbm4mu7mS5uJGlmlYu7sclmPJJqKkCVj3P4ZSeXd6zan+C8R8ezJ/9avGtdt/smv6hb4x5V1ImPoxr1zwTJ5HjTV4RwJYIpR+DEf1rzj4h24tvHurxgYBuC4/4EA39aI6wTB6TaMTTdRu9J1CG/spmhuIG3I69j/hXsM0ek/F/wANCWEx2mvWacg9j6H1Qnoex/XxWrukavfaFqUWoadO0M8R4I6EdwR3B9KaYNEeo6beaTfy2N9A8FxC210Ycj/Ee9Vq9qVvD/xf0YI5Sw162TjHJH/xSfqP5+T694e1Lw3qLWOp25ikHKsOVkH95T3FDQJmbRRRSGS2sogu4pSMiN1Y/gc17yHWQB1OVcbgfY814DXqfgTxDHqWmJpszgXdqu1QTzJGOhHuOh/CrizOorq51mKMcUdKUVZkFc748uFg8JXSkjMrJGvudwP8ga6OvK/HviKPVr9LG0cPa2pOXHSR+5HsOg/GpexUVdnJ0UUVmbhRRRQAUUdaKACiiigApQCTgDJNPggluZkggjeWWRgqIi5LH0A716x4f8KaV8PdLXxN4tKtfdbazGGKN2AH8T+/RfrTsJuwzwl4bsfAejf8Jf4pXbdY/wBDtD99SRxx/fP/AI6OTz0888SeIr7xPrEupXzfM3yxxqfliQdFHt/PrU/izxZqHi7VDeXrhI0yILdT8sS+g9T6nvWLFDJM4SKNpGJwAqkk/lQCXVk2nafdarfw2NlC01xO4REXuf8AD3r6A8OfD3Q9F0aK0u7C1v7n70080e7LHqFz0UdB+feqXw38DL4YsPt99GDqtynzZ58hD/APf1/Ku2NUkS2eWeHZfK8fWzZwLqxdfqRhv6Vy3xdtxD46lkA4nt4pP0x/St/TmKeLPD7jqxdD9NrVn/GdFGvadJj5msgCfoxrKl/DNKn8Q85oooqhE1peXNhdR3VpM8E8TbkkQ4KmvWtD8d6D4405NB8aQRR3B4iuvuqzeoP8Dfoa8fopp2E1c7nxj8LdV8OF7uxDajpo+bzY1y8Y/wBpR29xx9K4avSfhZ4y1qLW7XQXufPsZcgJMCxj/wB05yPp0rqPif4H0EaHda7b2v2W8jIJMBCpJn+8uMflina+qFe2jPDqkgnltp0ngkaOVDlXU4INR0oqSjudL+JlxEgj1S0FwQP9bEQrH6jof0rUf4m6SEylleM/odoH55rlvDnhyz1d1W4lnUH/AJ5so/mDXp+kfB3wxNEJJpL+Q+hmUD9FFUmzNxieZ67471LWImtoVFnbNwyRklnHoW9PYYrmK+ik+Ffg205Gk+cfWWeRv61eg8G+GLbmLw/p4I6FoQx/XNPlbDmS2PmfFWYNNv7n/UWVxL/uRM38hX1DDp9jbYEFlbRD/pnCq/yFWNzDgMQPY0cgc5802/grxPdY8nQL8g9zAy/zrRg+F3jGf/mEGIess0a/1r6FPOM0lPlFzs8Nh+DXiiXHmSWEI/2py38ga0oPgfqDY8/W7SP/AK5xO/8APFewZp1HKhc7PLrf4HWY/wCPjXZ39fLtlX+bGtCD4L+G4uZrrUZsesir/Ja9AzSE80+VBzMw/D/gnw/4Zna502zIuGG3zpXMjqPQE9Pwq5f+G9E1S6+1ahplvdzAbQ04L4HoATgD6CtHNJmiwrspQaDotr/x76RYRY/u2yD+lXUSOIYiREH+woH8qyLnV54YdYZY4s2CBo8g/McZ55/lin2V/cX/AIbtr1mEU84XLRqMLl8ZAbPb1oA1CabmsjTr26u5NHklmOLqCXzUCgKzDo3TIP449qc+rTrDbuEjJlj3HIPXcR6+1Az/2Q==",
  tief_rechts: "data:image/jpeg;base64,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",
  hoch_links: "data:image/jpeg;base64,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",
  hoch_rechts: "data:image/jpeg;base64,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",
  links: "data:image/jpeg;base64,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",
  zentriert: "data:image/jpeg;base64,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",
  ausreisser: "data:image/jpeg;base64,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",
  eng_referenz: "data:image/jpeg;base64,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",
  streuung: "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAoHBwgHBgoICAgLCgoLDhgQDg0NDh0VFhEYIx8lJCIfIiEmKzcvJik0KSEiMEExNDk7Pj4+JS5ESUM8SDc9Pjv/2wBDAQoLCw4NDhwQEBw7KCIoOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozv/wAARCADcANwDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwDzfRtLu9b1BbWBmA6ySZOEX1rtNc1e38KaYmlaZ/x9FfvE5MYP8Tf7R7VLi18D+HRgLJezdP8Apo//AMSP89a89uJpbq4e4nkMksjFnY9Saq/KrdQ3GNNMzlmlkLE5JLnJNJ50uf8AWv8A99mkxRjnmsyrC+fMP+W0n/fZo+0Tj/ltL/32abijFMVh/wBpuP8AnvL/AN/D/jR9quf+fib/AL+N/jTMUmKAsS/a7of8vM//AH9b/Gj7bd/8/c//AH9b/GosUmOaLhYmF/eD/l8uP+/rf40v2+9/5/Lj/v63+NQYoxRcCf8AtC+/5/bj/v8AN/jR/aN9/wA/tz/3+b/GoMUYouBP/aN//wA/tz/3+b/Gj+0b/wD5/rn/AL/N/jUPNJigRP8A2lf/APP9c/8Af5v8aP7Rvv8An9uf+/zf41BRimBP/aF9j/j9uf8Av83+NJ/aF7/z+XH/AH+b/GoMUYoAn/tC8P8Ay+XH/f1v8aQ314et3P8A9/W/xqDFGKLhYkN5dHrdT/8Af1v8aPtVyR/x8Tf9/D/jUVFADzcT/wDPeX/vs1o6H4hu9EvxOrNLE3EsTMcOP6H0NZVGCKdwsejeIdFh8T6Ums6NIWn252qceaB1Ujsw/wA9q86LODgs4I6gk1u+FPEj6Df7ZSzWUxHnIOdv+2PcfqK7LVfA+m61enUYbpoROoY+UAVcn+IfXitLc+q3M78mj2OL1zVpda1J7qTKp92JP7i9vx7ms3FPxSEVzt31NrDcUlPxSYoAbikxTsUYp3AbijFOxSYouA3HFJinmjFADcUmKdijFADcUuKdijGaBWGYoxTsYoxQA3FJT6SmA2kI96canis3cZc7B+tAFU0VofYou+4n1zTGsFP3HI9jzTAo4pDUkkbxNtcYP86ZQAh9KSlpDQAldFo/jfVNG09bKJYZokJKeapJUHsPbr+dc7SU02thNJmgKDS0hrMsTFGKWjigBpFGKdSUANoxTqSgBtGKdijFAhuKMU6igBMUUtFADTRSmjigBuKSrNtZT3jERJwOrHgCtKDw8HdFkuGJY4+Rf8apJsTaM+ztwR5zjP8AdH9at4roH8PQBAsM0iY4G4Aj+lZd3p1xZ8yKCh6OvIP+FVytE3uUiKTFSEUmKAIZYVlQo34H0rKkRo3KN1BraxWfqUeGST1GDSGUTRQaQ0AJRQaSgDSoNIDRnmoLELEHFKDkUhwaKAF/CkozRQAUUlLQAlFBNdV4V8C3evBLu6LW1gejAfPL/uj09z+Gaai5OyE2lqzm7Szub64W3tLeSeZuiRrk112mfDHVLoB7+4iswf4FHmP+nA/Ot2+8UeHvB8DadotqlxcLw4jb5Qf9t+rH2H6Vxeq+Mdc1bcs168UR/wCWMH7tf05P4mtLQjvqZ3lLY68+BvCWlj/iZ6kWbuJrpY/0HNNNl8NUO0zWpI7ieU/yrzY43biMnuaMmj2i6RHyPuelDw78P9Q+W2voY2PA8u9Kn8mqnqPwztoY1ns9VYxseEkQNu+jL/hXAdeozXU6A09np6PFK6GQlsBuMdBx0pqUZboTjJbMuTaZNp8YRoNkS8Aryv5/40loB9ri/wB6te114/cvIwynjeg/mKkn0q3uNl3p7qCDu2g/K3+BquVPYi7W5FjimvGrqyOoZWGCD0IqUggkMMEdjSYq7COV1KwNlcbVyYn5Qn+X4VSIrqdYtxNp0hx80Xzj+v6VzJFZSVmaRd0R4qlqmPJj/wB7+lX6y9VlzKkQP3Bk/U1IygTSUZpCaQwpM0GkoA0AaXNMzS5qCx1Jmm5pc0CFzRmm5ozQA6gmm5rX8MaKdd1dIJNy2sY33DjqF9B7noPz7U0ruwN21N/wN4NXVf8AibamuLCMkxo3AmI6k/7A/X6U/wAYePGvS2maNKYrNfleZPlaX2X0T+f0rb8R6uGt/wCx7ZEitlUJJGg4Cjon09a5r7NbldvkRY9NgrdrlXLEyWruzks0Zro7jRbScExr5L+qdPyrBurWazm8uZcd1I6MPasHFo1TTIxRnFNzRmkMdmuwsVX+zrbb08pf5Vxua6vRJxPpcYzzESh/p+lVDcmWxcIqW1u5rKXfC3X7yno31pmKQitTM6FXh1K386L5XHDKeqn39qg2kEqRgjrWVa3MlncCaI9OCvZh6VvXJSazF7bqXAGSo647/iK1TuZtWKN0o+yT56eW38jXG44FdDrGtWtvpchJcNINijb69f0rjZdZAGIYjn1c/wBKzm0XFMt3VwltEXfk/wAK+prAkdpHZ2OWY5Jp000kz75GLNUeazbLEPvRnnpRmkoGJRRSGgC6TzRnikzR1qChc0ZpuaXNAC5ozSUH60gFGSQByScAV6jo1knhrwx5hUfaJQHY/wB5z0H4V5/4btBf+I7K2Iypk3N9AMn+VegeJrjdPDbKflRd7D3PT9K3pK15Gc3sjEYl2LMSWY5JPc0CjFGKdhBUF7aJe2zRPgHqjf3TU9XdL0uXUpTz5cKffk9PYe/8qLX0A8/8qUzeSI2aXJXYoJJP0rVi8J+Ip03x6JelT3MRH867g+JdM0FWh0LT4HuCT5l24++fr1P6Cs+Txrr8j7heqmeyxJj+Vckq1GDs3f0PZo5RjK0eayivM4u90rUtN/4/rC5th6yxFR+fSptEvWtLvDf6mTAc9h6H8K7i08e6kqmK/igvIWGGBQKcfyP4im3/AIb0vxDZPf8Ah7bBcIMva/dBPpj+E+hHBq6c4VPgevY5sVgMThVerHTutUA092UESIQRkEcg1FJZzxjO3cB/drn9P1u80ljbuheNCQYZOCh74Pb6Vuw+KdNkXMhlhb0ZM/qK6E4vc85pkeM1p6FctHc/ZDysx+Uf7X/16xtR1/TAjSW/mSyj+FU2hvxNcre6/e3UqNG3kLGwdFQ9CDkEnvRzKL0DlbRq+P7G403XltpFCwGMSQ46YPX8QRiuWzXqPjtE8R+A9P8AEMSjzIgrvjsr/K4/BgK8sNTUVmODuhc0lFJUlhSGlJptAgooooAs5pc02jNSXcdmikzRQFxaKTNJmgR13w3tPtHiC4nxn7Nasw+pIH+NbGqS+dqlw/beVH0HH9KT4Qxq13qrnn93Ev4Et/hVZJ47sNPGcq7t9Qcng1vH4EZP4mLijFO24pSOelAxscTzSpDGMs7BV+pq/wCI70WFumiWjYVVBnYdWzzj+p/AVL4dhWXWELdI1L/0/rXNXlw13ez3LHJlkZvzNcuLqOFOy6nu5FhY1sQ5yWkfzZDRRRXjn3IVZ07ULjTL1Lq3bDr1B6MO4PtVaimm07omcIzi4yV0ze8a2EF5aW3iSxXCXACzj0bsT78EH6CuMrvdCA1HwlrGmPzsQyxj0OM/zUfnXB9QDXtxlzwU+5+bYuh9WxE6PZ6enQTFZ9ynlzEDoeRWjiqV+MMh9jTOc9I8BsNa+HmraO/zGLzFUHsGXcv/AI8DXlmTj8K9K+DcubzVLcnho4nx9GI/rXnl/H5GoXMQ/gmdfyYitJaxRnH4mivSUucjFJWZoBpKKKBBRRRQBP3opuaXJqShc0ZpKO2aAFzRmk5pKAPSPg84N7qkeeTHEcf8CI/rXH22oyaPqdzC4LRec6uncEMRke9bnwqvBb+LWgJx9ptnUfVcMP5GsbxnZmw8YanBjCmcyL9G+YfzrX7CM/ts6S2uYLyMSW8qyL3x1H1HapcV57HLJE4eJ2Rh/Epwaurrmpqu0XsmPfBP8qSmVynpfhkE6sUAJMkTKOO/FcgyFGKMMFTg1m6H4hutN8RWOpz3EsqwSguGbPyHhuPoTXW+LNOFjrTzQ4a1vP38Djowbk4/E/qK5MYuaCkuh9Hw9VUK06b+0tPl/wAOYlFFFeWfZBRRRSA6jwZ8sGrORx9n2/jhq4R43iby5FKOvBUjBBr0XS7c6Z4YJcbZr5t2D1C9v0yfxrJ1fSl1C3LouLhB8h/vD0Ne9RptUYpn5vmleNTG1JR22+7Q46s++fM+0fwirs8qwRlmHPQD1NZTMWYsxyScmhnGejfBpSdZ1F+wgQH8X/8ArVwerHdrF6w6G4kI/wC+jXo/wiiFppGs6o/CKVXPsilj/MV5dI5lkaRurksfx5q38CM18bG0UUcVBYlFFFABRRRQBLQTSUE1JQUuaSigBaKKTPNMDR0DUjo+v2OodreZWb/d6N+hNdn8XNMCahZaxEMxXEflOw/vLyp/FT+ledZr1nQynjr4bS6S7A31kAiFuu5eY2/EfL+daQ1TiZz0akeT5ozSyI8UjRyIUdGKsrDlSOCKbWZYtd94S16y1nSk8La3KIWQ/wCgXbfwH+4f6fl6VwFGaPJlQnKElOLs0d5qujX2i3JhvISoz8sg5R/of8mqFP8ADnj3VbRY9LvPL1Gxf5RHcjcy/Rv8c10f9p+FJzum0SaJu4jfj9GFccsFd3g/vPqKHEUVG1eDv3RzNdHovhzER1TWMW1jENwWTgyenHXH6ntUi+ItEsBu0zQ180dJJznH8zWTf6pqWvXKieQvz8ka8Ivvj+prSlg4xd5u/kc+Nz+VWDhQjy36vf5GveeI7O9uPMLuqjhEKHgfhUb38hXNtaSuT0L/ACD/ABqO00+K1UYG6Tu5H8vSrmK9LV7nyuh5vr0FzFq0xuIypkO8AdAD6fjmszNdZ4uI/tOLHUQjP5mqnhnQB4g8QW1oVIhDeZcMO0Y6/n0/Gudr3rI2T0uduVPhf4MFXGy4v06dDmU/0QV5PmvQ/i5raXOqW2i25Aisl3yBem9hwPwXH5153VT3t2JhtfuFFB68UVBYUUUUAFFFFAElFJRSKCig0lAC/WjtRRQIK3fB3iN/DOvR3Z3G2kHl3KDuh7j3HWsGjNNOzugauekfEzwur48UaWBJbTqGufL5Az0kHseM+/1rzgHBrv8A4e+NYrFf7A1llbT5srE8nKxk9Vb/AGD+lVfHXgCbQZH1HTUabTGOSBy1vnsfVfQ/nWklzLmRnF2fKziaKSjNZGg+OQxSpIvVSCK6yN1liWRDlXAIrkM1paVqYtj5E5/dE8N/cP8AhTTsJm+RWxo1uFhacj5nOB7AVkAhlDKQQehB4NdJYIBYwAf3Aa2itTOT0JcUuM8UuOcAVz/iDXVijaxs23zP8runO0eg9Satuxmk2YGtXX2/WJpI8su4Rx4GcgcDH1NeiaNZw+APCU2pXyA39wATHnnd/BH+HU/j6VU8IeEodDtz4g1/bC8S7445OkA/vN/teg7fXpyvizxNN4k1LzAGjtIcrBEew7sfc/8A1qhe77z3Lfve6tjndTmlu7qS8ncvLM5aRj3Y81Tq5cDMJ9sVUIxj3rFmolFFFABRRRQAUlLRQBI42uw9CaSn3S7buZfSRh+pqKkMWkoooAWikooAXNJRmkzTAUV3fg34jS6QiaZrAa60/G1XxueEen+0vt/+quDopptO6JaTVmer658ONL8QW39reFLuBBJ83khv3Ln2P8B9jx9K821TRdT0WcwalZS2z9i6/K30PQ/hT9H1/U9BuftGm3ckDH7wByr/AO8p4Neg6b8W7S7g+y+ItKV0bhnhUOh+qN/Q1fuy8iPej5nltFetnTvhfr53wXMFnI3ZJWtz/wB8t8tNb4WeGJvnt9flCHp++if9eKPZvoP2i6nltve3Nr/qZSo/u9R+VdFZeML2OzWMwQMU43HI/rXYD4ZeErQB7zXpSv8AtXMUYpyy/DLw2N0LwXc69wGuWP5/KKFCS62E5xfS5zlnH4o8U/u7SJo7c8NIo8uMD3bqfwzXV2Gg6B4EtV1HVbhZ7zHyMV5z6Rp6+5/SsvVfihPJGYdHs1t0xhZpsMwHso4H61xF5e3V/ctcXc8k8zdXkbJquaMfNitKXkjY8T+LLzxHOFb9xZxnMUCn/wAeY9z/AC7VgYooOAOTgetZttu7NEklZEN02IsepqpUk0nmPkdBwKjqRhRRRQAUUUUAJRS0lAFvU12ardr6TuP/AB41WNXtcTbr+oqO11J/6EaoUPcFsKaKOlJmkMKM0ZopgFFFFAgooooAKKKM9qACj8B+VFFABx6D8qKKKAJIp2j46r6Gp1uYz1yv4VUooAtm6jHTcfwqCWdpeOi+gqOkoAWiiigAopKWgBKKKKAClpKWgD0f4neE/KkPiCxTMUhxdKv8LdA/0PQ+/wBa84r1zSPE8MXizV/DGrbXtZ7qRYDJ90Fjyh9jnj3rifG3hGbwxqWYgz2E5JgkP8P+wfcfqK1qRT95EQdtGczSUtJWJoFLSUtMAooooEFFJRQAtJRRQAtFJS0AHeiiigApKKKAFpKKKACiiigAoopaAEoNFFABUsVtPMu6KCSRQcZVCRn8K1vC/he98UakLe3HlwR4M85Hyxr/AFJ7CvdtH0q00HTY9P0+Mxwx9zyznuzHuTWkKbkZzqKJ8/a1dXF5q9xeXGBPM+5yowN3qPr1/GvSPCPiSy8Y6Q3hnxBh7gptjdjgzAdCD2cfrWD4W8PWHiXxS1jqAkMQtDL+7badwIA5/Gu5j+E/huKRZYnv43Q5VluMEH1BxTgne6HO2x5R4p8LXnhfUjb3ALwPkwTgcSD+hHcVh19IajolnrGmnTNRVrmIgDe5G8EdGBHRveubb4QeGsf66/H/AG2X/wCJonTs9BRndanidLXsknwk8OqcCfUP+/y//E1Xf4U6AOlzqH/f1P8A4mp5GVzI8iozXqsnwu0Nel1f/wDfxP8A4mqknw40dOl1ff8Afaf/ABNLlY+ZHmtFegSeAtKQcXF5/wB9p/8AE1Sl8HadH0nufxZf/iaVgucZRXUTeGLKMZEs/wCLL/hVKTRbdDxJL+Y/wosMxKWr0thFH0Z/xI/wqq8QUnBNICOkpcUhoAKKKKACiigjBoAKDSkdKQ8GgAzxRRRQAEYPNbXhfwxe+KNSFtbDZCmDPOwysS/1J7DvWOihnAPcgV9G6Jo9loWmRWNhF5cSqGJPLOxHLMe5rSnDmZnUnyoXRtGstC02OwsIvLiTkk/edu7Me5NX6UUYrsWmiOR6n//Z",
};

function buildStartSchema() {
  const mk = (id, name, richtung, streuung, typ, ursachen, merksatz, tipps, sicherheit, seed, photoKey, customSvg) => ({
    id, name, richtung, streuung, typ, ursachen, merksatz, tipps, sicherheit, seed,
    photo: photoKey ? (PATTERN_PHOTOS[photoKey] || null) : null,
    customSvg: customSvg || null
  });

  return {
    id: "schema_" + Date.now(),
    name: "10 m Luftpistole Auflage",
    leitsaetze: [
      "Höhe kommt meist vom Griff – Seite meist vom Abzug.",
      "Der Mittelfinger bleibt konstant – der Abzugsfinger arbeitet allein.",
      "Das Trefferbild zeigt fast immer, welcher Finger zuletzt aktiv wurde.",
      "Nicht auslösen – nur weiterführen. Der Schuss darf kommen, nicht gemacht werden.",
      "Nur ein Technikpunkt pro Serie."
    ],
    patterns: [
      mk("p_oben", "Eng, Häufung oben", "N", "mittel", "technik",
        "Mittelfinger drückt beim Abziehen stärker, Griff wird im letzten Moment fester, Handballen drückt, Züngel zu tief, Schuss wird „gemacht“.",
        "Unten mehr Druck = oben steigt die Mündung.",
        ["mittelfinger","weich","ansagen"], 3, 11),
      mk("p_unten", "Eng, Häufung unten", "S", "mittel", "technik",
        "Griffspannung fällt kurz ab, Finger zieht nach unten, Handgelenk verliert Spannung, Abzug wird abrupt beendet, Nachhalten fehlt.",
        "Spannungsverlust unten zieht den Schuss nach unten.",
        ["nachhalten","mittelfinger","weich"], 3, 12),
      mk("p_rechts", "Eng, Häufung rechts", "E", "mittel", "technik",
        "Zu weit durchgesteckter Abzugsfinger (zu viel Finger am Abzug), ein schräger Zug am Züngel oder ein Mitdrücken der Hand/des Daumens, Züngel zu weit innen.",
        "Zu viel Finger = Druck nach rechts.",
        ["fingerposition","trocken","ansagen"], 3, 13),
      mk("p_links", "Eng, Häufung links", "W", "mittel", "technik",
        "Zu wenig Finger am Abzug, nur die Fingerkuppe arbeitet, Finger drückt seitlich, Züngel zu weit außen.",
        "Zu wenig Finger = Zug nach links.",
        ["fingerposition","trocken","ansagen"], 3, 14),
      mk("p_ro", "Eng, Häufung rechts oben", "NE", "mittel", "technik",
        "Mittelfinger drückt stärker und zu viel Finger am Abzug; Finger zieht schräg nach rechts.",
        "Hebel innen + Griffdruck = hoch rechts.",
        ["mittelfinger","fingerposition","weich"], 2, 15),
      mk("p_lo", "Eng, Häufung links oben", "NW", "mittel", "technik",
        "Mittelfinger drückt stärker und Fingerkuppe drückt seitlich; auch Daumen drückt seitlich.",
        "Mittelfinger + Fingerkuppe = hoch links.",
        ["mittelfinger","fingerposition","weich"], 2, 16),
      mk("p_ru", "Eng, Häufung rechts unten", "SE", "mittel", "technik",
        "Zu viel Finger, Finger zieht nach unten innen, Griffspannung instabil; klassisch auch abruptes Auslösen („jetzt!“).",
        "Zu viel Finger + Zug nach unten = tief rechts.",
        ["weich","fingerposition","ansagen"], 3, 17),
      mk("p_lu", "Eng, Häufung links unten", "SW", "mittel", "technik",
        "Finger drückt abrupt, Griffspannung fällt leicht ab, Abziehen wird kurz gestoßen.",
        "Stoß statt Ziehen = tief links.",
        ["weich","nachhalten","ansagen"], 2, 18),
      mk("p_rund", "Rund gestreut, keine klare Richtung", "", "weit", "streuung",
        "Spricht eher für Konstanz, Atmung, Zielvorgang oder Konzentration als für einen einzelnen Fingerfehler.",
        "Rundum-Streuung ist selten ein Finger – meist Kopf oder Kondition.",
        ["weisseScheibe","konstanz","ansagen"], 3, 20),
      mk("p_perlenschnur", "Perlenschnur von oben nach unten (8,9 bis 8,2) mit 2 Zehnern", "", "mittel", "technik",
        "Die Treffer wandern gleichmäßig von oben (knapp 8,9) nach unten (knapp 8,2), mit zwei guten Zehnern dazwischen. Das spricht eher gegen einen festen Einzelfehler und eher für eine sich über die Serie verändernde Größe – z. B. langsam nachlassende oder zunehmende Anpressung der Haltehand, ein sich lösender Auflagepunkt oder eine Ermüdung, die sich erst nach einigen guten Schüssen zeigt.",
        "Wenn die Treffer wandern statt zu streuen, verändert sich etwas über die Serie – nicht bei jedem Schuss neu.",
        ["auflage","konstanz","nachhalten"], 3, 22, null, "perlenschnur"),
      mk("p_richtung_2uhr", "Von der Mitte Richtung 2 Uhr gestreut", "NE", "mittel", "technik",
        UHR_RICHTUNGEN["2uhr"].ursachen,
        UHR_RICHTUNGEN["2uhr"].merksatz,
        ["mittelfinger","fingerposition","ansagen"], 3, 25, null, "richtung:2uhr"),
      mk("p_richtung_4_30uhr", "Von der Mitte Richtung 4:30 Uhr gestreut", "SE", "mittel", "technik",
        UHR_RICHTUNGEN["4-30uhr"].ursachen,
        UHR_RICHTUNGEN["4-30uhr"].merksatz,
        ["weich","fingerposition","nachhalten"], 3, 26, null, "richtung:4-30uhr"),
      mk("p_richtung_10uhr", "Von der Mitte Richtung 10 Uhr gestreut", "NW", "mittel", "technik",
        UHR_RICHTUNGEN["10uhr"].ursachen,
        UHR_RICHTUNGEN["10uhr"].merksatz,
        ["mittelfinger","fingerposition","weich"], 3, 27, null, "richtung:10uhr"),
      mk("p_richtung_7uhr", "Von der Mitte Richtung 7 Uhr gestreut", "SW", "mittel", "technik",
        UHR_RICHTUNGEN["7uhr"].ursachen,
        UHR_RICHTUNGEN["7uhr"].merksatz,
        ["fingerposition","weich","ansagen"], 3, 28, null, "richtung:7uhr"),
      mk("p_einbruch", "Nur 1 Zehner, Rest verteilt in 8/9", "", "weit", "ausreisser",
        "Die Technik beherrschst du – ein Zehner beweist das –, aber Konzentration oder Ablauf halten nicht über die ganze Serie. Typisch bei nachlassendem Fokus, Ermüdung oder wenn jeder Schuss neu „gesucht“ statt routiniert abgerufen wird.",
        "Ein Zehner zeigt: die Technik kann es. Die Serie zeigt: die Konstanz fehlt noch.",
        ["konstanz","ansagen","weich"], 2, 23),
      mk("p_chaos", "Weit gestreut über 8–10, kein Muster erkennbar", "", "weit", "streuung",
        "Keine erkennbare Richtung oder Häufung – spricht gegen einen einzelnen Technikfehler und eher für einen noch nicht gefestigten, jedes Mal leicht anderen Bewegungsablauf (fehlende Routine) oder für Konzentration/Tagesform.",
        "Kein Muster ist auch ein Befund: Erst Routine aufbauen, dann Feinheiten justieren.",
        ["trocken","weisseScheibe","konstanz"], 2, 24),
      mk("p_lu_ausreisser", "Eng, Häufung links unten mit 2 Ausreißern nach oben", "SW", "mittel", "technik",
        "Die meisten Treffer liegen eng unten links (Finger drückt abrupt, Griffspannung fällt leicht ab, Abziehen wird kurz gestoßen), zwei Treffer liegen jedoch deutlich weiter oben Richtung Zentrum – das spricht für 2 vereinzelte Aussetzer (kurzer Konzentrations- oder Ablaufaussetzer) statt für einen durchgängigen Fehler.",
        "Die Hauptgruppe zeigt die Technikursache, die 2 Ausreißer sind eher ein Ereignis.",
        ["weich","nachhalten","ansagen"], 2, 25, null, "links_unten_ausreisser"),
      mk("p_weit_keine_richtung", "Weit gestreut, keine klare Richtung erkennbar", "", "weit", "streuung",
        "Spricht eher für Konstanz, Atmung, Zielvorgang oder Konzentration als für einen einzelnen Fingerfehler.",
        "Weite Streuung ohne Richtung ist selten ein Finger – meist Kopf oder Kondition.",
        ["weisseScheibe","konstanz","ansagen"], 3, 7)
    ],
    uebungen: {
      trocken: {titel: "Trockentraining Abzug", text: "10–20 Trockenabzüge. Ziel: Korn bleibt beim Brechen völlig ruhig. Bei Höhenfehlern auf konstanten Mittelfinger achten, bei Seitenfehlern auf Fingerposition."},
      weich: {titel: "„Länger weich“ – nicht auslösen, nur weiterführen", text: "Nach dem Druckpunkt gleichmäßig weiterziehen, ohne Beschleunigung am Ende. Vom Schuss überraschen lassen. Bricht er nach 8–10 s nicht: absetzen, neu beginnen."},
      ansagen: {titel: "Schuss ansagen", text: "Direkt nach jedem Schuss, vor dem Blick auf den Monitor, die Lage ansagen. Stimmt sie, war das Zielbild verantwortlich; liegt der Treffer woanders, entstand der Fehler beim Auslösen."},
      mittelfinger: {titel: "Mittelfinger-Kontrolle", text: "Eine Serie lang nur darauf achten, dass der Mittelfinger trägt, aber nicht mitarbeitet, und der Griff im letzten Gramm nicht fester wird."},
      fingerposition: {titel: "Fingerposition am Züngel", text: "Kontaktpunkt zwischen Fingerkuppe und erstem Gelenk, Finger „fällt ans Züngel“, zieht gerade nach hinten."},
      nachhalten: {titel: "Nachhalten", text: "Nach dem Schuss 1–2 s weiter zielen und den Abzug hinten halten."},
      weisseScheibe: {titel: "Weiße Scheibe / Rückseite", text: "Einige Schüsse ohne Spiegel schießen. Ohne Zielzwang wird der Abzug ruhiger."},
      konstanz: {titel: "Konstanz über die Serie", text: "Vor den letzten Schüssen absetzen, Griff neu fühlen, Ablauf neu setzen. Bei Einbruch am Serienende."},
      visier_pruefen: {titel: "Visier erst nach 2–3 Serien nachstellen", text: "Erst wenn dieselbe Verlagerung über mehrere Serien stabil bleibt, das Visier korrigieren – nie nach einer einzelnen Serie."},
      auflage: {titel: "Auflage- und Griffkontrolle", text: "Auflagepunkt an der Waffe markieren und bei jedem Schuss exakt dort auflegen. Anpressdruck bewusst gleich halten – lieber leicht und konstant als mal fest, mal locker. 10 Schuss nur mit diesem Fokus, danach die Höhenstreuung mit vorherigen Serien vergleichen."}
    },
    gefuehle: [
      "Abzug kam abrupt", "Habe bewusst ausgelöst (\"jetzt!\")", "Korn hat gewackelt",
      "Griff wurde fester", "Habe nachgehalten", "Fühlte sich ruhig/weich an", "Unsicher / weiß nicht"
    ]
  };
}

function build25mSchema() {
  const mk = (id, name, richtung, streuung, typ, ursachen, merksatz, tipps, sicherheit, seed) => ({
    id, name, richtung, streuung, typ, ursachen, merksatz, tipps, sicherheit, seed, photo: null
  });
  return {
    id: "schema_" + (Date.now()+1),
    name: "25 m Sportpistole Auflage",
    leitsaetze: [
      "Höhe kommt meist vom Griff/Haltung – Seite meist vom Abzug.",
      "Erst Gruppenform ansehen (eng oder gestreut), dann erst auf Einzelschüsse schauen.",
      "Visier erst nach mehreren Serien mit gleicher Verlagerung korrigieren, nie nach einer einzelnen."
    ],
    patterns: [
      mk("p25_oben", "Eng, Häufung oben", "N", "mittel", "technik",
        "Griff wird im Moment des Auslösens fester, Handgelenk kippt leicht nach vorn, Abzugsfinger drückt zu spät durch.",
        "Fester Griff im letzten Moment zieht nach oben.",
        ["trocken","weich","ansagen"], 2, 31),
      mk("p25_unten", "Eng, Häufung unten", "S", "mittel", "technik",
        "Griffspannung lässt nach, Handgelenk gibt nach, Abzug wird abrupt beendet statt durchgezogen.",
        "Nachlassende Spannung zieht nach unten.",
        ["nachhalten","weich","trocken"], 2, 32),
      mk("p25_rechts", "Eng, Häufung rechts", "E", "mittel", "technik",
        "Zu weit durchgesteckter Abzugsfinger (zu viel Finger am Abzug), Finger zieht schräg statt gerade nach hinten.",
        "Zu viel Finger = Druck zur Seite.",
        ["fingerposition","trocken","ansagen"], 2, 33),
      mk("p25_links", "Eng, Häufung links", "W", "mittel", "technik",
        "Zu wenig Finger am Abzug, Fingerkuppe drückt seitlich statt gerade nach hinten.",
        "Zu wenig Finger = Zug zur Seite.",
        ["fingerposition","trocken","ansagen"], 2, 34),
      mk("p25_ro", "Eng, Häufung rechts oben", "NE", "mittel", "technik",
        "Kombination aus festerem Griff und zu viel Finger am Abzug.",
        "Griff + viel Finger = diagonal nach rechts oben.",
        ["trocken","fingerposition","weich"], 2, 35),
      mk("p25_lo", "Eng, Häufung links oben", "NW", "mittel", "technik",
        "Kombination aus festerem Griff und zu wenig Finger am Abzug.",
        "Griff + wenig Finger = diagonal nach links oben.",
        ["trocken","fingerposition","weich"], 2, 36),
      mk("p25_ru", "Eng, Häufung rechts unten", "SE", "mittel", "technik",
        "Griffspannung fällt ab bei gleichzeitig zu viel Finger am Abzug.",
        "Spannungsverlust + viel Finger = diagonal nach unten rechts.",
        ["weich","fingerposition","nachhalten"], 2, 37),
      mk("p25_lu", "Eng, Häufung links unten", "SW", "mittel", "technik",
        "Abzug wird kurz gestoßen statt durchgezogen, dabei Finger zu wenig im Kontakt.",
        "Stoß statt Ziehen = diagonal nach unten.",
        ["weich","nachhalten","fingerposition"], 2, 38),
      mk("p25_lage", "Eng gruppiert, aber insgesamt verschoben", "NE", "eng", "lage",
        "Die Gruppe selbst ist eng – spricht für eine Visierfrage, nicht für einen Technikfehler. Erst nach mehreren Serien mit gleicher Verlagerung das Visier korrigieren.",
        "Enge Gruppe, falscher Ort = Visier, nicht Technik.",
        ["visier_pruefen","weich"], 3, 39),
      mk("p25_rund", "Rund gestreut, keine klare Richtung", "", "weit", "streuung",
        "Spricht eher für Konzentration, Haltung über die Serie, Zeitdruck (Präzision/Duell) oder Ermüdung als für einen einzelnen Technikfehler.",
        "Rundum-Streuung ist selten ein Finger – meist Kopf, Zeit oder Kondition.",
        ["weisseScheibe","konstanz","ansagen"], 2, 40),
      mk("p25_gut", "Gute Treffer mit 1–2 Ausreißern", "", "eng", "ausreisser",
        "Grundtechnik passt, einzelne Ausreißer deuten eher auf kurzen Konzentrationsaussetzer oder Zeitdruck als auf ein systematisches Problem.",
        "Ein Ausreißer ist ein Ereignis, kein Muster.",
        ["ansagen","konstanz"], 2, 41)
    ],
    uebungen: {
      trocken: {titel: "Trockentraining Abzug", text: "10–20 Trockenabzüge. Ziel: Korn bleibt beim Brechen ruhig, Griff bleibt bis zum Schuss konstant."},
      weich: {titel: "Weich durchziehen, nicht auslösen", text: "Nach dem Druckpunkt gleichmäßig weiterziehen statt den Schuss aktiv zu machen. Besonders unter Zeitdruck (Duell/Präzision) bewusst üben."},
      ansagen: {titel: "Schuss ansagen", text: "Direkt nach jedem Schuss die erwartete Lage ansagen, dann erst auf den Monitor schauen. Zeigt, ob der Fehler beim Zielen oder beim Auslösen entstand."},
      fingerposition: {titel: "Fingerposition am Abzug", text: "Kontaktpunkt zwischen Fingerkuppe und erstem Gelenk kontrollieren, Finger zieht gerade nach hinten statt schräg."},
      nachhalten: {titel: "Nachhalten", text: "Nach dem Schuss 1–2 s weiter zielen und den Abzug hinten halten, auch unter Zeitdruck."},
      weisseScheibe: {titel: "Ohne Zielbild / Rückseite üben", text: "Einige Schüsse ohne Spiegelbild schießen, um den Abzug von Zielzwang zu lösen."},
      konstanz: {titel: "Konstanz über die Serie/Zeitfenster", text: "Vor den letzten Schüssen eines Zeitfensters kurz absetzen, Griff neu fühlen, Ablauf neu setzen."},
      visier_pruefen: {titel: "Visier erst nach mehreren Serien nachstellen", text: "Erst wenn dieselbe Verlagerung über mehrere Serien stabil bleibt, das Visier korrigieren."}
    },
    gefuehle: [
      "Abzug kam abrupt", "Unter Zeitdruck gehetzt", "Griff wurde fester", "Habe nachgehalten",
      "Korn hat gewackelt", "Fühlte sich ruhig/weich an", "Unsicher / weiß nicht"
    ]
  };
}

function build50mSchema() {
  const mk = (id, name, richtung, streuung, typ, ursachen, merksatz, tipps, sicherheit, seed) => ({
    id, name, richtung, streuung, typ, ursachen, merksatz, tipps, sicherheit, seed, photo: null
  });
  return {
    id: "schema_" + (Date.now()+2),
    name: "50 m Freie Pistole Auflage",
    leitsaetze: [
      "Bei langer Distanz wirkt jede kleine Unruhe im Abzug stärker auf das Trefferbild.",
      "Erst Gruppenform ansehen (eng oder gestreut), dann erst auf Einzelschüsse schauen.",
      "Visier erst nach mehreren Serien mit gleicher Verlagerung korrigieren, nie nach einer einzelnen."
    ],
    patterns: [
      mk("p50_oben", "Eng, Häufung oben", "N", "mittel", "technik",
        "Griff wird im Moment des Auslösens fester, Abzugsfinger drückt zu spät durch, Atmung nicht sauber angehalten.",
        "Fester Griff im letzten Moment zieht nach oben.",
        ["trocken","weich","ansagen"], 2, 51),
      mk("p50_unten", "Eng, Häufung unten", "S", "mittel", "technik",
        "Griffspannung lässt über die lange Zielzeit nach, Haltearm ermüdet, Abzug wird abrupt beendet.",
        "Ermüdung/Spannungsverlust zieht nach unten.",
        ["nachhalten","weich","haltearm"], 2, 52),
      mk("p50_rechts", "Eng, Häufung rechts", "E", "mittel", "technik",
        "Zu weit durchgesteckter Abzugsfinger (zu viel Finger am Abzug), Finger zieht schräg statt gerade nach hinten.",
        "Zu viel Finger = Druck zur Seite.",
        ["fingerposition","trocken","ansagen"], 2, 53),
      mk("p50_links", "Eng, Häufung links", "W", "mittel", "technik",
        "Zu wenig Finger am Abzug, Fingerkuppe drückt seitlich statt gerade nach hinten.",
        "Zu wenig Finger = Zug zur Seite.",
        ["fingerposition","trocken","ansagen"], 2, 54),
      mk("p50_ro", "Eng, Häufung rechts oben", "NE", "mittel", "technik",
        "Kombination aus festerem Griff und zu viel Finger am Abzug.",
        "Griff + viel Finger = diagonal nach rechts oben.",
        ["trocken","fingerposition","weich"], 2, 55),
      mk("p50_lo", "Eng, Häufung links oben", "NW", "mittel", "technik",
        "Kombination aus festerem Griff und zu wenig Finger am Abzug.",
        "Griff + wenig Finger = diagonal nach links oben.",
        ["trocken","fingerposition","weich"], 2, 56),
      mk("p50_ru", "Eng, Häufung rechts unten", "SE", "mittel", "technik",
        "Griffspannung fällt ab bei gleichzeitig zu viel Finger am Abzug, oft bei Ermüdung gegen Serienende.",
        "Spannungsverlust + viel Finger = diagonal nach unten rechts.",
        ["weich","fingerposition","haltearm"], 2, 57),
      mk("p50_lu", "Eng, Häufung links unten", "SW", "mittel", "technik",
        "Abzug wird kurz gestoßen statt durchgezogen, dabei Finger zu wenig im Kontakt.",
        "Stoß statt Ziehen = diagonal nach unten.",
        ["weich","nachhalten","fingerposition"], 2, 58),
      mk("p50_lage", "Eng gruppiert, aber insgesamt verschoben", "NE", "eng", "lage",
        "Die Gruppe selbst ist eng – spricht für eine Visierfrage, nicht für einen Technikfehler. Erst nach mehreren Serien mit gleicher Verlagerung das Visier korrigieren.",
        "Enge Gruppe, falscher Ort = Visier, nicht Technik.",
        ["visier_pruefen","weich"], 3, 59),
      mk("p50_rund", "Rund gestreut, keine klare Richtung", "", "weit", "streuung",
        "Auf 50 m wirkt sich Haltearm-Ermüdung, Konzentration über die lange Zielzeit und Atmung besonders stark aus.",
        "Rundum-Streuung ist selten ein Finger – auf 50 m oft Haltearm oder Konzentration.",
        ["haltearm","konstanz","ansagen"], 2, 60),
      mk("p50_gut", "Gute Treffer mit 1–2 Ausreißern", "", "eng", "ausreisser",
        "Grundtechnik passt, einzelne Ausreißer deuten eher auf kurzen Konzentrationsaussetzer oder Haltearm-Schwankung als auf ein systematisches Problem.",
        "Ein Ausreißer ist ein Ereignis, kein Muster.",
        ["ansagen","konstanz"], 2, 61)
    ],
    uebungen: {
      trocken: {titel: "Trockentraining Abzug", text: "10–20 Trockenabzüge. Ziel: Korn bleibt beim Brechen ruhig, Griff bleibt bis zum Schuss konstant."},
      weich: {titel: "Weich durchziehen, nicht auslösen", text: "Nach dem Druckpunkt gleichmäßig weiterziehen statt den Schuss aktiv zu machen."},
      ansagen: {titel: "Schuss ansagen", text: "Direkt nach jedem Schuss die erwartete Lage ansagen, dann erst auf den Monitor schauen."},
      fingerposition: {titel: "Fingerposition am Abzug", text: "Kontaktpunkt zwischen Fingerkuppe und erstem Gelenk kontrollieren, Finger zieht gerade nach hinten statt schräg."},
      nachhalten: {titel: "Nachhalten", text: "Nach dem Schuss 1–2 s weiter zielen und den Abzug hinten halten."},
      haltearm: {titel: "Haltearm-Ausdauer trainieren", text: "Zusätzliche Haltezeiten ohne Schuss einbauen (z. B. 10–15 s auf Punkt halten), um Ermüdung gegen Serienende vorzubeugen."},
      konstanz: {titel: "Konstanz über die Serie", text: "Vor den letzten Schüssen kurz absetzen, Griff neu fühlen, Ablauf neu setzen. Besonders auf 50 m bei langer Zielzeit wichtig."},
      visier_pruefen: {titel: "Visier erst nach mehreren Serien nachstellen", text: "Erst wenn dieselbe Verlagerung über mehrere Serien stabil bleibt, das Visier korrigieren."}
    },
    gefuehle: [
      "Abzug kam abrupt", "Haltearm war müde", "Griff wurde fester", "Habe nachgehalten",
      "Korn hat gewackelt", "Fühlte sich ruhig/weich an", "Unsicher / weiß nicht"
    ]
  };
}

/* ===================== Speicher ===================== */

const SCHEMA_KEY = "trefferbild_coach_schemata_v1";
const ACTIVE_SCHEMA_KEY = "trefferbild_coach_active_schema_v1";
const VERLAUF_KEY = "trefferbild_coach_verlauf_v1";
const LETZTER_EXPORT_KEY = "trefferbild_coach_letzter_export_v1";
const ERSTNUTZER_HINWEIS_KEY = "trefferbild_coach_erstnutzer_hinweis_v1";
const SVG_SORT_MIGRATION_KEY = "trefferbild_coach_svg_sort_migration_v4";
// Muster, die unabhängig vom Foto-Status ans Ende der Liste sortiert werden
// sollen (eigene SVG-Grafik statt generischer Punkte-Skizze oder Fotos).
const MUSTER_ANS_ENDE_IDS = new Set([
  "p_perlenschnur", "p_richtung_2uhr", "p_richtung_4_30uhr",
  "p_richtung_10uhr", "p_richtung_7uhr", "p_einbruch", "p_chaos"
]);
const FOTO_ENTFERNEN_MIGRATION_KEY = "trefferbild_coach_foto_entfernen_migration_v1";
// Standard-Muster, bei denen das Foto nachträglich wieder entfernt wird
// (die Trefferbild-Fotos passten inhaltlich nicht zur Mustertext-Beschreibung).
const FOTO_ENTFERNEN_IDS = new Set([
  "p_oben", "p_links", "p_ro", "p_lo", "p_ru", "p_lage", "p_rund", "p_gut"
]);
const FINGER_RICHTUNG_MIGRATION_KEY = "trefferbild_coach_finger_richtung_migration_v1";

// Migration (einmalig, für alle 3 Schemata): die Zuordnung "zu viel/zu wenig
// Finger am Abzug" zu links/rechts wurde korrigiert (zu viel Finger -> rechts,
// zu wenig Finger -> links, für Rechtshänder). Betroffene Standard-Muster-IDs
// mit ihrem ALTEN (vor der Korrektur gültigen) Ursachen-/Merksatz-Text, damit
// nur unveränderte Standard-Texte überschrieben werden und eigene Anpassungen
// des Nutzers erhalten bleiben.
const FINGER_RICHTUNG_ALT_TEXTE = {
  p_rechts: { ursachen: "Zu wenig Finger am Abzug, nur die Fingerkuppe arbeitet, Finger drückt seitlich, Züngel zu weit außen.", merksatz: "Zu wenig Finger = Druck nach rechts." },
  p_links: { ursachen: "Zu viel Finger am Abzug, Finger zieht zu stark hinein, Züngel zu weit innen, Mittelfinger hilft mit.", merksatz: "Zu viel Finger = Zug nach links." },
  p_ro: { ursachen: "Mittelfinger drückt stärker und Fingerkuppe drückt seitlich; auch Daumen drückt seitlich.", merksatz: "Mittelfinger + Fingerkuppe = hoch rechts." },
  p_lo: { ursachen: "Mittelfinger drückt und zu viel Finger am Abzug; Finger zieht schräg nach links.", merksatz: "Hebel innen + Griffdruck = hoch links." },
  p_ru: { ursachen: "Finger drückt abrupt, Griffspannung fällt leicht ab, Abziehen wird kurz gestoßen.", merksatz: "Stoß statt Ziehen = tief rechts." },
  p_lu: { ursachen: "Zu viel Finger, Finger zieht nach unten innen, Griffspannung instabil; klassisch auch abruptes Auslösen („jetzt!“).", merksatz: "Zu viel Finger + Zug nach unten = tief links." },
  p25_rechts: { ursachen: "Zu wenig Finger am Abzug, Fingerkuppe drückt seitlich statt gerade nach hinten.", merksatz: "Zu wenig Finger = Druck zur Seite." },
  p25_links: { ursachen: "Zu viel Finger am Abzug, Finger zieht schräg statt gerade nach hinten.", merksatz: "Zu viel Finger = Zug zur Seite." },
  p25_ro: { ursachen: "Kombination aus festerem Griff und zu wenig Finger am Abzug.", merksatz: "Griff + wenig Finger = diagonal nach rechts oben." },
  p25_lo: { ursachen: "Kombination aus festerem Griff und zu viel Finger am Abzug.", merksatz: "Griff + viel Finger = diagonal nach links oben." },
  p25_ru: { ursachen: "Abzug wird kurz gestoßen statt durchgezogen, dabei Finger zu wenig im Kontakt.", merksatz: "Stoß statt Ziehen = diagonal nach unten." },
  p25_lu: { ursachen: "Griffspannung fällt ab bei gleichzeitig zu viel Finger am Abzug.", merksatz: "Spannungsverlust + viel Finger = diagonal nach unten links." },
  p50_rechts: { ursachen: "Zu wenig Finger am Abzug, Fingerkuppe drückt seitlich statt gerade nach hinten.", merksatz: "Zu wenig Finger = Druck zur Seite." },
  p50_links: { ursachen: "Zu viel Finger am Abzug, Finger zieht schräg statt gerade nach hinten.", merksatz: "Zu viel Finger = Zug zur Seite." },
  p50_ro: { ursachen: "Kombination aus festerem Griff und zu wenig Finger am Abzug.", merksatz: "Griff + wenig Finger = diagonal nach rechts oben." },
  p50_lo: { ursachen: "Kombination aus festerem Griff und zu viel Finger am Abzug.", merksatz: "Griff + viel Finger = diagonal nach links oben." },
  p50_ru: { ursachen: "Abzug wird kurz gestoßen statt durchgezogen, dabei Finger zu wenig im Kontakt.", merksatz: "Stoß statt Ziehen = diagonal nach unten." },
  p50_lu: { ursachen: "Griffspannung fällt ab bei gleichzeitig zu viel Finger am Abzug, oft bei Ermüdung gegen Serienende.", merksatz: "Spannungsverlust + viel Finger = diagonal nach unten links." },
  p_richtung_2uhr: { ursachen: "Die Treffer wandern vom Zentrum grob Richtung 2 Uhr (rechts oben), ohne exakt auf einer Linie zu liegen. Das deutet auf ein Zusammenspiel aus einer leicht nach oben drückenden Ursache (Mittelfinger/Griff) und einer seitlichen Komponente nach rechts (zu wenig Finger am Abzug) hin.", merksatz: "Hoch und rechts zusammen: Griff UND Finger prüfen, nicht nur einen davon." },
  p_richtung_4_30uhr: { ursachen: "Die Treffer wandern vom Zentrum grob Richtung 4:30 Uhr (rechts unten), ohne exakt auf einer Linie zu liegen. Das spricht für ein Zusammenspiel aus Spannungsverlust zum Ende des Abzugswegs (Finger drückt abrupt bzw. Griff lässt leicht nach) und zu wenig Finger am Abzug (Zug nach rechts).", merksatz: "Stoß statt Ziehen plus zu wenig Finger = tief rechts." },
  p_richtung_10uhr: { ursachen: "Die Treffer wandern vom Zentrum grob Richtung 10 Uhr (links oben), ohne exakt auf einer Linie zu liegen. Das deutet auf ein Zusammenspiel aus Mittelfinger-/Griffdruck (Höhe) und zu viel Finger am Abzug (Zug nach links) hin.", merksatz: "Hebel innen plus Griffdruck = hoch links." },
  p_richtung_7uhr: { ursachen: "Die Treffer wandern vom Zentrum grob Richtung 7 Uhr (links unten), ohne exakt auf einer Linie zu liegen. Klassisch bei zu viel Finger am Abzug kombiniert mit nachlassender Griffspannung oder abruptem Auslösen nach dem Gedanken „jetzt!“.", merksatz: "Zu viel Finger plus Zug nach unten = tief links." }
};
// Die jeweils korrigierten (neuen) Ursachen-/Merksatz-Texte für dieselben IDs.
const FINGER_RICHTUNG_NEU_TEXTE = {
  p_rechts: { ursachen: "Zu weit durchgesteckter Abzugsfinger (zu viel Finger am Abzug), ein schräger Zug am Züngel oder ein Mitdrücken der Hand/des Daumens, Züngel zu weit innen.", merksatz: "Zu viel Finger = Druck nach rechts." },
  p_links: { ursachen: "Zu wenig Finger am Abzug, nur die Fingerkuppe arbeitet, Finger drückt seitlich, Züngel zu weit außen.", merksatz: "Zu wenig Finger = Zug nach links." },
  p_ro: { ursachen: "Mittelfinger drückt stärker und zu viel Finger am Abzug; Finger zieht schräg nach rechts.", merksatz: "Hebel innen + Griffdruck = hoch rechts." },
  p_lo: { ursachen: "Mittelfinger drückt stärker und Fingerkuppe drückt seitlich; auch Daumen drückt seitlich.", merksatz: "Mittelfinger + Fingerkuppe = hoch links." },
  p_ru: { ursachen: "Zu viel Finger, Finger zieht nach unten innen, Griffspannung instabil; klassisch auch abruptes Auslösen („jetzt!“).", merksatz: "Zu viel Finger + Zug nach unten = tief rechts." },
  p_lu: { ursachen: "Finger drückt abrupt, Griffspannung fällt leicht ab, Abziehen wird kurz gestoßen.", merksatz: "Stoß statt Ziehen = tief links." },
  p25_rechts: { ursachen: "Zu weit durchgesteckter Abzugsfinger (zu viel Finger am Abzug), Finger zieht schräg statt gerade nach hinten.", merksatz: "Zu viel Finger = Druck zur Seite." },
  p25_links: { ursachen: "Zu wenig Finger am Abzug, Fingerkuppe drückt seitlich statt gerade nach hinten.", merksatz: "Zu wenig Finger = Zug zur Seite." },
  p25_ro: { ursachen: "Kombination aus festerem Griff und zu viel Finger am Abzug.", merksatz: "Griff + viel Finger = diagonal nach rechts oben." },
  p25_lo: { ursachen: "Kombination aus festerem Griff und zu wenig Finger am Abzug.", merksatz: "Griff + wenig Finger = diagonal nach links oben." },
  p25_ru: { ursachen: "Griffspannung fällt ab bei gleichzeitig zu viel Finger am Abzug.", merksatz: "Spannungsverlust + viel Finger = diagonal nach unten rechts." },
  p25_lu: { ursachen: "Abzug wird kurz gestoßen statt durchgezogen, dabei Finger zu wenig im Kontakt.", merksatz: "Stoß statt Ziehen = diagonal nach unten." },
  p50_rechts: { ursachen: "Zu weit durchgesteckter Abzugsfinger (zu viel Finger am Abzug), Finger zieht schräg statt gerade nach hinten.", merksatz: "Zu viel Finger = Druck zur Seite." },
  p50_links: { ursachen: "Zu wenig Finger am Abzug, Fingerkuppe drückt seitlich statt gerade nach hinten.", merksatz: "Zu wenig Finger = Zug zur Seite." },
  p50_ro: { ursachen: "Kombination aus festerem Griff und zu viel Finger am Abzug.", merksatz: "Griff + viel Finger = diagonal nach rechts oben." },
  p50_lo: { ursachen: "Kombination aus festerem Griff und zu wenig Finger am Abzug.", merksatz: "Griff + wenig Finger = diagonal nach links oben." },
  p50_ru: { ursachen: "Griffspannung fällt ab bei gleichzeitig zu viel Finger am Abzug, oft bei Ermüdung gegen Serienende.", merksatz: "Spannungsverlust + viel Finger = diagonal nach unten rechts." },
  p50_lu: { ursachen: "Abzug wird kurz gestoßen statt durchgezogen, dabei Finger zu wenig im Kontakt.", merksatz: "Stoß statt Ziehen = diagonal nach unten." },
  p_richtung_2uhr: { ursachen: "Die Treffer wandern vom Zentrum grob Richtung 2 Uhr (rechts oben), ohne exakt auf einer Linie zu liegen. Das deutet auf ein Zusammenspiel aus einer leicht nach oben drückenden Ursache (Mittelfinger/Griff) und einer seitlichen Komponente nach rechts (zu weit durchgesteckter Abzugsfinger, zu viel Finger am Abzug) hin.", merksatz: "Hoch und rechts zusammen: Griff UND Finger prüfen, nicht nur einen davon." },
  p_richtung_4_30uhr: { ursachen: "Die Treffer wandern vom Zentrum grob Richtung 4:30 Uhr (rechts unten), ohne exakt auf einer Linie zu liegen. Das spricht für ein Zusammenspiel aus Spannungsverlust zum Ende des Abzugswegs (Finger drückt abrupt bzw. Griff lässt leicht nach) und zu viel Finger am Abzug (Zug nach rechts).", merksatz: "Stoß statt Ziehen plus zu viel Finger = tief rechts." },
  p_richtung_10uhr: { ursachen: "Die Treffer wandern vom Zentrum grob Richtung 10 Uhr (links oben), ohne exakt auf einer Linie zu liegen. Das deutet auf ein Zusammenspiel aus Mittelfinger-/Griffdruck (Höhe) und zu wenig Finger am Abzug (Zug nach links) hin.", merksatz: "Zu wenig Finger plus Griffdruck = hoch links." },
  p_richtung_7uhr: { ursachen: "Die Treffer wandern vom Zentrum grob Richtung 7 Uhr (links unten), ohne exakt auf einer Linie zu liegen. Klassisch bei zu wenig Finger am Abzug kombiniert mit nachlassender Griffspannung oder abruptem Auslösen nach dem Gedanken „jetzt!“.", merksatz: "Zu wenig Finger plus Zug nach unten = tief links." }
};

function ladeSchemata() {
  let raw = null;
  try {
    raw = JSON.parse(localStorage.getItem(SCHEMA_KEY));
  } catch(e) {}

  if (!raw || !raw.length) {
    const start = [buildStartSchema(), build25mSchema(), build50mSchema()];
    speichereSchemata(start);
    return start;
  }

  // Migration: bestehende Installationen (vor Einführung der 3 Disziplinen)
  // bekommen die fehlenden Start-Schemata einmalig ergänzt, ohne vorhandene
  // (ggf. bereits angepasste) Schemata zu verändern.
  const hat25m = raw.some(s => /25\s*m/i.test(s.name || ""));
  const hat50m = raw.some(s => /50\s*m/i.test(s.name || ""));
  let geaendert = false;
  if (!hat25m) { raw.push(build25mSchema()); geaendert = true; }
  if (!hat50m) { raw.push(build50mSchema()); geaendert = true; }

  // Migration: bestehendes 10m-Schema (vor Einführung der Foto-Icons) bekommt
  // die Fotos nachträglich an den unveränderten Standard-Mustern ergänzt.
  const frischesSchema10m = buildStartSchema();
  raw.forEach(s => {
    if (s.name !== "10 m Luftpistole Auflage") return;
    (s.patterns || []).forEach(p => {
      const vorlage = frischesSchema10m.patterns.find(fp => fp.id === p.id);
      if (!p.photo && vorlage && vorlage.photo) { p.photo = vorlage.photo; geaendert = true; }
      // Ältere gespeicherte Muster (z.B. p_perlenschnur) wurden evtl. angelegt,
      // bevor es das customSvg-Feld gab – ohne das Feld greift weder die
      // eigene Grafik noch die spätere Sortierung ans Ende.
      if (!p.customSvg && vorlage && vorlage.customSvg) { p.customSvg = vorlage.customSvg; geaendert = true; }
    });
    // Neu hinzugekommene Standard-Muster (z.B. "p_einbruch", "p_chaos", "p_perlenschnur")
    // werden ergänzt, falls sie im gespeicherten Schema noch fehlen.
    frischesSchema10m.patterns.forEach(fp => {
      if (!s.patterns.some(p => p.id === fp.id)) {
        s.patterns.push(fp);
        geaendert = true;
      }
    });

    // Migration: das alte Muster "p_referenz" (Foto einer sehr engen Referenzgruppe)
    // wurde durch "p_perlenschnur" ersetzt. Unverändert übernommene Alt-Einträge
    // werden entfernt, damit das Muster nicht doppelt erscheint.
    const altIdx = s.patterns.findIndex(p => p.id === "p_referenz");
    if (altIdx !== -1) {
      s.patterns.splice(altIdx, 1);
      geaendert = true;
    }

    // Migration: die Muster "p_lage" (Eng gruppiert, aber insgesamt
    // verschoben) und "p_gut" (Gute Zehner mit 1–2 Ausreißern) wurden aus
    // der Standard-Musterliste entfernt, da ihre Grafik inhaltlich nicht
    // zum Muster passte.
    ["p_lage", "p_gut"].forEach(id => {
      const idx = s.patterns.findIndex(p => p.id === id);
      if (idx !== -1) {
        s.patterns.splice(idx, 1);
        geaendert = true;
      }
    });

    // Migration (einmalig): die eigenen SVG-Muster (Perlenschnur, die 4
    // Uhrzeiten-Richtungsmuster, sowie "Nur 1 Zehner"/"Weit gestreut") ans
    // Ende. Nur beim unveränderten Standard-Schema, damit vom Nutzer selbst
    // umsortierte Listen unangetastet bleiben.
    if (localStorage.getItem(SVG_SORT_MIGRATION_KEY) !== "1") {
      const vorne = s.patterns.filter(p => !MUSTER_ANS_ENDE_IDS.has(p.id));
      const hinten = s.patterns.filter(p => MUSTER_ANS_ENDE_IDS.has(p.id));
      if (hinten.length > 0) {
        s.patterns = vorne.concat(hinten);
        geaendert = true;
      }
    }
  });
  localStorage.setItem(SVG_SORT_MIGRATION_KEY, "1");

  // Migration (einmalig, über alle Schemata): korrigierte Zuordnung
  // "zu viel/zu wenig Finger am Abzug" zu links/rechts anwenden. Nur Muster,
  // deren Text noch exakt dem alten Standard-Text entspricht, werden ersetzt –
  // vom Nutzer selbst geänderte Texte bleiben unangetastet.
  if (localStorage.getItem(FINGER_RICHTUNG_MIGRATION_KEY) !== "1") {
    raw.forEach(s => {
      (s.patterns || []).forEach(p => {
        const alt = FINGER_RICHTUNG_ALT_TEXTE[p.id];
        if (!alt) return;
        if (p.ursachen === alt.ursachen) {
          const neu = FINGER_RICHTUNG_NEU_TEXTE[p.id];
          if (neu) { p.ursachen = neu.ursachen; geaendert = true; }
        }
        if (p.merksatz === alt.merksatz) {
          const neu = FINGER_RICHTUNG_NEU_TEXTE[p.id];
          if (neu) { p.merksatz = neu.merksatz; geaendert = true; }
        }
      });
    });
    localStorage.setItem(FINGER_RICHTUNG_MIGRATION_KEY, "1");
  }

  // Migration (einmalig): bei den 8 betroffenen Standard-Mustern das Foto
  // wieder entfernen (das Trefferbild-Foto passte inhaltlich nicht zur
  // Mustertext-Beschreibung). Die Muster bleiben an ihrer bisherigen
  // Position, bekommen nur die generische Punkte-Grafik statt des Fotos.
  if (localStorage.getItem(FOTO_ENTFERNEN_MIGRATION_KEY) !== "1") {
    raw.forEach(s => {
      (s.patterns || []).forEach(p => {
        if (FOTO_ENTFERNEN_IDS.has(p.id) && p.photo) {
          p.photo = null;
          geaendert = true;
        }
      });
    });
    localStorage.setItem(FOTO_ENTFERNEN_MIGRATION_KEY, "1");
  }

  if (geaendert) speichereSchemata(raw);
  return raw;
}
function speichereSchemata(liste) {
  localStorage.setItem(SCHEMA_KEY, JSON.stringify(liste));
}
function ladeAktivesSchemaId() {
  return localStorage.getItem(ACTIVE_SCHEMA_KEY);
}
function speichereAktivesSchemaId(id) {
  localStorage.setItem(ACTIVE_SCHEMA_KEY, id);
}
function ladeVerlauf() {
  try { return JSON.parse(localStorage.getItem(VERLAUF_KEY)) || []; } catch(e) { return []; }
}
function speichereVerlauf(liste) {
  localStorage.setItem(VERLAUF_KEY, JSON.stringify(liste));
}
function ladeLetzterExport() {
  const ts = localStorage.getItem(LETZTER_EXPORT_KEY);
  return ts ? parseInt(ts) : null;
}
function markiereExportiert() {
  localStorage.setItem(LETZTER_EXPORT_KEY, String(Date.now()));
}

let schemata = ladeSchemata();
let activeSchemaId = ladeAktivesSchemaId() || schemata[0].id;
if (!schemata.find(s => s.id === activeSchemaId)) activeSchemaId = schemata[0].id;

function getActiveSchema() {
  return schemata.find(s => s.id === activeSchemaId) || schemata[0];
}

let selectedPatternId = null;
let selectedFeels = new Set();

/* ===================== Tab-Logik ===================== */

document.querySelectorAll(".tab-btn").forEach(btn => {
  btn.onclick = () => {
    document.querySelectorAll(".tab-btn").forEach(b=>b.classList.remove("active"));
    document.querySelectorAll(".panel").forEach(p=>p.classList.remove("active"));
    btn.classList.add("active");
    document.getElementById("panel-"+btn.dataset.tab).classList.add("active");
    if (btn.dataset.tab === "verlauf") renderVerlauf();
    if (btn.dataset.tab === "schema") renderSchemaList();
    if (btn.dataset.tab === "auswerten") renderAuswertenTab();
  };
});

/* ===================== Auswerten-Tab rendern ===================== */

function renderActiveSchemaSelect() {
  const sel = document.getElementById("activeSchemaSelect");
  sel.innerHTML = schemata.map(s => `<option value="${s.id}" ${s.id===activeSchemaId?"selected":""}>${escapeHtml(s.name)}</option>`).join("");
  const label = document.getElementById("activeSchemaLabel");
  if (label) label.textContent = getActiveSchema().name;
  sel.onchange = () => {
    activeSchemaId = sel.value;
    speichereAktivesSchemaId(activeSchemaId);
    selectedPatternId = null;
    renderAuswertenTab();
  };
}

function renderPatternGrid() {
  const schema = getActiveSchema();
  const grid = document.getElementById("patternGrid");
  grid.innerHTML = schema.patterns.map(p => {
    return `
    <div class="pattern-select-wrap">
      <button type="button" class="pattern-card ${p.id===selectedPatternId?"selected":""}" data-id="${p.id}" aria-pressed="${p.id===selectedPatternId}" aria-label="Muster: ${escapeHtml(p.name)}${p.id===selectedPatternId?" (ausgewählt)":""}">
        <span class="pattern-best-badge">gewählt</span>
        ${patternVisual(p)}
        <div class="pname">${escapeHtml(p.name)}</div>
      </button>
    </div>
  `;
  }).join("");
  grid.querySelectorAll(".pattern-card").forEach(card => {
    card.onclick = () => openPatternPreview(card.dataset.id);
  });
}

function openPatternPreview(patternId) {
  const schema = getActiveSchema();
  const p = schema.patterns.find(x => x.id === patternId);
  if (!p) return;
  const content = document.getElementById("patternPreviewContent");
  content.innerHTML = `
    <div class="pp-visual">${patternVisual(p, 190)}</div>
    <div class="pp-name">${escapeHtml(p.name)}</div>
    ${p.merksatz ? `<div class="pp-quote">${escapeHtml(p.merksatz)}</div>` : ""}
    <div class="pp-actions">
      <button class="btn ghost" id="ppCancelBtn">Abbrechen</button>
      <button class="btn primary" id="ppChooseBtn">Dieses Muster wählen</button>
    </div>
  `;
  document.getElementById("ppChooseBtn").onclick = () => {
    selectedPatternId = patternId;
    closePatternPreview();
    renderPatternGrid();
  };
  document.getElementById("ppCancelBtn").onclick = closePatternPreview;
  document.getElementById("patternPreviewOverlay").classList.add("open");
}

function closePatternPreview() {
  document.getElementById("patternPreviewOverlay").classList.remove("open");
}

document.getElementById("patternPreviewOverlay").addEventListener("click", (e) => {
  if (e.target.id === "patternPreviewOverlay") closePatternPreview();
});

function renderFeelGrid() {
  const schema = getActiveSchema();
  const grid = document.getElementById("feelGrid");
  const gefuehle = schema.gefuehle || [];
  grid.innerHTML = gefuehle.map(g => `<button type="button" class="feel-chip ${selectedFeels.has(g)?"active":""}" data-g="${escapeHtml(g)}" aria-pressed="${selectedFeels.has(g)}">${escapeHtml(g)}</button>`).join("");
  grid.querySelectorAll(".feel-chip").forEach(chip => {
    chip.onclick = (ev) => {
      ev.stopPropagation();
      const g = chip.dataset.g;
      if (selectedFeels.has(g)) selectedFeels.delete(g); else selectedFeels.add(g);
      renderFeelGrid();
    };
  });
  grid.onclick = () => {
    if (selectedFeels.size) {
      selectedFeels.clear();
      renderFeelGrid();
    }
  };
}

function renderAuswertenTab() {
  renderActiveSchemaSelect();
  renderPatternGrid();
  renderFeelGrid();
  renderErstnutzerHinweis();
}

function renderErstnutzerHinweis() {
  const el = document.getElementById("erstnutzerHinweis");
  if (!el) return;
  const nochNieGespeichert = ladeVerlauf().length === 0;
  const schonAusgeblendet = localStorage.getItem(ERSTNUTZER_HINWEIS_KEY) === "1";
  if (!nochNieGespeichert || schonAusgeblendet) { el.innerHTML = ""; return; }
  el.innerHTML = `
    <div class="card" style="display:flex; justify-content:space-between; align-items:center; gap:10px;">
      <div style="font-size:14px;">Neu hier? Wähle unten das Trefferbild-Muster deiner Serie, trage optional Zahlen ein und werte aus. Eine kurze Erklärung gibt's im Tab „Über die App".</div>
      <button class="btn ghost" id="erstnutzerHinweisCloseBtn" aria-label="Hinweis schließen">×</button>
    </div>
  `;
  document.getElementById("erstnutzerHinweisCloseBtn").onclick = () => {
    localStorage.setItem(ERSTNUTZER_HINWEIS_KEY, "1");
    renderErstnutzerHinweis();
  };
}

/* Ersatz für window.confirm(): in manchen eingebetteten Ansichten wird der
   native Bestätigungsdialog blockiert bzw. liefert sofort "false" zurück,
   ohne dass der Nutzer ihn sieht – das würde Aktionen stillschweigend
   abbrechen. Stattdessen ein eigenes Overlay mit Ja/Abbrechen-Buttons. */
function zeigeBestaetigung(text, onJa) {
  const overlay = document.getElementById("confirmOverlay");
  document.getElementById("confirmOverlayText").textContent = text;
  overlay.classList.add("open");
  const okBtn = document.getElementById("confirmOverlayOkBtn");
  const cancelBtn = document.getElementById("confirmOverlayCancelBtn");
  const schliessen = () => overlay.classList.remove("open");
  okBtn.onclick = () => { schliessen(); onJa(); };
  cancelBtn.onclick = schliessen;
}

function parseKommaZahl(s) {
  if (s === undefined || s === null) return NaN;
  const bereinigt = String(s).trim().replace(",", ".");
  if (bereinigt === "") return NaN;
  return parseFloat(bereinigt);
}

function escapeHtml(s) {
  return String(s==null?"":s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}

document.getElementById("datumInput").value = new Date().toISOString().slice(0,10);

/* ===================== Auswertung erzeugen ===================== */

function sicherheitDots(n) {
  n = Math.max(1, Math.min(4, n||2));
  let html = "";
  for (let i=1;i<=4;i++) html += `<span class="${i<=n?"on":""}"></span>`;
  return `<span class="sicherheit-bar"><span class="sicherheit-dots">${html}</span> ${["gering","mäßig","gut","hoch"][n-1]} sicher</span>`;
}

document.getElementById("analyzeBtn").onclick = () => {
  const status = document.getElementById("analyzeStatus");
  document.getElementById("saveToHistoryBtn").style.display = "none";
  if (!selectedPatternId) {
    status.textContent = "Bitte zuerst ein Trefferbild-Muster auswählen.";
    status.style.color = "var(--danger)";
    document.getElementById("resultArea").innerHTML = "";
    const wrap = document.querySelector(".pattern-grid-wrap");
    wrap.scrollIntoView({ behavior: "smooth", block: "center" });
    wrap.classList.remove("attention-blink");
    void wrap.offsetWidth; // Reflow erzwingen, damit die Animation erneut startet
    wrap.classList.add("attention-blink");
    return;
  }
  const schnittRoh = document.getElementById("schnittInput").value.trim();
  let schnittGeparst;
  if (schnittRoh) {
    schnittGeparst = parseKommaZahl(schnittRoh);
    if (isNaN(schnittGeparst) || schnittGeparst < 0 || schnittGeparst > 109) {
      status.textContent = "Die Gesamtpunktzahl sollte zwischen 0 und 109 liegen. Bitte prüfen.";
      status.style.color = "var(--danger)";
      document.getElementById("schnittInput").focus();
      return;
    }
  }
  const anzahlRoh = document.getElementById("anzahlInput").value;
  if (anzahlRoh) {
    const anzahlNum = parseInt(anzahlRoh);
    if (isNaN(anzahlNum) || anzahlNum < 1 || anzahlNum > 60) {
      status.textContent = "Die Anzahl Schuss sollte zwischen 1 und 60 liegen. Bitte prüfen.";
      status.style.color = "var(--danger)";
      document.getElementById("anzahlInput").focus();
      return;
    }
  }
  const datumRoh = document.getElementById("datumInput").value;
  const datumAutomatisch = !datumRoh;
  if (datumAutomatisch) {
    document.getElementById("datumInput").value = new Date().toISOString().slice(0,10);
  }
  const schema = getActiveSchema();
  const pattern = schema.patterns.find(p => p.id === selectedPatternId);
  const daten = {
    datum: document.getElementById("datumInput").value,
    modus: document.getElementById("modusInput").value,
    schnitt: schnittRoh ? schnittGeparst : undefined,
    anzahl: anzahlRoh ? parseInt(anzahlRoh) : undefined,
    notiz: document.getElementById("notizInput").value.trim(),
    feels: Array.from(selectedFeels),
    patternId: pattern.id,
    patternName: pattern.name,
    schemaId: schema.id,
    schemaName: schema.name
  };
  status.textContent = datumAutomatisch ? "Ausgewertet ✓ (Datum automatisch auf heute gesetzt)" : "Ausgewertet ✓";
  status.style.color = "var(--accent-dark)";
  renderErgebnis(schema, pattern, daten);
};

function renderErgebnis(schema, pattern, daten) {
  const tipps = (pattern.tipps||[]).map(tid => schema.uebungen[tid]).filter(Boolean);

  // Merksatz aus Gefühl ggf. verstärken
  const feelHtml = daten.feels.length
    ? `<p class="help-text">Eigene Wahrnehmung: ${daten.feels.map(f=>`<span class="badge muted">${escapeHtml(f)}</span>`).join(" ")}</p>`
    : "";

  const zahlenHtml = (daten.schnitt !== undefined) ? `
    <div class="grid-stats">
      <div class="stat"><div class="label">Gesamtpunktzahl</div><div class="value">${daten.schnitt}</div></div>
      <div class="stat"><div class="label">Abstand zu 105</div><div class="value">${(Math.round((daten.schnitt-105)*10)/10)>=0?"+":""}${Math.round((daten.schnitt-105)*10)/10}</div></div>
    </div>` : `<p class="help-text">Keine Zahlen eingetragen – Diagnose basiert allein auf dem gewählten Muster.</p>`;

  const tippsHtml = tipps.map((t,i) => `
    <div class="exercise ${i===0?"priority-1":""}">
      <div class="ex-title">${i===0?"★ ":""}${escapeHtml(t.titel)}</div>
      <div class="ex-body">${escapeHtml(t.text)}</div>
    </div>
  `).join("");

  document.getElementById("resultArea").innerHTML = `
    <div class="card">
      <h2>Kurzbefund</h2>
      <div class="row" style="align-items:flex-start; gap:16px;">
        <div>${patternVisual(pattern, 88)}</div>
        <div style="flex:1; min-width:200px;">
          <p style="margin:0 0 6px; font-weight:600;">${escapeHtml(pattern.name)}</p>
          ${sicherheitDots(pattern.sicherheit)}
          ${feelHtml}
        </div>
      </div>
      ${zahlenHtml}
      ${daten.notiz ? `<p class="help-text" style="margin-top:10px;"><strong>Notiz:</strong> ${escapeHtml(daten.notiz)}</p>` : ""}
    </div>

    <div class="card">
      <h2>Mögliche Ursachen</h2>
      <p style="font-size:13px; margin:0 0 6px;">${escapeHtml(pattern.ursachen)}</p>
      ${pattern.merksatz ? `<div class="quote">${escapeHtml(pattern.merksatz)}</div>` : ""}
      <p class="muted" style="margin-top:8px;">Hinweis: Diese Einschätzung beruht auf dem gewählten Muster, nicht auf einer automatischen Bildauswertung – bei mehrdeutigen Trefferbildern kann mehr als eine Ursache zutreffen.</p>
    </div>

    <div class="card">
      <h2>Trainingstipps</h2>
      ${tippsHtml || '<p class="help-text">Für dieses Muster sind im Schema noch keine Übungen hinterlegt.</p>'}
    </div>

    <div class="card" style="background:var(--accent-light); border-color:var(--accent);">
      <h2 style="color:var(--accent-dark);">Fokus fürs nächste Training</h2>
      <p style="margin:0; font-size:14px;">${tipps[0] ? escapeHtml(tipps[0].titel) : "Weiter wie bisher"}</p>
      ${schema.leitsaetze && schema.leitsaetze[0] ? `<div class="quote" style="margin-top:8px;">${escapeHtml(schema.leitsaetze[0])}</div>` : ""}
    </div>
  `;

  const saveBtn = document.getElementById("saveToHistoryBtn");
  saveBtn.style.display = "";
  saveBtn.textContent = "Serie speichern";
  saveBtn.disabled = false;
  saveBtn.onclick = () => {
    const liste = ladeVerlauf();
    liste.push({...daten, ts: Date.now()});
    liste.sort((a,b) => (a.datum||"").localeCompare(b.datum||"") || a.ts-b.ts);
    speichereVerlauf(liste);
    saveBtn.textContent = "Gespeichert ✓";
    saveBtn.disabled = true;
  };
}

/* ===================== Verlauf ===================== */

let trendChart = null;
let verlaufFilterSchemaId = "alle";
let verlaufFilterPatternId = "alle";
let verlaufFilterVon = "";
let verlaufFilterBis = "";
let verlaufBannerGeschlossen = false;
let verlaufChartModus = "tag"; // "tag" = ein Punkt pro Trainingstag (Durchschnitt), "serie" = ein Punkt pro Serie

function bindeVerlaufImport() {
  const importBtn = document.getElementById("verlaufImportBtn");
  const importFile = document.getElementById("verlaufImportFile");
  if (!importBtn || !importFile) return;
  importBtn.onclick = () => importFile.click();
  importFile.onchange = () => {
    const file = importFile.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      let importiert;
      try {
        importiert = JSON.parse(reader.result);
      } catch (e) {
        alert("Diese Datei konnte nicht gelesen werden. Bitte eine mit dieser App exportierte .json-Datei auswählen.");
        return;
      }
      if (!Array.isArray(importiert)) {
        alert("Diese Datei hat nicht das erwartete Format für einen Trainingsverlauf.");
        return;
      }
      const bestehend = ladeVerlauf();
      const schluessel = e => JSON.stringify([e.datum, e.schemaId, e.patternId, e.schnitt, e.innenzehner, e.anzahl, e.notiz]);
      const bekannt = new Set(bestehend.map(schluessel));
      let neu = 0;
      let uebersprungen = 0;
      importiert.forEach(e => {
        if (!e || typeof e !== "object") { uebersprungen++; return; }
        // Grundlegende Typ-/Plausibilitätsprüfung, damit kaputte oder von Hand
        // editierte Datensätze nicht den Trend-Chart zum Absturz bringen.
        if (typeof e.datum !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(e.datum)) { uebersprungen++; return; }
        if (e.schnitt !== undefined && (typeof e.schnitt !== "number" || isNaN(e.schnitt) || e.schnitt < 0 || e.schnitt > 109)) { uebersprungen++; return; }
        if (e.anzahl !== undefined && (typeof e.anzahl !== "number" || isNaN(e.anzahl) || e.anzahl < 1 || e.anzahl > 60)) { uebersprungen++; return; }
        if (!bekannt.has(schluessel(e))) {
          bestehend.push(e);
          bekannt.add(schluessel(e));
          neu++;
        }
      });
      bestehend.sort((a,b) => (a.datum||"").localeCompare(b.datum||"") || (a.ts||0)-(b.ts||0));
      speichereVerlauf(bestehend);
      importFile.value = "";
      renderVerlauf();
      let meldung = neu > 0 ? `${neu} neue Serie(n) übernommen.` : "Keine neuen Serien gefunden – alles war schon vorhanden.";
      if (uebersprungen > 0) meldung += ` ${uebersprungen} Eintrag/Einträge mit fehlerhaften Werten wurden übersprungen.`;
      alert(meldung);
    };
    reader.readAsText(file);
  };
}

function renderVerlauf() {
  const liste = ladeVerlauf();
  const el = document.getElementById("verlaufContent");
  if (!liste.length) {
    el.innerHTML = `
      <div class="empty-state"><div class="icon">—</div>Noch keine Serien gespeichert.<br>Werte eine Serie aus und speichere sie, um den Verlauf zu sehen.</div>
      <div class="card" style="background:var(--accent-light); border-color:var(--accent); text-align:center;">
        <h3 style="margin-top:0;">Hast du schon eine Sicherung?</h3>
        <p class="help-text" style="margin-bottom:14px;">Importiere eine zuvor exportierte Verlaufsdatei (.json), z. B. von einem anderen Handy oder Browser.</p>
        <button class="btn primary" id="verlaufImportBtn">Verlauf importieren</button>
      </div>
      <input type="file" id="verlaufImportFile" accept="application/json,.json" style="display:none;">
    `;
    bindeVerlaufImport();
    return;
  }

  // Backup-Hinweis: letzter Export + Banner bei vielen neuen Serien seit letztem Export
  const letzterExport = ladeLetzterExport();
  const letzterExportText = letzterExport
    ? `Letzter Export: ${new Date(letzterExport).toLocaleDateString("de-DE")}`
    : "Noch kein Export durchgeführt.";
  const neueSeitExport = liste.filter(e => !letzterExport || (e.ts && e.ts > letzterExport)).length;
  const MS_PRO_TAG = 24*60*60*1000;
  const tageSeitExport = letzterExport ? Math.floor((Date.now() - letzterExport) / MS_PRO_TAG) : null;
  const exportFaellig = neueSeitExport >= 5 || (tageSeitExport !== null && tageSeitExport >= 14 && neueSeitExport > 0);
  const bannerGrund = neueSeitExport >= 5
    ? `Du hast ${neueSeitExport} Serien seit dem letzten Export gespeichert.`
    : `Der letzte Export ist ${tageSeitExport} Tage her.`;
  const bannerHtml = (!verlaufBannerGeschlossen && exportFaellig) ? `
    <div class="card" style="background:var(--warn-light); border-color:var(--warn); display:flex; justify-content:space-between; align-items:center; gap:10px;">
      <div style="font-size:14px;">${bannerGrund} Jetzt sichern?</div>
      <div class="row" style="flex-shrink:0;">
        <button class="btn ghost" id="verlaufBannerExportBtn">Exportieren</button>
        <button class="btn ghost" id="verlaufBannerCloseBtn" aria-label="Hinweis schließen">×</button>
      </div>
    </div>
  ` : "";

  // Disziplin-Filter: Liste der im Verlauf vorkommenden Schemata (Name + Id)
  const schemaOptionen = [];
  const gesehen = new Set();
  liste.forEach(e => {
    if (e.schemaId && !gesehen.has(e.schemaId)) {
      gesehen.add(e.schemaId);
      schemaOptionen.push({ id: e.schemaId, name: e.schemaName || e.schemaId });
    }
  });
  const nachSchema = verlaufFilterSchemaId === "alle" ? liste : liste.filter(e => e.schemaId === verlaufFilterSchemaId);

  // Muster-Filter: Liste der innerhalb der (schon nach Disziplin gefilterten) Serien vorkommenden Muster
  const patternOptionen = [];
  const patternGesehen = new Set();
  nachSchema.forEach(e => {
    if (e.patternId && !patternGesehen.has(e.patternId)) {
      patternGesehen.add(e.patternId);
      patternOptionen.push({ id: e.patternId, name: e.patternName || e.patternId });
    }
  });
  if (!patternOptionen.some(p => p.id === verlaufFilterPatternId)) verlaufFilterPatternId = "alle";

  let gefiltert = verlaufFilterPatternId === "alle" ? nachSchema : nachSchema.filter(e => e.patternId === verlaufFilterPatternId);
  if (verlaufFilterVon) gefiltert = gefiltert.filter(e => e.datum >= verlaufFilterVon);
  if (verlaufFilterBis) gefiltert = gefiltert.filter(e => e.datum <= verlaufFilterBis);

  const filterHtml = `
    <div class="row" style="margin-bottom:10px; align-items:center; flex-wrap:wrap; gap:10px;">
      ${schemaOptionen.length > 1 ? `
      <div class="row" style="align-items:center; gap:6px;">
        <label style="margin:0; flex-shrink:0;">Disziplin:</label>
        <select id="verlaufFilterSelect">
          <option value="alle" ${verlaufFilterSchemaId==="alle"?"selected":""}>Alle</option>
          ${schemaOptionen.map(s => `<option value="${s.id}" ${verlaufFilterSchemaId===s.id?"selected":""}>${escapeHtml(s.name)}</option>`).join("")}
        </select>
      </div>` : ""}
      ${patternOptionen.length > 1 ? `
      <div class="row" style="align-items:center; gap:6px;">
        <label style="margin:0; flex-shrink:0;">Muster:</label>
        <select id="verlaufFilterPatternSelect">
          <option value="alle" ${verlaufFilterPatternId==="alle"?"selected":""}>Alle</option>
          ${patternOptionen.map(p => `<option value="${p.id}" ${verlaufFilterPatternId===p.id?"selected":""}>${escapeHtml(p.name)}</option>`).join("")}
        </select>
      </div>` : ""}
      <div class="row" style="align-items:center; gap:6px;">
        <label style="margin:0; flex-shrink:0;">Von:</label>
        <input type="date" id="verlaufFilterVonInput" value="${verlaufFilterVon}" style="width:140px;">
        <label style="margin:0; flex-shrink:0;">Bis:</label>
        <input type="date" id="verlaufFilterBisInput" value="${verlaufFilterBis}" style="width:140px;">
        ${(verlaufFilterVon || verlaufFilterBis) ? `<button type="button" class="delete-link" id="verlaufFilterZeitraumReset">Zeitraum zurücksetzen</button>` : ""}
      </div>
    </div>
  `;

  const mitZahlen = gefiltert.filter(e => e.schnitt !== undefined);
  const chartToggleHtml = mitZahlen.length ? `
    <div class="row" style="justify-content:flex-end; gap:0; margin-bottom:8px; border:1px solid var(--border-strong); border-radius:8px; overflow:hidden; width:fit-content; margin-left:auto;">
      <button type="button" class="chart-modus-btn ${verlaufChartModus==="tag"?"active":""}" data-modus="tag">Pro Trainingstag</button>
      <button type="button" class="chart-modus-btn ${verlaufChartModus==="serie"?"active":""}" data-modus="serie">Pro Serie</button>
    </div>` : "";
  const chartHtml = mitZahlen.length ? `${chartToggleHtml}<div class="trend-chart-wrap"><canvas id="trendCanvas"></canvas></div>` :
    `<p class="help-text">Noch keine Serien mit Gesamtpunktzahl gespeichert – der Trend-Chart erscheint, sobald du Zahlen einträgst.</p>`;

  const rows = gefiltert.map((e) => {
    const originalIdx = liste.indexOf(e);
    return `
    <tr>
      <td>${e.datum}</td>
      <td>${e.modus||""}</td>
      <td>${escapeHtml(e.patternName||"")}</td>
      <td class="right">${e.schnitt !== undefined ? e.schnitt : "–"}</td>
      <td>
        <button type="button" class="edit-link" data-idx="${originalIdx}" aria-label="Serie vom ${e.datum} bearbeiten">bearbeiten</button>
        <button type="button" class="delete-link" data-idx="${originalIdx}" aria-label="Serie vom ${e.datum} löschen">löschen</button>
      </td>
    </tr>
    <tr class="edit-row" id="editRow${originalIdx}" style="display:none;">
      <td colspan="5">
        <div class="row" style="flex-wrap:wrap; align-items:flex-end; gap:12px;">
          <div class="field">
            <label>Gesamtpunktzahl</label>
            <input type="text" inputmode="decimal" id="editSchnitt${originalIdx}" value="${e.schnitt !== undefined ? String(e.schnitt).replace(".", ",") : ""}" style="width:110px;">
          </div>
          <div class="field">
            <label>Anzahl Schuss</label>
            <input type="number" step="1" inputmode="numeric" id="editAnzahl${originalIdx}" value="${e.anzahl !== undefined ? e.anzahl : ""}" style="width:90px;">
          </div>
          <div class="field" style="flex:1; min-width:180px;">
            <label>Notiz</label>
            <input type="text" id="editNotiz${originalIdx}" value="${escapeHtml(e.notiz||"")}" style="width:100%;">
          </div>
          <div class="row" style="flex-shrink:0;">
            <button class="btn primary" id="editSaveBtn${originalIdx}">Speichern</button>
            <button class="btn ghost" id="editCancelBtn${originalIdx}">Abbrechen</button>
          </div>
        </div>
      </td>
    </tr>
  `;
  }).join("");

  el.innerHTML = `
    ${bannerHtml}
    <div class="card" style="padding:12px 14px; display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap;">
      <div class="muted">${letzterExportText}</div>
      <div class="row" style="flex-shrink:0;">
        <button class="btn" id="verlaufExportBtn">Verlauf exportieren</button>
        <button class="btn" id="verlaufImportBtn">Verlauf importieren</button>
      </div>
    </div>
    <input type="file" id="verlaufImportFile" accept="application/json,.json" style="display:none;">
    ${filterHtml}
    ${chartHtml}
    <h3>${verlaufFilterSchemaId==="alle" ? "Alle Serien" : "Serien"}</h3>
    <div class="table-scroll">
      <table>
        <tr><th>Datum</th><th>Modus</th><th>Muster</th><th class="right">Gesamt</th><th></th></tr>
        ${rows}
      </table>
    </div>
  `;

  el.querySelectorAll(".delete-link").forEach(link => {
    link.onclick = (ev) => {
      ev.stopPropagation();
      const idx = parseInt(link.dataset.idx);
      zeigeBestaetigung("Diese Serie wirklich löschen?", () => {
        const l = ladeVerlauf();
        l.splice(idx,1);
        speichereVerlauf(l);
        renderVerlauf();
      });
    };
  });

  el.querySelectorAll(".edit-link").forEach(link => {
    link.onclick = (ev) => {
      ev.stopPropagation();
      const idx = link.dataset.idx;
      const row = document.getElementById("editRow"+idx);
      if (!row) return;
      const warOffen = row.style.display !== "none";
      // Alle anderen offenen Bearbeiten-Zeilen schließen, damit immer nur eine offen ist.
      el.querySelectorAll(".edit-row").forEach(r => { r.style.display = "none"; });
      row.style.display = warOffen ? "none" : "";
    };
  });
  el.querySelectorAll(".edit-row").forEach(row => {
    row.addEventListener("click", ev => ev.stopPropagation());
  });
  // Klick ins Leere (außerhalb der Tabelle/Bearbeiten-Zeile) schließt eine offene Bearbeiten-Zeile.
  el.onclick = () => {
    el.querySelectorAll(".edit-row").forEach(r => { r.style.display = "none"; });
  };

  el.querySelectorAll(".edit-row").forEach(row => {
    const idx = row.id.replace("editRow","");
    const saveBtn = document.getElementById("editSaveBtn"+idx);
    const cancelBtn = document.getElementById("editCancelBtn"+idx);
    if (saveBtn) {
      saveBtn.onclick = () => {
        const l = ladeVerlauf();
        const eintrag = l[parseInt(idx)];
        if (!eintrag) return;
        const schnittVal = document.getElementById("editSchnitt"+idx).value.trim();
        const anzahlVal = document.getElementById("editAnzahl"+idx).value.trim();
        const notizVal = document.getElementById("editNotiz"+idx).value;
        let schnittNum;
        if (schnittVal !== "") {
          schnittNum = parseKommaZahl(schnittVal);
          if (isNaN(schnittNum) || schnittNum < 0 || schnittNum > 109) {
            alert("Die Gesamtpunktzahl sollte zwischen 0 und 109 liegen. Bitte prüfen.");
            return;
          }
        }
        if (anzahlVal !== "") {
          const anzahlNum = parseInt(anzahlVal);
          if (isNaN(anzahlNum) || anzahlNum < 1 || anzahlNum > 60) {
            alert("Die Anzahl Schuss sollte zwischen 1 und 60 liegen. Bitte prüfen.");
            return;
          }
        }
        zeigeBestaetigung("Änderungen an dieser Serie speichern? Die bisherigen Werte werden überschrieben.", () => {
          eintrag.schnitt = schnittVal !== "" ? schnittNum : undefined;
          eintrag.anzahl = anzahlVal !== "" ? parseInt(anzahlVal) : undefined;
          eintrag.notiz = notizVal.trim();
          speichereVerlauf(l);
          renderVerlauf();
        });
      };
    }
    if (cancelBtn) {
      cancelBtn.onclick = () => { row.style.display = "none"; };
    }
  });

  const filterSelect = document.getElementById("verlaufFilterSelect");
  if (filterSelect) {
    filterSelect.onchange = () => {
      verlaufFilterSchemaId = filterSelect.value;
      verlaufFilterPatternId = "alle";
      renderVerlauf();
    };
  }
  const filterPatternSelect = document.getElementById("verlaufFilterPatternSelect");
  if (filterPatternSelect) {
    filterPatternSelect.onchange = () => {
      verlaufFilterPatternId = filterPatternSelect.value;
      renderVerlauf();
    };
  }
  const filterVonInput = document.getElementById("verlaufFilterVonInput");
  if (filterVonInput) {
    filterVonInput.onchange = () => {
      verlaufFilterVon = filterVonInput.value;
      renderVerlauf();
    };
  }
  const filterBisInput = document.getElementById("verlaufFilterBisInput");
  if (filterBisInput) {
    filterBisInput.onchange = () => {
      verlaufFilterBis = filterBisInput.value;
      renderVerlauf();
    };
  }
  const filterZeitraumReset = document.getElementById("verlaufFilterZeitraumReset");
  if (filterZeitraumReset) {
    filterZeitraumReset.onclick = () => {
      verlaufFilterVon = "";
      verlaufFilterBis = "";
      renderVerlauf();
    };
  }

  el.querySelectorAll(".chart-modus-btn").forEach(btn => {
    btn.onclick = () => {
      verlaufChartModus = btn.dataset.modus;
      renderVerlauf();
    };
  });

  const bannerCloseBtn = document.getElementById("verlaufBannerCloseBtn");
  if (bannerCloseBtn) {
    bannerCloseBtn.onclick = () => {
      verlaufBannerGeschlossen = true;
      renderVerlauf();
    };
  }
  const bannerExportBtn = document.getElementById("verlaufBannerExportBtn");
  if (bannerExportBtn) {
    bannerExportBtn.onclick = () => {
      document.getElementById("exportOverlay").classList.add("open");
    };
  }

  const verlaufExportBtn = document.getElementById("verlaufExportBtn");
  if (verlaufExportBtn) {
    verlaufExportBtn.onclick = () => {
      document.getElementById("exportOverlay").classList.add("open");
    };
  }

  bindeVerlaufImport();

  if (mitZahlen.length) {
    try {
      if (typeof Chart === "undefined") throw new Error("Chart.js nicht verfügbar");
      const ctx = document.getElementById("trendCanvas");
      if (trendChart) { trendChart.destroy(); trendChart = null; }

      const MS_PRO_TAG = 24*60*60*1000;
      let tageSortiert, tagesWerte, datasetLabel;

      if (verlaufChartModus === "serie") {
        // Ein Punkt pro gespeicherter Serie, auch mehrere am selben Tag.
        const sortiert = mitZahlen.slice().sort((a,b) => (a.datum||"").localeCompare(b.datum||"") || (a.ts||0)-(b.ts||0));
        tageSortiert = sortiert.map(e => e.datum);
        tagesWerte = sortiert.map(e => e.schnitt);
        datasetLabel = "Gesamtpunktzahl (pro Serie)";
      } else {
        // Mehrere Serien am selben Tag zu einem Tagesdurchschnitt zusammenfassen,
        // damit der Trend nicht durch mehrere Punkte am gleichen Datum verzerrt wird.
        const proTag = new Map();
        mitZahlen.forEach(e => {
          if (!proTag.has(e.datum)) proTag.set(e.datum, []);
          proTag.get(e.datum).push(e.schnitt);
        });
        tageSortiert = Array.from(proTag.keys()).sort();
        tagesWerte = tageSortiert.map(d => {
          const werteDesTages = proTag.get(d);
          return Math.round((werteDesTages.reduce((a,b)=>a+b,0) / werteDesTages.length) * 10) / 10;
        });
        datasetLabel = "Gesamtpunktzahl (Tagesdurchschnitt)";
      }

      // Zwischen Trainingstagen mit größerer Lücke (>= 5 Tage) einen Leerpunkt
      // einfügen, damit Trainingspausen im Chart sichtbar werden, statt dass
      // Tage direkt nebeneinander wie lückenlos tägliches Training aussehen.
      const labels = [];
      const werte = [];
      for (let i = 0; i < tageSortiert.length; i++) {
        if (i > 0) {
          const vorher = new Date(tageSortiert[i-1]);
          const jetzt = new Date(tageSortiert[i]);
          const tageDazwischen = Math.round((jetzt - vorher) / MS_PRO_TAG);
          if (tageDazwischen >= 5) {
            labels.push("");
            werte.push(null);
          }
        }
        labels.push(tageSortiert[i]);
        werte.push(tagesWerte[i]);
      }

      const vorhandeneWerte = werte.filter(w => w !== null);
      const minWert = Math.min(...vorhandeneWerte);
      const maxWert = Math.max(...vorhandeneWerte);
      const yMin = Math.max(0, Math.floor(minWert - 2));
      const yMax = Math.min(109, Math.ceil(maxWert + 2));
      trendChart = new Chart(ctx, {
        type: "line",
        data: {
          labels: labels,
          datasets: [{
            label: datasetLabel,
            data: werte,
            borderColor: "#1d7a4c",
            backgroundColor: "rgba(29,122,76,0.1)",
            tension: 0.25, fill: true, pointRadius: 4,
            spanGaps: false
          }]
        },
        options: {
          responsive: true, maintainAspectRatio: false,
          scales: { y: { min: yMin, max: yMax } },
          plugins: { legend: { display: false } }
        }
      });
    } catch (e) {
      const wrap = document.querySelector(".trend-chart-wrap");
      if (wrap) wrap.outerHTML = '<p class="help-text">Trend-Chart konnte nicht geladen werden. Die Zahlen stehen unten in der Tabelle.</p>';
    }
  }
}

/* ===================== Schema-Verwaltung ===================== */

let editingSchemaId = null;

function renderSchemaList() {
  const list = document.getElementById("schemaList");
  list.innerHTML = schemata.map(s => `
    <div class="schema-card ${s.id===activeSchemaId?"active-schema":""}" data-id="${s.id}">
      <div class="row" style="justify-content:space-between;">
        <div>
          <div class="sc-title">${escapeHtml(s.name)} ${s.id===activeSchemaId?'<span class="badge">aktiv</span>':''}</div>
          <div class="sc-meta">${s.patterns.length} Muster</div>
        </div>
        <div class="row">
          ${s.id!==activeSchemaId ? `<button class="btn ghost activate-btn" data-id="${s.id}">Aktivieren</button>` : ""}
          <button class="btn ghost edit-btn" data-id="${s.id}">Bearbeiten</button>
        </div>
      </div>
    </div>
  `).join("");

  list.querySelectorAll(".activate-btn").forEach(b => b.onclick = () => {
    activeSchemaId = b.dataset.id;
    speichereAktivesSchemaId(activeSchemaId);
    renderSchemaList();
  });
  list.querySelectorAll(".edit-btn").forEach(b => b.onclick = () => openSchemaEditor(b.dataset.id));
}

document.getElementById("newSchemaBtn").onclick = () => {
  const neu = {
    id: "schema_" + Date.now(),
    name: "Neues Schema",
    leitsaetze: [],
    patterns: [],
    uebungen: {},
    gefuehle: ["Abzug kam abrupt", "Fühlte sich ruhig/weich an", "Unsicher / weiß nicht"]
  };
  schemata.push(neu);
  speichereSchemata(schemata);
  renderSchemaList();
  openSchemaEditor(neu.id);
};

function openSchemaEditor(id) {
  editingSchemaId = id;
  const schema = schemata.find(s => s.id === id);
  document.getElementById("schemaEditorCard").style.display = "block";
  document.getElementById("schemaEditorTitle").textContent = "Schema bearbeiten: " + schema.name;
  document.getElementById("schemaNameInput").value = schema.name;
  document.getElementById("schemaLeitsaetzeInput").value = (schema.leitsaetze||[]).join("\n");
  renderEditorPatternList(schema);
  document.getElementById("schemaEditorCard").scrollIntoView({behavior:"smooth", block:"start"});
}

document.getElementById("schemaNameInput").oninput = () => {
  const schema = schemata.find(s => s.id === editingSchemaId);
  if (!schema) return;
  schema.name = document.getElementById("schemaNameInput").value;
  speichereSchemata(schemata);
  renderSchemaList();
};
document.getElementById("schemaLeitsaetzeInput").oninput = () => {
  const schema = schemata.find(s => s.id === editingSchemaId);
  if (!schema) return;
  schema.leitsaetze = document.getElementById("schemaLeitsaetzeInput").value.split("\n").map(s=>s.trim()).filter(Boolean);
  speichereSchemata(schemata);
};

document.getElementById("closeSchemaEditorBtn").onclick = () => {
  document.getElementById("schemaEditorCard").style.display = "none";
  document.getElementById("schemaListCard").scrollIntoView({behavior:"smooth", block:"start"});
};

document.getElementById("duplicateSchemaBtn").onclick = () => {
  const schema = schemata.find(s => s.id === editingSchemaId);
  if (!schema) return;
  const copy = JSON.parse(JSON.stringify(schema));
  copy.id = "schema_" + Date.now();
  copy.name = schema.name + " (Kopie)";
  schemata.push(copy);
  speichereSchemata(schemata);
  renderSchemaList();
  openSchemaEditor(copy.id);
};

document.getElementById("deleteSchemaBtn").onclick = () => {
  if (schemata.length <= 1) { alert("Mindestens ein Schema muss erhalten bleiben."); return; }
  const betroffeneSerien = ladeVerlauf().filter(e => e.schemaId === editingSchemaId).length;
  const hinweis = betroffeneSerien > 0
    ? `Dieses Schema wirklich löschen? ${betroffeneSerien} gespeicherte Serie(n) in der Entwicklung sind diesem Schema zugeordnet und bleiben dort weiterhin sichtbar, können aber keinem bearbeitbaren Schema mehr zugeordnet werden.`
    : "Dieses Schema wirklich löschen?";
  zeigeBestaetigung(hinweis, () => {
    schemata = schemata.filter(s => s.id !== editingSchemaId);
    speichereSchemata(schemata);
    if (activeSchemaId === editingSchemaId) {
      activeSchemaId = schemata[0].id;
      speichereAktivesSchemaId(activeSchemaId);
    }
    document.getElementById("schemaEditorCard").style.display = "none";
    renderSchemaList();
  });
};

const DIR_GRID_LAYOUT = [["NW","N","NE"],["W", null,"E"],["SW","S","SE"]];
const DIR_SYMBOL = {N:"↑",NE:"↗",E:"→",SE:"↘",S:"↓",SW:"↙",W:"←",NW:"↖"};

function renderEditorPatternList(schema) {
  const container = document.getElementById("editorPatternList");
  container.innerHTML = "";
  schema.patterns.forEach((p, idx) => {
    const row = document.createElement("div");
    row.className = "editor-pattern-row";
    row.innerHTML = `
      <div class="ep-head">
        <strong>Muster ${idx+1}</strong>
        <button class="btn danger-ghost ep-remove">Entfernen</button>
      </div>
      <div class="row" style="margin-top:8px; align-items:flex-start;">
        <div class="ep-preview"></div>
        <div style="flex:1; min-width:220px;">
          <label>Name</label>
          <input type="text" class="ep-name" value="${escapeHtml(p.name)}" style="width:100%; margin-bottom:8px;">
          <div class="row">
            <div>
              <label>Richtung</label>
              <div class="dir-grid ep-dir"></div>
            </div>
            <div>
              <label>Streuung</label>
              <select class="ep-streuung">
                <option value="eng" ${p.streuung==="eng"?"selected":""}>eng</option>
                <option value="mittel" ${p.streuung==="mittel"?"selected":""}>mittel</option>
                <option value="weit" ${p.streuung==="weit"?"selected":""}>weit</option>
              </select>
            </div>
            <div>
              <label>Typ</label>
              <select class="ep-typ">
                <option value="technik" ${p.typ==="technik"?"selected":""}>Technik (gerichtet)</option>
                <option value="lage" ${p.typ==="lage"?"selected":""}>Lage (eng, verschoben)</option>
                <option value="streuung" ${p.typ==="streuung"?"selected":""}>Streuung (rund)</option>
                <option value="ausreisser" ${p.typ==="ausreisser"?"selected":""}>Ausreißer</option>
              </select>
            </div>
            <div>
              <label>Sicherheit</label>
              <select class="ep-sicherheit">
                ${[1,2,3,4].map(n=>`<option value="${n}" ${p.sicherheit===n?"selected":""}>${["gering","mäßig","gut","hoch"][n-1]}</option>`).join("")}
              </select>
            </div>
          </div>
        </div>
      </div>
      <label style="margin-top:8px;">Mögliche Ursachen</label>
      <textarea class="ep-ursachen" style="min-height:60px;">${escapeHtml(p.ursachen||"")}</textarea>
      <label style="margin-top:8px;">Merksatz</label>
      <input type="text" class="ep-merksatz" value="${escapeHtml(p.merksatz||"")}" style="width:100%;">
      <label style="margin-top:8px;">Trainingstipps (ein Tipp pro Zeile: Titel | Beschreibung)</label>
      <textarea class="ep-tipps" style="min-height:70px;">${(p.tipps||[]).map(tid => {
        const u = schema.uebungen[tid];
        return u ? `${u.titel} | ${u.text}` : "";
      }).filter(Boolean).join("\n")}</textarea>
    `;
    container.appendChild(row);

    const preview = row.querySelector(".ep-preview");
    function updatePreview() {
      preview.innerHTML = patternSvg(p.richtung, p.streuung, p.typ, p.seed) +
        (p.photo ? `<div class="muted" style="font-size:10.5px; max-width:96px; margin-top:4px;">Echtes Foto hinterlegt – wird in der Auswahl statt dieser Skizze gezeigt.</div>` : "");
    }
    updatePreview();

    const dirGrid = row.querySelector(".ep-dir");
    DIR_GRID_LAYOUT.flat().forEach(dir => {
      const btn = document.createElement("button");
      btn.type = "button";
      if (dir === null) { btn.className = "dir-btn center"; }
      else {
        btn.className = "dir-btn" + (dir===p.richtung?" active":"");
        btn.textContent = DIR_SYMBOL[dir];
        btn.onclick = () => {
          p.richtung = (p.richtung === dir) ? "" : dir;
          speichereSchemata(schemata);
          renderEditorPatternList(schema);
        };
      }
      dirGrid.appendChild(btn);
    });

    row.querySelector(".ep-name").oninput = (e) => { p.name = e.target.value; speichereSchemata(schemata); };
    row.querySelector(".ep-streuung").onchange = (e) => { p.streuung = e.target.value; speichereSchemata(schemata); updatePreview(); };
    row.querySelector(".ep-typ").onchange = (e) => { p.typ = e.target.value; speichereSchemata(schemata); updatePreview(); };
    row.querySelector(".ep-sicherheit").onchange = (e) => { p.sicherheit = parseInt(e.target.value); speichereSchemata(schemata); };
    row.querySelector(".ep-ursachen").oninput = (e) => { p.ursachen = e.target.value; speichereSchemata(schemata); };
    row.querySelector(".ep-merksatz").oninput = (e) => { p.merksatz = e.target.value; speichereSchemata(schemata); };
    row.querySelector(".ep-tipps").oninput = (e) => {
      const lines = e.target.value.split("\n").map(l=>l.trim()).filter(Boolean);
      const tipIds = [];
      lines.forEach((line, i) => {
        const [titel, ...rest] = line.split("|");
        const text = rest.join("|").trim();
        const tid = p.id + "_tip" + i;
        schema.uebungen[tid] = {titel: (titel||"").trim(), text: text||""};
        tipIds.push(tid);
      });
      p.tipps = tipIds;
      speichereSchemata(schemata);
    };
    row.querySelector(".ep-remove").onclick = () => {
      zeigeBestaetigung("Dieses Muster inkl. Ursachen und Tipps wirklich entfernen?", () => {
        schema.patterns.splice(idx, 1);
        speichereSchemata(schemata);
        renderEditorPatternList(schema);
      });
    };
  });
}

document.getElementById("addPatternBtn").onclick = () => {
  const schema = schemata.find(s => s.id === editingSchemaId);
  if (!schema) return;
  const id = "pat_" + Date.now();
  schema.patterns.push({
    id, name: "Neues Muster", richtung: "", streuung: "mittel", typ: "technik",
    ursachen: "", merksatz: "", tipps: [], sicherheit: 2, seed: Math.floor(Math.random()*1000)
  });
  speichereSchemata(schemata);
  renderEditorPatternList(schema);
};

/* ===================== Export ===================== */

function verlaufAlsText() {
  const liste = ladeVerlauf();
  if (!liste.length) return "Noch keine Serien gespeichert.";
  const zeilen = liste.map(e => {
    const teile = [];
    teile.push(`Datum: ${e.datum || "unbekannt"}`);
    if (e.schemaName) teile.push(`Disziplin: ${e.schemaName}`);
    if (e.modus) teile.push(`Modus: ${e.modus}`);
    if (e.patternName) teile.push(`Muster: ${e.patternName}`);
    if (e.schnitt !== undefined) teile.push(`Gesamtpunktzahl: ${e.schnitt}`);
    if (e.anzahl !== undefined) teile.push(`Anzahl Schuss: ${e.anzahl}`);
    if (e.feels && e.feels.length) teile.push(`Eigene Wahrnehmung: ${e.feels.join(", ")}`);
    if (e.notiz) teile.push(`Notiz: ${e.notiz}`);
    return teile.join("\n");
  });
  const kopf = `Gut Schuss – Trainingsverlauf – exportiert am ${new Date().toLocaleDateString("de-DE")}\n${liste.length} gespeicherte Serie(n)\n`;
  return kopf + "\n" + zeilen.join("\n\n---\n\n");
}

document.getElementById("exportTextBtn").onclick = async () => {
  const text = verlaufAlsText();
  const datum = new Date().toISOString().slice(0, 10);
  const filename = `gut-schuss-verlauf-${datum}.txt`;
  document.getElementById("exportOverlay").classList.remove("open");

  const downloads = window.claude ? await claude.use("downloads").catch(() => null) : null;
  if (!window.claude && lokalerDownload(filename, text)) { markiereExportiert(); return; }
  if (downloads) {
    try {
      await downloads.save({ filename, data: text });
      markiereExportiert();
      return;
    } catch (e) {
      if (e && e.code === "declined") return;
    }
  }
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => {
      alert("Download in dieser Ansicht nicht möglich – der Verlauf wurde stattdessen als Text in die Zwischenablage kopiert.");
      markiereExportiert();
    }).catch(() => { alert(text); });
  } else {
    alert(text);
  }
};

document.getElementById("exportCancelBtn").onclick = () => {
  document.getElementById("exportOverlay").classList.remove("open");
};

document.getElementById("exportOverlay").addEventListener("click", (e) => {
  if (e.target.id === "exportOverlay") document.getElementById("exportOverlay").classList.remove("open");
});

document.getElementById("confirmOverlay").addEventListener("click", (e) => {
  if (e.target.id === "confirmOverlay") document.getElementById("confirmOverlay").classList.remove("open");
});

document.getElementById("exportShareBtn").onclick = async () => {
  const liste = ladeVerlauf();
  const text = JSON.stringify(liste, null, 2);
  const datum = new Date().toISOString().slice(0, 10);
  const filename = `gut-schuss-verlauf-${datum}.json`;
  document.getElementById("exportOverlay").classList.remove("open");

  try {
    const file = new File([text], filename, { type: "application/json" });
    if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({ files: [file], title: "Gut Schuss – Trainingsverlauf" });
      markiereExportiert();
      return;
    }
  } catch (e) {
    if (e && e.name === "AbortError") return; // Nutzer hat Teilen-Menü abgebrochen
    // sonst: weiter zum Fallback unten
  }
  // Fallback, falls Teilen hier nicht verfügbar ist
  document.getElementById("exportDownloadBtn").click();
};

document.getElementById("exportDownloadBtn").onclick = async () => {
  const liste = ladeVerlauf();
  const text = JSON.stringify(liste, null, 2);
  const datum = new Date().toISOString().slice(0, 10);
  const filename = `gut-schuss-verlauf-${datum}.json`;
  document.getElementById("exportOverlay").classList.remove("open");

  const downloads = window.claude ? await claude.use("downloads").catch(() => null) : null;
  if (!window.claude && lokalerDownload(filename, text)) { markiereExportiert(); return; }
  if (downloads) {
    try {
      await downloads.save({ filename, data: text });
      markiereExportiert();
      return;
    } catch (e) {
      if (e && e.code === "declined") return;
      // bei anderen Fehlern (z.B. nicht verfügbar) auf Zwischenablage ausweichen
    }
  }
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => {
      alert("Download in dieser Ansicht nicht möglich – der Verlauf wurde stattdessen in die Zwischenablage kopiert.");
      markiereExportiert();
    }).catch(() => { alert(text); });
  } else {
    alert(text);
  }
};

document.getElementById("exportClipboardBtn").onclick = () => {
  const liste = ladeVerlauf();
  const text = JSON.stringify(liste, null, 2);
  const fertig = () => {
    markiereExportiert();
    const btn = document.getElementById("exportClipboardBtn");
    const old = btn.textContent;
    btn.textContent = "In Zwischenablage kopiert ✓";
    setTimeout(() => {
      btn.textContent = old;
      document.getElementById("exportOverlay").classList.remove("open");
    }, 1200);
  };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(fertig).catch(() => { alert(text); });
  } else {
    alert(text);
  }
};

/* ===================== Init ===================== */

renderAuswertenTab();

// ---------- Als App: Download, Teilen, Offline ----------
function lokalerDownload(filename, text) {
  try {
    const url = URL.createObjectURL(new Blob([text], { type: filename.endsWith(".json") ? "application/json" : "text/plain;charset=utf-8" }));
    const a = document.createElement("a"); a.href = url; a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    return true;
  } catch (e) { return false; }
}
(function () {
  const URL_ = location.origin + location.pathname.replace(/index\.html$/, "");
  const eigeneAdresse = location.protocol.startsWith("http") && !/claude/i.test(location.hostname);
  const TXT = "Probier mal Gut Schuss – der Trainingscoach fürs Sportschießen: Trefferbild eingeben, Ursachen erkennen, passende Trainingstipps bekommen. 🎯 Tipp: Link im Browser öffnen → Teilen → „Zum Home-Bildschirm“, dann ist Gut Schuss wie eine App immer griffbereit.";
  const box = document.getElementById("appShareBox"), inp = document.getElementById("appShareLink"), cp = document.getElementById("appShareCopy");
  document.getElementById("appShareBtn").onclick = async () => {
    if (navigator.share) {
      try { await navigator.share({ title: "Gut Schuss – Trainingscoach", text: TXT, url: URL_ }); return; }
      catch (e) { if (e && e.name === "AbortError") return; }
    }
    inp.value = URL_; box.classList.add("open"); inp.select();
  };
  cp.onclick = async () => {
    let ok = false;
    try { await navigator.clipboard.writeText(TXT + "\n" + URL_); ok = true; } catch (e) { try { inp.select(); ok = document.execCommand("copy"); } catch (e2) {} }
    cp.textContent = ok ? "✓ Kopiert" : "Link markiert";
    setTimeout(() => cp.textContent = "Link kopieren", 2000);
  };
  document.getElementById("appShareClose").onclick = () => box.classList.remove("open");
  box.addEventListener("click", e => { if (e.target === box) box.classList.remove("open"); });
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
})();


/* ===================== Foto-Scan: Einzelschuss-Tabelle erkennen + echtes Trefferbild zeichnen ===================== */
(function () {
  const overlay = document.getElementById("fotoScanOverlay");
  const openBtn = document.getElementById("fotoScanOpenBtn");
  if (!overlay || !openBtn) return; // Elemente nicht vorhanden -> Feature überspringen

  const closeBtn = document.getElementById("fotoScanCloseBtn");
  const pickBtn = document.getElementById("fotoScanPickBtn");
  const fileInput = document.getElementById("fotoScanInput");
  const statusEl = document.getElementById("fotoScanStatus");
  const previewEl = document.getElementById("fotoScanPreview");
  const rawText = document.getElementById("fotoScanRawText");

  const step1 = document.getElementById("fotoScanStep1");
  const step2 = document.getElementById("fotoScanStep2");
  const tableBody = document.getElementById("fotoScanTableBody");
  const targetPreview = document.getElementById("fotoScanTargetPreview");

  const cropWrap = document.getElementById("cropWrap");
  const cropImg = document.getElementById("cropImg");
  const cropBox = document.getElementById("cropBox");
  const cropHandle = document.getElementById("cropHandle");
  const cropHint = document.getElementById("cropHint");
  const cropActions = document.getElementById("cropActions");

  const RICHTUNGS_OPTIONEN = ["", "N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  const PFEILE_ZU_RICHTUNG = {"↑":"N","↗":"NE","→":"E","↘":"SE","↓":"S","↙":"SW","←":"W","↖":"NW"};

  const crop = { rect: { x: 0.45, y: 0.1, w: 0.55, h: 0.8 }, dragMode: null, dragStart: null };

  function setFotoStatus(text, kind) {
    statusEl.textContent = text || "";
    statusEl.className = "fotoscan-status" + (kind ? " " + kind : "");
  }

  function resetUeberlay() {
    step1.style.display = "block";
    step2.style.display = "none";
    cropWrap.style.display = "none";
    cropHint.style.display = "none";
    cropActions.style.display = "none";
    previewEl.style.display = "none";
    rawText.textContent = "";
    tableBody.innerHTML = "";
    targetPreview.innerHTML = "";
    setFotoStatus("");
  }

  function openOverlay() { resetUeberlay(); overlay.classList.add("open"); }
  function closeOverlay() { overlay.classList.remove("open"); resetUeberlay(); }

  openBtn.onclick = openOverlay;
  closeBtn.onclick = closeOverlay;
  overlay.addEventListener("click", (e) => { if (e.target === overlay) closeOverlay(); });

  pickBtn.onclick = () => fileInput.click();

  function applyCropRectToDom() {
    const r = crop.rect;
    cropBox.style.left = (r.x * 100) + "%";
    cropBox.style.top = (r.y * 100) + "%";
    cropBox.style.width = (r.w * 100) + "%";
    cropBox.style.height = (r.h * 100) + "%";
  }

  cropBox.addEventListener("pointerdown", (e) => {
    if (e.target === cropHandle) return;
    e.preventDefault();
    crop.dragMode = "move";
    crop.dragStart = { x: e.clientX, y: e.clientY, rect: { ...crop.rect } };
    cropBox.setPointerCapture(e.pointerId);
  });
  cropHandle.addEventListener("pointerdown", (e) => {
    e.preventDefault(); e.stopPropagation();
    crop.dragMode = "resize";
    crop.dragStart = { x: e.clientX, y: e.clientY, rect: { ...crop.rect } };
    cropHandle.setPointerCapture(e.pointerId);
  });
  cropWrap.addEventListener("pointermove", (e) => {
    if (!crop.dragMode) return;
    const wrapRect = cropWrap.getBoundingClientRect();
    const dxPct = (e.clientX - crop.dragStart.x) / wrapRect.width;
    const dyPct = (e.clientY - crop.dragStart.y) / wrapRect.height;
    if (crop.dragMode === "move") {
      let x = crop.dragStart.rect.x + dxPct, y = crop.dragStart.rect.y + dyPct;
      x = Math.max(0, Math.min(1 - crop.rect.w, x));
      y = Math.max(0, Math.min(1 - crop.rect.h, y));
      crop.rect.x = x; crop.rect.y = y;
    } else if (crop.dragMode === "resize") {
      // Der Ziehpunkt sitzt unten LINKS: Ziehen nach links/unten vergrößert
      // den Rahmen, dabei bleibt die rechte Kante fix (x wandert mit).
      const rechtsKante = crop.dragStart.rect.x + crop.dragStart.rect.w;
      let w = crop.dragStart.rect.w - dxPct, h = crop.dragStart.rect.h + dyPct;
      w = Math.max(0.1, Math.min(rechtsKante, w));
      h = Math.max(0.1, Math.min(1 - crop.rect.y, h));
      crop.rect.x = rechtsKante - w;
      crop.rect.w = w; crop.rect.h = h;
    }
    applyCropRectToDom();
  });
  const endDrag = () => { crop.dragMode = null; };
  cropWrap.addEventListener("pointerup", endDrag);
  cropWrap.addEventListener("pointercancel", endDrag);

  // iPhones speichern Fotos standardmäßig als HEIC/HEIF. Browser können HEIC
  // nicht als <img src> anzeigen und Tesseract/Canvas können es nicht
  // verarbeiten - ohne Konvertierung bleibt die Vorschau leer und der
  // Crop-/OCR-Ablauf arbeitet mit einem kaputten Bild. Daher hier vorab zu
  // JPEG konvertieren, falls nötig.
  function istHeicDatei(file) {
    const typ = (file.type || "").toLowerCase();
    const name = (file.name || "").toLowerCase();
    return typ.includes("heic") || typ.includes("heif") || name.endsWith(".heic") || name.endsWith(".heif");
  }

  async function alsJpegFile(file) {
    if (!istHeicDatei(file)) return file;
    if (typeof window.heic2any !== "function") {
      setFotoStatus("HEIC-Foto erkannt, aber Konvertierung konnte nicht geladen werden. Bitte als JPEG/PNG exportieren und erneut versuchen.", "err");
      return file;
    }
    setFotoStatus("HEIC-Foto wird umgewandelt …");
    try {
      const ergebnis = await window.heic2any({ blob: file, toType: "image/jpeg", quality: 0.92 });
      const blob = Array.isArray(ergebnis) ? ergebnis[0] : ergebnis;
      return new File([blob], (file.name || "foto") + ".jpg", { type: "image/jpeg" });
    } catch (err) {
      setFotoStatus("HEIC-Umwandlung fehlgeschlagen: " + (err && err.message ? err.message : "unbekannter Fehler"), "err");
      return file;
    }
  }

  async function openCropEditor(fileRoh) {
    const file = await alsJpegFile(fileRoh);
    const url = URL.createObjectURL(file);
    cropImg.onload = () => {
      crop.rect = { x: 0.45, y: 0.1, w: 0.55, h: 0.8 };
      applyCropRectToDom();
    };
    cropImg.onerror = () => {
      setFotoStatus("Foto konnte nicht geladen werden. Bitte anderes Format probieren (z.B. JPEG/PNG).", "err");
    };
    cropImg.src = url;
    cropWrap.style.display = "block";
    cropHint.style.display = "block";
    cropActions.style.display = "flex";
    previewEl.style.display = "none";
    setFotoStatus("Rahmen über die gesamte Tabelle (alle Zeilen) ziehen, dann bestätigen.");
  }

  function cropToCanvas(imgEl, rect) {
    const naturalW = imgEl.naturalWidth, naturalH = imgEl.naturalHeight;
    const sx = rect.x * naturalW, sy = rect.y * naturalH;
    const sw = rect.w * naturalW, sh = rect.h * naturalH;
    // Zielbreite: Die Pfeilsymbole sind winzig (wenige Pixel), daher muss der
    // Ausschnitt deutlich hochskaliert werden, besonders wenn der Nutzer einen
    // größeren Bereich (z.B. ganzer Monitor statt nur Tabelle) zuschneidet.
    // 2600px statt vorher 1400px, und nie herunterskalieren (nur vergrößern).
    const scale = Math.max(1, 2600 / sw);
    const outW = Math.round(sw * scale), outH = Math.round(sh * scale);
    const canvas = document.createElement("canvas");
    canvas.width = outW; canvas.height = outH;
    const ctx = canvas.getContext("2d");
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(imgEl, sx, sy, sw, sh, 0, 0, outW, outH);
    return canvas;
  }

  // ---------------------------------------------------------------------------
  // Pfeilrichtung per Bildanalyse (nicht Text-OCR): Tesseract erkennt die kleinen
  // Pfeilsymbole fast nie korrekt als Zeichen. Stattdessen wird rechts neben dem
  // (zuverlässig erkannten) Ringwert ein Bildausschnitt genommen, binarisiert,
  // der größte zusammenhängende dunkle Fleck (= Pfeil, nicht Trennlinie/Rand)
  // isoliert und per morphologischer Erosion der dickere Pfeilkopf vom dünnen
  // Schaft unterschieden, um die tatsächliche Richtung (nicht nur die Achse) zu
  // bestimmen.
  function ctxFromCanvas(canvas) {
    return canvas.getContext("2d");
  }

  // Extrahiert eine Schwarz/Weiß-Maske (true = dunkler Pixel) aus einem Bildausschnitt.
  function binarizeRegion(sourceCanvas, x0, y0, x1, y1, threshold) {
    x0 = Math.max(0, Math.round(x0)); y0 = Math.max(0, Math.round(y0));
    x1 = Math.min(sourceCanvas.width, Math.round(x1)); y1 = Math.min(sourceCanvas.height, Math.round(y1));
    const w = x1 - x0, h = y1 - y0;
    if (w <= 2 || h <= 2) return null;
    const ctx = ctxFromCanvas(sourceCanvas);
    const imgData = ctx.getImageData(x0, y0, w, h);
    const mask = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) {
      const r = imgData.data[i * 4], g = imgData.data[i * 4 + 1], b = imgData.data[i * 4 + 2];
      const gray = 0.299 * r + 0.587 * g + 0.114 * b;
      mask[i] = gray < threshold ? 1 : 0;
    }
    return { mask, w, h };
  }

  // Connected-Components-Labeling (4er-Nachbarschaft, iterativ mit Stack statt Rekursion).
  function labelBlobs(mask, w, h) {
    const labels = new Int32Array(w * h).fill(0);
    let nextLabel = 0;
    const blobSizes = [];
    const stack = [];
    for (let start = 0; start < w * h; start++) {
      if (!mask[start] || labels[start] !== 0) continue;
      nextLabel++;
      let size = 0;
      stack.push(start);
      labels[start] = nextLabel;
      while (stack.length) {
        const idx = stack.pop();
        size++;
        const x = idx % w, y = (idx / w) | 0;
        const neighbors = [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]];
        for (const [nx, ny] of neighbors) {
          if (nx < 0 || nx >= w || ny < 0 || ny >= h) continue;
          const nIdx = ny * w + nx;
          if (mask[nIdx] && labels[nIdx] === 0) {
            labels[nIdx] = nextLabel;
            stack.push(nIdx);
          }
        }
      }
      blobSizes.push(size);
    }
    return { labels, blobSizes, numBlobs: nextLabel };
  }

  // Morphologische Erosion (quadratische 3x3-Nachbarschaft, mehrere Iterationen):
  // dünne Strukturen (Pfeilschaft) verschwinden, dicke (Pfeilkopf) bleiben übrig.
  function erode(mask, w, h, iterations) {
    let current = mask;
    for (let it = 0; it < iterations; it++) {
      const next = new Uint8Array(w * h);
      let any = false;
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const idx = y * w + x;
          if (!current[idx]) continue;
          let keep = true;
          for (let dy = -1; dy <= 1 && keep; dy++) {
            for (let dx = -1; dx <= 1 && keep; dx++) {
              const nx = x + dx, ny = y + dy;
              if (nx < 0 || nx >= w || ny < 0 || ny >= h || !current[ny * w + nx]) keep = false;
            }
          }
          if (keep) { next[idx] = 1; any = true; }
        }
      }
      if (!any) return current; // weiter erodieren würde alles löschen -> vorherigen Stand behalten
      current = next;
    }
    return current;
  }

  // Bestimmt den Winkel (Grad, 0=rechts/E, 90=unten/S, Bildkoordinaten) der
  // Pfeilrichtung aus einer binären Maske, oder null wenn nicht eindeutig.
  function pfeilWinkelAusMaske(mask, w, h) {
    const { labels, blobSizes, numBlobs } = labelBlobs(mask, w, h);
    if (numBlobs === 0) return null;

    // Für jeden Blob die Bounding-Box ermitteln, um Rahmen-/Linienartefakte
    // (z.B. der Monitor-/Tabellenrand rechts in der Suchregion) vom
    // eigentlichen Pfeil zu unterscheiden: Der Pfeil ist eine kompakte,
    // moderat große Form; ein Rahmenstück berührt dagegen typischerweise den
    // oberen UND unteren Rand der Suchregion gleichzeitig (es läuft über die
    // ganze Höhe durch) und/oder ist deutlich breiter als hoch im Verhältnis
    // zu seiner Pixelzahl (dünn und lang). Einfach den GRÖSSTEN Blob zu
    // nehmen (frühere Version) wählte in der Praxis oft fälschlich so ein
    // Rahmenstück statt des kleineren, aber bedeutungsvollen Pfeils.
    const bbox = new Array(numBlobs + 1).fill(null);
    for (let i = 0; i < w * h; i++) {
      const lbl = labels[i];
      if (!lbl) continue;
      const x = i % w, y = (i / w) | 0;
      if (!bbox[lbl]) bbox[lbl] = { minX: x, maxX: x, minY: y, maxY: y };
      else {
        const b = bbox[lbl];
        if (x < b.minX) b.minX = x; if (x > b.maxX) b.maxX = x;
        if (y < b.minY) b.minY = y; if (y > b.maxY) b.maxY = y;
      }
    }

    let bestLabel = null, bestScore = -Infinity;
    for (let lbl = 1; lbl <= numBlobs; lbl++) {
      const size = blobSizes[lbl - 1];
      if (size < 15) continue; // zu klein, vermutlich Rauschen
      const b = bbox[lbl];
      const bw = b.maxX - b.minX + 1, bh = b.maxY - b.minY + 1;
      // Rahmen-/Linienstücke laufen durch (fast) die ganze Höhe/Breite der
      // Region durch - solche Blobs ausschließen.
      if (bh >= h * 0.9 || bw >= w * 0.9) continue;
      // Fülldichte der Bounding-Box: ein Pfeil (Kopf+Schaft) füllt seine Box
      // nur teilweise, ein breiter Balken dagegen fast vollständig - trotzdem
      // kein hartes Kriterium, nur zur Bevorzugung kompakter Formen.
      const fuellgrad = size / (bw * bh);
      // Weiter links liegende Blobs bevorzugen (der Pfeil sitzt direkt neben
      // dem Ringwert, Rahmen/Artefakte liegen meist weiter rechts in der
      // Region), kombiniert mit der Größe als sekundäres Kriterium.
      const score = -b.minX + size * 0.2 - fuellgrad * 200;
      if (score > bestScore) { bestScore = score; bestLabel = lbl; }
    }
    if (bestLabel === null) return null;

    const arrowMask = new Uint8Array(w * h);
    let sumX = 0, sumY = 0, n = 0;
    for (let i = 0; i < w * h; i++) {
      if (labels[i] === bestLabel) {
        arrowMask[i] = 1;
        sumX += i % w; sumY += (i / w) | 0; n++;
      }
    }
    const cx = sumX / n, cy = sumY / n;

    // Erosion bis nur noch der dicke Kopf übrig ist (mind. 8 Pixel, sonst eine
    // Stufe weniger erodieren).
    let eroded = null;
    for (let iters = 6; iters >= 1; iters--) {
      const candidate = erode(arrowMask, w, h, iters);
      let count = 0;
      for (let i = 0; i < candidate.length; i++) count += candidate[i];
      if (count >= 8) { eroded = candidate; break; }
    }
    if (!eroded) return null;

    let headSumX = 0, headSumY = 0, headN = 0;
    for (let i = 0; i < w * h; i++) {
      if (eroded[i]) { headSumX += i % w; headSumY += (i / w) | 0; headN++; }
    }
    const headX = headSumX / headN, headY = headSumY / headN;

    const dx = headX - cx, dy = headY - cy;
    if (Math.hypot(dx, dy) < 1) return null;
    return Math.atan2(dy, dx) * 180 / Math.PI;
  }

  function winkelZuRichtung(angle) {
    if (angle === null || angle === undefined) return "";
    const dirs = ["E", "SE", "S", "SW", "W", "NW", "N", "NE"];
    let a = ((angle + 22.5) % 360 + 360) % 360;
    const idx = Math.floor(a / 45);
    const RICHTUNG_ALIAS = { E: "E", SE: "SE", S: "S", SW: "SW", W: "W", NW: "NW", N: "N", NE: "NE" };
    return RICHTUNG_ALIAS[dirs[idx]] || "";
  }

  // Erkennt pro Tabellenzeile den Innenzehner-Punkt: ein kleiner, isolierter
  // dunkler Fleck direkt über/neben dem Ringwert, unabhängig vom Pfeil-Blob.
  function hatInnenzehnerPunkt(sourceCanvas, ringLeft, ringTop, ringWidth, ringHeight, threshold) {
    // Punkt sitzt typischerweise leicht oberhalb/rechts vom Ringwert-Text.
    const region = binarizeRegion(sourceCanvas, ringLeft + ringWidth * 0.75, ringTop - ringHeight * 0.35, ringLeft + ringWidth * 1.05, ringTop + ringHeight * 0.25, threshold);
    if (!region) return false;
    const { labels, blobSizes, numBlobs } = labelBlobs(region.mask, region.w, region.h);
    // Ein kleiner, kompakter Blob (nicht zu groß, nicht zu klein) deutet auf den Punkt hin.
    return blobSizes.some((s) => s >= 3 && s <= Math.max(30, region.w * region.h * 0.25));
  }

  // Tesseract.js v5 liefert Wörter standardmäßig nicht mehr als flaches
  // data.words-Array, sondern verschachtelt unter data.blocks[].paragraphs[]
  // .lines[].words[]. Diese Funktion holt sie da heraus (mit Fallback auf ein
  // eventuelles flaches data.words, falls sich das API nochmal ändert).
  function extrahiereWoerter(data) {
    if (Array.isArray(data.words) && data.words.length) return data.words;
    const ergebnis = [];
    (data.blocks || []).forEach((block) => {
      (block.paragraphs || []).forEach((p) => {
        (p.lines || []).forEach((line) => {
          (line.words || []).forEach((w) => ergebnis.push(w));
        });
      });
    });
    return ergebnis;
  }

  async function scanTabelle(canvas) {
    rawText.textContent = "";
    previewEl.src = canvas.toDataURL("image/png");
    previewEl.style.display = "block";

    if (!window.Tesseract) {
      setFotoStatus("Texterkennung konnte nicht geladen werden. Internetverbindung prüfen.", "err");
      return;
    }
    setFotoStatus("Tabelle wird analysiert …");
    try {
      const { data } = await window.Tesseract.recognize(canvas, "deu", {
        logger: (m) => {
          if (m.status && typeof m.progress === "number") {
            setFotoStatus(`${m.status} … ${Math.round(m.progress * 100)}%`);
          }
        },
      });
      const text = data.text || "";
      rawText.textContent = text.trim() || "(kein Text erkannt)";

      // Rechten Rand (Monitorrahmen/Tabellenkante) sicher ausklammern, da er die
      // Pfeil-Bildanalyse sonst durch einen schwarzen Rand-Blob verfälscht.
      const safeRightEdge = canvas.width - Math.max(20, canvas.width * 0.02);

      const woerter = extrahiereWoerter(data).filter((wd) => wd.confidence > 35 && wd.text && wd.text.trim());

      // Vertikale Mitte jeder erkannten Ringwert-Zeile vorab sammeln, um die
      // Pfeil-Suchregion später auf die eigene Zeile begrenzen zu können -
      // sonst kann die Region bei ungenauer OCR-Zeilenhöhe in eine Nachbar-
      // zeile hineinreichen und deren Pfeil/IZ-Punkt miterfassen (beobachtet:
      // falsche Richtung, weil die Region eine Zeile zu hoch/tief reichte).
      const ringZeilenY = [];
      woerter.forEach((wd) => {
        const txt = wd.text.trim();
        const rm = txt.match(/^(\d{1,2})[.,:;](\d)/);
        if (!rm) return;
        const ringVal = parseKommaZahl(rm[1] + "," + rm[2]);
        if (isNaN(ringVal) || ringVal < 0 || ringVal > 11) return;
        ringZeilenY.push((wd.bbox.y0 + wd.bbox.y1) / 2);
      });
      ringZeilenY.sort((a, b) => a - b);

      const schuesse = [];
      woerter.forEach((wd) => {
        const txt = wd.text.trim();
        // Trennzeichen zwischen Ring-Vorkomma- und Nachkommastelle wird von
        // Tesseract manchmal als ":" oder ";" statt "." / "," gelesen
        // (z.B. "10:3" statt "10.3").
        const m = txt.match(/^(\d{1,2})[.,:;](\d)/);
        if (!m) return;
        const ring = parseKommaZahl(m[1] + "," + m[2]);
        if (isNaN(ring) || ring < 0 || ring > 11) return;
        const { x0, y0, x1, y1 } = wd.bbox;
        const vollBreite = x1 - x0, ringHeight = y1 - y0;
        // Ring und Pfeil werden von Tesseract oft als EIN Wort erkannt
        // (z.B. "10.5°+" für Ring 10.5 + Innenzehner-Punkt + Pfeil). In dem
        // Fall zeigt x1 nicht das Ende des Ringwerts, sondern das Ende des
        // ganzen Pfeil-Mülls - die Pfeil-Suche würde dann im Leeren starten.
        // Schätzung: reine Ringwert-Breite proportional zur Zeichenzahl von
        // "m[0]" (z.B. "10.5") relativ zur Gesamtzeichenzahl des Worts.
        const ringZeichen = m[0].length;
        const gesamtZeichen = Math.max(ringZeichen, txt.length);
        const ringWidth = gesamtZeichen > ringZeichen
          ? vollBreite * (ringZeichen / gesamtZeichen)
          : vollBreite;
        const ringX1 = x0 + ringWidth;

        // Teiler-Wert: auf derselben Zeile links vom Ringwert. Die Zeilennummer-
        // Spalte (1-99) steht noch weiter links als der Teiler, daher wird ein
        // Mindestabstand von der Ringwert-Box verlangt, um sie auszuschließen.
        // Tesseract verschluckt bei diesem Wert öfter den Dezimalpunkt (z.B.
        // "7897T" statt "789.7T"), daher wird die Nachkommastelle NICHT verlangt -
        // stattdessen zählt nur die Spaltenposition. Von mehreren Kandidaten in
        // der Zeile den NÄCHSTGELEGENEN (aber nicht zu nahen) zur Ringwert-Box nehmen.
        // Maximalabstand für die Teiler-Suche als Bruchteil der Canvas-Breite
        // (nicht der Ringwert-Breite!) - letztere kann durch OCR-Fehler (Pfeil
        // versehentlich mit im Ringwort) stark schwanken und den Suchradius
        // unkontrolliert aufblähen, was zu falschen Treffern führt.
        const maxTeilerAbstand = canvas.width * 0.35;
        let teiler = NaN;
        let teilerKandidat = null, teilerAbstand = Infinity;
        woerter.forEach((other) => {
          if (other === wd) return;
          const oy = (other.bbox.y0 + other.bbox.y1) / 2;
          const sameRow = Math.abs(oy - (y0 + y1) / 2) < ringHeight * 0.8;
          // Kleine Toleranz (5% der Ringhöhe) für minimale Box-Überlappungen
          // durch OCR-Ungenauigkeit, die sonst einen gültigen Teiler-Kandidaten
          // direkt neben dem Ring fälschlich ausschließen würde.
          if (!sameRow || other.bbox.x1 >= x0 + ringHeight * 0.05) return;
          if (x0 - other.bbox.x1 > maxTeilerAbstand) return; // zu weit weg = Zeilennummer-Spalte o.ä.
          if (other.text.includes("/")) return; // Zeilennummer-Spalte (z.B. "23/1000") nie als Teiler nehmen
          // Teiler hat 3-5 Ziffern - ^...$ statt Teilstring-Suche, da sonst
          // z.B. "23/1000" (ohne "/" wäre "231000") fälschlich matchen würde.
          // Punkt/Komma UND ein abschließendes "T" (Teiler-Einheit) werden vor
          // der Prüfung entfernt, da sonst z.B. "306.8T" (gültiger Teiler)
          // fälschlich abgelehnt würde.
          const nurZiffern = other.text.replace(/[.,]/g, "").replace(/[Tt]$/, "");
          if (!/^\d{3,5}$/.test(nurZiffern)) return;
          const abstand = x0 - other.bbox.x1;
          if (abstand < teilerAbstand) { teilerAbstand = abstand; teilerKandidat = other; }
        });
        if (teilerKandidat) {
          // Dezimalstelle einfügen: letzte Ziffer ist die Nachkommastelle.
          // Ausnahme: Tesseract liest das abschließende "T" (Teiler-Einheit)
          // manchmal selbst als Ziffer (z.B. "373.4T" -> "37341"). Enthält der
          // Rohtext ein "T" (an beliebiger Stelle, meist am Ende), wird davor
          // abgeschnitten, statt die letzte Ziffer fälschlich als Dezimalstelle
          // zu nehmen.
          let roh = teilerKandidat.text;
          const tIndex = roh.search(/[Tt](?!\d)/);
          if (tIndex > 0) roh = roh.slice(0, tIndex);
          const digitsOnly = roh.replace(/[^\d]/g, "");
          // Teiler-Werte liegen typischerweise zwischen 0 und ca. 2500 (1/100mm);
          // bei 5 Ziffern vor dem Einfügen der Dezimalstelle wäre das Ergebnis
          // immer > 1000 - plausibler ist dann, dass eine Ziffer zu viel gelesen
          // wurde. In dem Fall nur die ersten 4 Ziffern verwenden.
          const verwendet = digitsOnly.length > 4 ? digitsOnly.slice(0, 4) : digitsOnly;
          if (verwendet.length >= 2) {
            teiler = parseKommaZahl(verwendet.slice(0, -1) + "," + verwendet.slice(-1));
          }
        }

        // Pfeil-Suchbereich bestimmen.
        //
        // Erkenntnis aus echten Testfotos: Der Pfeil ist auf dem DISAG-Monitor
        // sehr klein und dünn und klebt oft direkt am Ringwert, ohne sichtbaren
        // Zwischenraum. Tesseract erkennt ihn deshalb in den allermeisten Fällen
        // GAR NICHT als eigenes Textzeichen - er wird entweder komplett
        // ignoriert oder optisch ins Ringwort hineingemischt (z.B. "10,4" obwohl
        // ein "→"-Pfeil direkt danach folgt). Eine Suchregion, die nur bis knapp
        // hinter einen gefundenen Text-Kandidaten reicht, bleibt dadurch in der
        // Mehrzahl der Zeilen zu schmal oder leer.
        //
        // Deshalb: Die Suchregion wird IMMER großzügig und rein geometrisch
        // bestimmt (ab Ringende bis zum sicheren rechten Bildrand der Zeile) -
        // das kostet nichts, da binarizeRegion/pfeilWinkelAusMaske ohnehin nur
        // den größten zusammenhängenden dunklen Blob in der Region auswerten.
        // Ein gefundenes Pfeil-Müll-Wort (z.B. "7", "t", "+", "*", "%", "?")
        // wird nur noch genutzt, um die Region ggf. zusätzlich zu erweitern
        // (falls der Pfeil weiter rechts liegt als die geometrische Schätzung),
        // nie um sie einzuschränken.
        const pfeilKandidat = woerter.find((other) => {
          if (other === wd) return false;
          const oy = (other.bbox.y0 + other.bbox.y1) / 2;
          const sameRow = Math.abs(oy - (y0 + y1) / 2) < ringHeight * 0.8;
          if (!sameRow) return false;
          if (other.bbox.x0 < ringX1 - ringWidth * 0.1) return false; // muss rechts vom Ring liegen
          if (other.bbox.x0 - ringX1 > ringWidth * 2.5) return false; // nicht zu weit weg
          return other.text.trim().length <= 3; // Pfeil-Müll ist meist 1-3 Zeichen
        });

        const pad = ringHeight * 0.3;
        let ax0 = ringX1 + ringWidth * 0.03;
        // Geometrischer Grundbereich: reicht bis zum sicheren rechten Rand,
        // typischerweise deckt das die ganze IZ-Punkt+Pfeil-Spalte ab.
        let ax1 = safeRightEdge;
        let ay0 = y0 - ringHeight * 0.2;
        let ay1 = y1 + ringHeight * 0.2;
        if (pfeilKandidat) {
          // Region bei Bedarf erweitern (nie einschränken), falls der
          // gefundene Kandidat außerhalb der geometrischen Schätzung liegt.
          ax0 = Math.min(ax0, pfeilKandidat.bbox.x0 - pad);
          ax1 = Math.max(ax1, Math.min(pfeilKandidat.bbox.x1 + pad, safeRightEdge));
          ay0 = Math.min(ay0, pfeilKandidat.bbox.y0 - pad);
          ay1 = Math.max(ay1, pfeilKandidat.bbox.y1 + pad);
        }
        ax0 = Math.max(ringX1, ax0);

        // y-Spanne hart auf die eigene Zeile begrenzen: nie weiter als bis zur
        // Mitte zur nächsten/vorherigen Ringwert-Zeile reichen. Ohne diese
        // Begrenzung kann die Region bei ungenauer OCR-Zeilenhöhe in eine
        // Nachbarzeile hineinreichen und deren Pfeil/IZ-Punkt statt des
        // eigenen erfassen (beobachtete Ursache für falsche Richtungen trotz
        // korrekt erkanntem Ringwert).
        const eigeneY = (y0 + y1) / 2;
        const andereY = ringZeilenY.filter((v) => Math.abs(v - eigeneY) > 1);
        let naechsteObenY = -Infinity, naechsteUntenY = Infinity;
        andereY.forEach((v) => {
          if (v < eigeneY && v > naechsteObenY) naechsteObenY = v;
          if (v > eigeneY && v < naechsteUntenY) naechsteUntenY = v;
        });
        if (naechsteObenY > -Infinity) ay0 = Math.max(ay0, (naechsteObenY + eigeneY) / 2);
        if (naechsteUntenY < Infinity) ay1 = Math.min(ay1, (naechsteUntenY + eigeneY) / 2);

        let richtung = "";
        let debugRegionInfo = null;
        if (ax1 - ax0 > 15) {
          const region = binarizeRegion(canvas, ax0, ay0, ax1, ay1, 100);
          if (region) {
            const angle = pfeilWinkelAusMaske(region.mask, region.w, region.h);
            richtung = winkelZuRichtung(angle);
            debugRegionInfo = { region, ax0, ay0, ax1, ay1, angle, richtung };
          }
        }

        // Innenzehner-Punkt wird (noch) nicht automatisch erkannt - zu schwer von
        // Pfeilbestandteilen zu unterscheiden. Nutzer setzt den Haken bei Bedarf
        // selbst in der Tabelle.
        const iz = false;
        schuesse.push({ teiler, ring, richtung, iz, _y: y0, _debug: debugRegionInfo });
      });

      // Nach vertikaler Position sortieren (Zeilenreihenfolge im Foto).
      schuesse.sort((a, b) => a._y - b._y);
      const debugRegionen = schuesse.map((s) => s._debug);
      schuesse.forEach((s) => { delete s._y; delete s._debug; });

      // Bei einer normal scharfen, eng zugeschnittenen Aufnahme liefert
      // Tesseract pro Tabellenzeile mehrere Wörter (Schussnummer, Teiler,
      // Ring, ggf. Pfeil-Müll) - typischerweise 60-90+ bei 9-10 Zeilen. Eine
      // sehr niedrige Wortanzahl ist ein zuverlässiges Warnsignal für ein
      // Problemfoto: z.B. ein Moiré-Muster (schillernde Wellenstreifen durch
      // Interferenz zwischen Kamerasensor und Bildschirm-Pixelraster, kann
      // auch bei ganz normalen Fotos ohne Zoom auftreten, abhängig vom
      // genauen Kamera-Abstand/-Winkel), starke Unschärfe oder ein zu weiter
      // Zuschnitt (Tabelle nimmt nur einen kleinen Teil des Bilds ein).
      const wenigeWoerter = woerter.length < 20;
      if (schuesse.length === 0) {
        setFotoStatus("Keine Tabellenzeilen erkannt. Bitte Rahmen enger/größer setzen oder Zeilen unten manuell eintragen.", "err");
      } else if (wenigeWoerter) {
        setFotoStatus(
          `Nur ${schuesse.length} Schuss erkannt, und insgesamt sehr wenig Text gefunden (${woerter.length} Wörter). ` +
          "Das Foto ist evtl. unscharf, hat ein Schlieren-/Moiré-Muster oder der Rahmen war zu weit gefasst. " +
          "Falls viele Zeilen fehlen: neues Foto direkt und ruhig vor dem Monitor machen (nicht gezoomt) und den Rahmen eng nur um die Tabelle ziehen.",
          "err"
        );
      } else {
        setFotoStatus(`${schuesse.length} Schuss erkannt. Bitte jede Zeile prüfen – vor allem die Richtung.`, "ok");
      }
      zeigeTabelle(schuesse);

      // Debug-Infos auch in Schritt 2 sichtbar machen, da das Rohtext-Feld aus
      // Schritt 1 nach dem Umschalten verborgen ist.
      const rawText2 = document.getElementById("fotoScanRawText2");
      if (rawText2) {
        const wortListe = woerter
          .map((w) => `"${w.text}" @(${Math.round(w.bbox.x0)},${Math.round(w.bbox.y0)}) conf=${Math.round(w.confidence)}`)
          .join("\n");
        rawText2.textContent =
          "--- Rohtext ---\n" + (text.trim() || "(kein Text erkannt)") +
          "\n\n--- Erkannte Wörter (" + woerter.length + ") ---\n" + wortListe;
      }

      // Debug: binarisierte Pfeil-Suchregion pro Zeile als kleines Bild zeigen,
      // damit sichtbar wird, was die Bildanalyse tatsächlich als Pixel bekommt
      // (z.B. ob der Pfeil wirklich in der Region liegt oder ob stattdessen ein
      // Rahmen-/Linienartefakt den größten Blob stellt).
      const debugBilder = document.getElementById("fotoScanDebugBilder");
      if (debugBilder) {
        debugBilder.innerHTML = "";
        debugRegionen.forEach((info, i) => {
          if (!info) return;
          const { region, angle, richtung } = info;
          const dbgCanvas = document.createElement("canvas");
          dbgCanvas.width = region.w;
          dbgCanvas.height = region.h;
          dbgCanvas.style.cssText = "border:1px solid #ccc; margin:2px; image-rendering:pixelated; width:" + (region.w * 2) + "px; height:" + (region.h * 2) + "px;";
          const dctx = dbgCanvas.getContext("2d");
          const imgData = dctx.createImageData(region.w, region.h);
          for (let p = 0; p < region.mask.length; p++) {
            const v = region.mask[p] ? 0 : 255;
            imgData.data[p * 4] = v; imgData.data[p * 4 + 1] = v; imgData.data[p * 4 + 2] = v; imgData.data[p * 4 + 3] = 255;
          }
          dctx.putImageData(imgData, 0, 0);
          const wrap = document.createElement("div");
          wrap.style.cssText = "display:inline-block; text-align:center; font-size:0.7rem; margin:4px; vertical-align:top;";
          wrap.appendChild(dbgCanvas);
          const label = document.createElement("div");
          label.textContent = "Zeile " + (i + 1) + ": " + (richtung || "?") + " (" + (angle === null ? "–" : Math.round(angle) + "°") + ")";
          wrap.appendChild(label);
          debugBilder.appendChild(wrap);
        });
      }
    } catch (err) {
      setFotoStatus("Texterkennung fehlgeschlagen: " + (err && err.message ? err.message : "unbekannter Fehler"), "err");
      zeigeTabelle([]);
    }
  }

  function dirSelectHtml(selected) {
    return RICHTUNGS_OPTIONEN.map(d => `<option value="${d}" ${d===selected?"selected":""}>${d || "–"}</option>`).join("");
  }

  function addFotoScanRow(prefill) {
    const tr = document.createElement("tr");
    const nr = tableBody.children.length + 1;
    tr.innerHTML = `
      <td class="fs-nr">${nr}</td>
      <td><input type="text" class="fs-teiler" inputmode="decimal" value="${prefill && !isNaN(prefill.teiler) ? prefill.teiler : ""}"></td>
      <td><input type="text" class="fs-ring" inputmode="decimal" value="${prefill && !isNaN(prefill.ring) ? prefill.ring : ""}"></td>
      <td><select class="fs-richtung">${dirSelectHtml(prefill ? prefill.richtung : "")}</select></td>
      <td style="text-align:center;"><input type="checkbox" class="fs-iz" ${prefill && prefill.iz ? "checked" : ""}></td>
      <td><span class="delete-link fs-remove">✕</span></td>
    `;
    tr.querySelector(".fs-remove").onclick = () => { tr.remove(); renumberFotoScanRows(); zeichneVorschau(); };
    ["fs-teiler","fs-ring","fs-richtung","fs-iz"].forEach(cls => {
      tr.querySelector("." + cls).addEventListener("input", zeichneVorschau);
      tr.querySelector("." + cls).addEventListener("change", zeichneVorschau);
    });
    tableBody.appendChild(tr);
  }

  function renumberFotoScanRows() {
    Array.from(tableBody.children).forEach((tr, i) => { tr.querySelector(".fs-nr").textContent = i + 1; });
  }

  function zeigeTabelle(schuesse) {
    tableBody.innerHTML = "";
    if (schuesse.length === 0) addFotoScanRow();
    else schuesse.forEach(s => addFotoScanRow(s));
    step1.style.display = "none";
    step2.style.display = "block";
    zeichneVorschau();
  }

  function leseSchuesseAusTabelle() {
    return Array.from(tableBody.children).map(tr => {
      const teiler = parseKommaZahl(tr.querySelector(".fs-teiler").value.replace(".", ","));
      const ring = parseKommaZahl(tr.querySelector(".fs-ring").value.replace(".", ","));
      const richtung = tr.querySelector(".fs-richtung").value;
      const iz = tr.querySelector(".fs-iz").checked;
      return { teiler, ring, richtung, iz };
    }).filter(s => !isNaN(s.teiler) && !isNaN(s.ring));
  }

  // Zeichnet die echten Trefferpunkte (aus Teiler + Richtung berechnet) auf eine Zielscheibe.
  function svgAusSchuessen(schuesse, renderSize) {
    renderSize = renderSize || 220;
    const size = 220, cx = 110, cy = 110, ringR = 90;
    const punkte = schuesse.map(s => {
      const vec = DIR_VEC[s.richtung] || [0, 0];
      const laenge = Math.hypot(vec[0], vec[1]) || 1;
      const d_mm = s.teiler / 100; // 1/100mm -> mm
      const pxProMm = ringR / 14; // grobe, rein visuelle Skalierung für die Übersicht
      const x = cx + (vec[0] / laenge) * d_mm * pxProMm;
      const y = cy - (vec[1] / laenge) * d_mm * pxProMm; // y invertiert (SVG y wächst nach unten)
      return { x, y, iz: s.iz };
    });
    const circles = punkte.map(p =>
      `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="5" fill="${p.iz ? "#b3302e" : "#1d7a4c"}" fill-opacity="0.82"/>`
    ).join("");
    return `<svg width="${renderSize}" height="${renderSize}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg">
      <circle cx="${cx}" cy="${cy}" r="${ringR}" fill="none" stroke="#cfccc3" stroke-width="1.5"/>
      <circle cx="${cx}" cy="${cy}" r="${ringR*0.78}" fill="none" stroke="#e4e2dc" stroke-width="1"/>
      <circle cx="${cx}" cy="${cy}" r="${ringR*0.56}" fill="none" stroke="#e4e2dc" stroke-width="1"/>
      <circle cx="${cx}" cy="${cy}" r="${ringR*0.34}" fill="none" stroke="#e4e2dc" stroke-width="1"/>
      <circle cx="${cx}" cy="${cy}" r="${ringR*0.12}" fill="none" stroke="#e4e2dc" stroke-width="1"/>
      <circle cx="${cx}" cy="${cy}" r="1.6" fill="#9c9a92"/>
      ${circles}
    </svg>`;
  }

  function zeichneVorschau() {
    const schuesse = leseSchuesseAusTabelle();
    if (schuesse.length === 0) { targetPreview.innerHTML = '<p class="muted">Noch keine gültigen Zeilen.</p>'; return; }
    targetPreview.innerHTML = svgAusSchuessen(schuesse, 220);
  }

  document.getElementById("fotoScanAddRowBtn").onclick = () => { addFotoScanRow(); zeichneVorschau(); };

  fileInput.addEventListener("change", (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    openCropEditor(file);
    e.target.value = "";
  });

  document.getElementById("cropConfirmBtn").onclick = () => {
    const canvas = cropToCanvas(cropImg, crop.rect);
    cropWrap.style.display = "none";
    cropHint.style.display = "none";
    cropActions.style.display = "none";
    scanTabelle(canvas);
  };
  document.getElementById("cropCancelBtn").onclick = () => {
    cropWrap.style.display = "none";
    cropHint.style.display = "none";
    cropActions.style.display = "none";
    setFotoStatus("Abgebrochen.");
  };

  document.getElementById("fotoScanZurueckBtn").onclick = () => { resetUeberlay(); };

  document.getElementById("fotoScanUebernehmenBtn").onclick = () => {
    const schuesse = leseSchuesseAusTabelle();
    if (schuesse.length === 0) {
      setFotoStatus("Bitte mindestens eine gültige Zeile (Teiler + Ring) eintragen.", "err");
      return;
    }
    const schema = getActiveSchema();
    const svgMarkup = svgAusSchuessen(schuesse, 72);
    const svgData = "data:image/svg+xml;base64," + btoa(unescape(encodeURIComponent(svgMarkup)));

    const richtungenCount = {};
    schuesse.forEach(s => { if (s.richtung) richtungenCount[s.richtung] = (richtungenCount[s.richtung]||0) + 1; });
    const sortiert = Object.entries(richtungenCount).sort((a,b) => b[1]-a[1]);
    const hauptRichtung = sortiert.length ? sortiert[0][0] : "";
    const gerichtet = sortiert.length && sortiert[0][1] >= schuesse.length / 2;

    const fotoPatternId = "foto_erkannt_" + Date.now();
    const neuesPattern = {
      id: fotoPatternId,
      name: "Eigenes Trefferbild (aus Foto erkannt)",
      richtung: gerichtet ? hauptRichtung : "",
      streuung: gerichtet ? "mittel" : "weit",
      typ: gerichtet ? "technik" : "streuung",
      ursachen: gerichtet
        ? "Aus deinem Foto erkannt: Die Schüsse häufen sich Richtung " + (DEUTSCH[hauptRichtung] || hauptRichtung) + ". Mögliche technische Ursache gemäß Schema, bitte mit den übrigen Mustern dieser Richtung vergleichen."
        : "Aus deinem Foto erkannt: Die Streuung zeigt keine klare Vorzugsrichtung. Das spricht eher für Konstanz, Atmung, Zielvorgang oder Konzentration als für einen einzelnen Fingerfehler.",
      merksatz: null,
      tipps: schema.patterns.find(p => p.richtung === hauptRichtung)?.tipps || ["weich", "ansagen"],
      sicherheit: 2,
      seed: 1,
      photo: svgData,
      customSvg: null,
      _fotoErkannt: true,
      _schuesse: schuesse
    };

    schema.patterns = schema.patterns.filter(p => !p._fotoErkannt);
    schema.patterns.unshift(neuesPattern);
    speichereSchemata(schemata);

    selectedPatternId = fotoPatternId;
    renderPatternGrid();

    const box = document.getElementById("fotoScanErkanntBox");
    box.style.display = "block";
    box.innerHTML = `<div class="card" style="background:var(--accent-light); border-color:var(--accent); padding:12px;">
      <strong>✓ Trefferbild aus Foto übernommen</strong> – ${schuesse.length} Schuss, als Muster ganz oben ausgewählt. Direkt auf „Auswerten" klicken.
    </div>`;

    closeOverlay();
    document.querySelector(".pattern-grid-wrap").scrollIntoView({ behavior: "smooth", block: "center" });
  };
})();

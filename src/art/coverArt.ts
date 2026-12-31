// A single two-colour printer's mark. The two birds share one cut.
const bird = `
  M94 37 L71 32 Q65 23 55 27 L43 23 L48 31 L38 32 L48 37
  Q52 47 61 43 C75 57 53 61 53 78
  C45 62 24 65 12 50 Q14 75 26 85 L4 122 L37 101
  L42 103 L41 127 L35 131 H54 L46 126 L47 104
  L55 104 L61 122 L55 126 H74 L65 121 L60 103
  Q71 101 77 87 C84 69 65 60 70 42 Z
  M55 34 a4 4 0 1 0 8 0 a4 4 0 1 0 -8 0
  M71 36 L87 37 L71 38 Z
  M64 45 C76 60 44 79 71 86 C54 74 80 59 64 45
  M20 63 Q45 74 54 88 Q34 83 20 63
  M23 76 Q39 93 58 93 Q36 98 23 76
  M17 108 L31 89 L34 92 Z
`;

const sprig = `
  M100 38 L93 22 L100 9 L107 22 Z
  M98 117 V59 Q83 57 80 43 Q95 44 100 56 Q105 44 120 43 Q117 57 102 59 V117 L111 131 H89 Z
  M98 88 Q83 86 83 69 Q97 71 98 88 M102 88 Q103 71 117 69 Q117 86 102 88
  M98 111 Q82 109 80 95 Q97 96 98 111 M102 111 Q103 96 120 95 Q118 109 102 111
`;

export function renderCoverArt(): SVGSVGElement {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", "0 0 200 140");
  svg.setAttribute("class", "cover-art");
  svg.setAttribute("aria-hidden", "true");
  for (const [index, d] of [bird, bird, sprig].entries()) {
    const path = document.createElementNS(ns, "path");
    path.setAttribute("d", d);
    path.setAttribute("fill", "currentColor");
    path.setAttribute("fill-rule", "evenodd");
    if (index === 1)
      path.setAttribute("transform", "translate(200 0) scale(-1 1)");
    svg.append(path);
  }
  return svg;
}

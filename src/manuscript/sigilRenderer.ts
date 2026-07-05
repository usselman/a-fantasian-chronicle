import type { SigilSpec } from "../generation/model";

export function renderSigil(
  spec: SigilSpec,
  className = "sigil",
): SVGSVGElement {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("width", "1em");
  svg.setAttribute("height", "1em");
  svg.setAttribute("class", className);
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", spec.accessibleName);
  spec.strokes.forEach((stroke, index) =>
    svg.append(strokeNode(stroke, index)),
  );
  return svg;
}

function strokeNode(stroke: string, index: number): SVGElement {
  const node = document.createElementNS(
    "http://www.w3.org/2000/svg",
    stroke === "ring" ? "circle" : stroke === "dot" ? "circle" : "path",
  );
  node.setAttribute("fill", stroke === "dot" ? "currentColor" : "none");
  node.setAttribute("stroke", "currentColor");
  node.setAttribute("stroke-width", "1.8");
  node.setAttribute("stroke-linecap", "round");
  const offset = index % 3;
  if (stroke === "dot") {
    node.setAttribute("cx", String(7 + offset * 5));
    node.setAttribute("cy", String(6 + (index % 2) * 12));
    node.setAttribute("r", "1.7");
  } else if (stroke === "ring") {
    node.setAttribute("cx", "12");
    node.setAttribute("cy", "12");
    node.setAttribute("r", String(4 + offset));
  } else {
    const paths: Record<string, string> = {
      stem: `M ${8 + offset * 3} 4 L ${8 + offset * 3} 20`,
      bar: `M 4 ${8 + offset * 4} L 20 ${8 + offset * 4}`,
      hook: "M 7 5 C 18 5 18 12 11 12 C 6 12 6 18 14 19",
      box: "M 6 6 H 18 V 18 H 6 Z",
      fork: "M 12 20 V 9 M 12 9 L 6 4 M 12 9 L 18 4",
      stair: "M 5 17 H 10 V 12 H 15 V 7 H 20",
      notch: "M 5 5 H 19 V 19 H 12 V 12 H 5 Z",
      mirror: "M 8 4 C 4 10 4 14 8 20 M 16 4 C 20 10 20 14 16 20",
    };
    node.setAttribute("d", paths[stroke] ?? paths.stem);
  }
  return node;
}

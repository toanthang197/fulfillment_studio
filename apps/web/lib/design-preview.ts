import type { DesignRecord, DesignSurfaces, DesignerElement, PrintArea } from "@fulfillment/types";

const canvasSize = 1024;

function escapeXml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function estimateTextBox(element: DesignerElement) {
  const text = element.text ?? "";
  const fontSize = element.fontSize ?? 28;

  return {
    width: Math.max(120, Math.ceil(text.length * fontSize * 0.62)),
    height: Math.max(36, Math.ceil(fontSize * 1.35))
  };
}

function renderElementsSvg(elements: DesignerElement[], withBackground: boolean, shirtColor: string) {
  const background = withBackground
    ? `
      <rect width="${canvasSize}" height="${canvasSize}" fill="#ffffff" />
      <rect x="72" y="72" width="${canvasSize - 144}" height="${canvasSize - 144}" rx="48" fill="${shirtColor}" opacity="0.15" />
      <rect x="180" y="180" width="${canvasSize - 360}" height="${canvasSize - 360}" rx="36" fill="#0f172a" opacity="0.04" stroke="#94a3b8" stroke-dasharray="16 16" />
    `
    : "";

  return `
    ${background}
    ${elements
      .map((element) => {
        if (element.type === "image" && element.src) {
          const width = element.width ?? 160;
          const height = element.height ?? 160;
          return `<image href="${element.src}" x="${element.x}" y="${element.y}" width="${width}" height="${height}" transform="rotate(${element.rotation} ${element.x + width / 2} ${element.y + height / 2})" preserveAspectRatio="xMidYMid slice" />`;
        }

        const box = estimateTextBox(element);
        const text = escapeXml(element.text ?? "");
        const fontSize = element.fontSize ?? 28;
        const color = element.color ?? "#111827";
        const fontFamily = escapeXml(element.fontFamily ?? "Arial");

        return `<g transform="rotate(${element.rotation} ${element.x + box.width / 2} ${element.y + box.height / 2})"><text x="${element.x + box.width / 2}" y="${element.y + box.height / 2}" fill="${color}" font-size="${fontSize}" font-family="${fontFamily}" font-weight="700" text-anchor="middle" dominant-baseline="middle">${text}</text></g>`;
      })
      .join("")}
  `;
}

export function buildAreaDesignTextureDataUrl(elements: DesignerElement[]) {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="${canvasSize}" height="${canvasSize}" viewBox="0 0 ${canvasSize} ${canvasSize}">
      ${renderElementsSvg(elements, false, "#ffffff")}
    </svg>
  `;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export function buildDesignPreviewDataUrl(elements: DesignerElement[], shirtColor: string) {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="${canvasSize}" height="${canvasSize}" viewBox="0 0 ${canvasSize} ${canvasSize}">
      ${renderElementsSvg(elements, true, shirtColor)}
    </svg>
  `;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export function buildSummaryPreviewDataUrl(surfaces: Partial<DesignSurfaces>, shirtColor: string) {
  const cells: { area: PrintArea; label: string; x: number; y: number }[] = [
    { area: "front", label: "Front", x: 40, y: 40 },
    { area: "back", label: "Back", x: 552, y: 40 },
    { area: "leftSleeve", label: "Left Sleeve", x: 40, y: 552 },
    { area: "rightSleeve", label: "Right Sleeve", x: 552, y: 552 }
  ];

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
      <rect width="1024" height="1024" fill="#020617" />
      ${cells
        .map(({ area, label, x, y }) => {
          const elements = surfaces[area] ?? [];
          return `
            <g transform="translate(${x} ${y})">
              <rect width="432" height="432" rx="32" fill="#ffffff" />
              <rect x="24" y="24" width="384" height="384" rx="28" fill="${shirtColor}" opacity="0.15" />
              <text x="24" y="412" fill="#94a3b8" font-size="22" font-family="Arial" font-weight="700">${label}</text>
              <svg x="0" y="0" width="432" height="432" viewBox="0 0 1024 1024">
                ${renderElementsSvg(elements, false, shirtColor)}
              </svg>
            </g>
          `;
        })
        .join("")}
    </svg>
  `;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export function resolveDesignPreviewDataUrl(design: Pick<DesignRecord, "elements" | "shirtColor" | "previewDataUrl" | "surfaces">) {
  if (design.previewDataUrl) return design.previewDataUrl;
  if (design.surfaces) return buildSummaryPreviewDataUrl(design.surfaces, design.shirtColor);
  return buildDesignPreviewDataUrl(design.elements, design.shirtColor);
}

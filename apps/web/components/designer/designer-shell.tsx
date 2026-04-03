"use client";

import dynamic from "next/dynamic";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type MouseEvent as ReactMouseEvent
} from "react";
import { useRouter } from "next/navigation";
import { Palette, Save, Send, Shirt, Type, Upload } from "lucide-react";
import type {
  DesignerElement,
  DesignPayload,
  DesignSurfacePlacements,
  DesignSurfaces,
  OrderPayload,
  OrderRecord,
  PrintArea,
  ProductType
} from "@fulfillment/types";
import { Button } from "@fulfillment/ui";
import { printAreas, products, templates } from "@/lib/data/catalog";
import { buildAreaDesignTextureDataUrl, buildSummaryPreviewDataUrl } from "@/lib/design-preview";
import { saveDesign } from "@/lib/services/design-service";
import { submitOrder } from "@/lib/services/order-service";
import { cn } from "@/lib/utils";

const canvasSize = 520;
const fontOptions = ["Inter", "Arial", "Georgia", "Impact", "Trebuchet MS", "Courier New"];

const Tshirt3DPreview = dynamic(
  () => import("./tshirt-3d-preview").then((module) => module.Tshirt3DPreview),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[32rem] items-center justify-center rounded-[1.75rem] border border-white/10 bg-slate-950/60 text-sm text-slate-400">
        Loading 3D preview…
      </div>
    )
  }
);

type DragState = {
  id: string;
  offsetX: number;
  offsetY: number;
};

function generateId(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
}

function buildInitialSurfaces(): DesignSurfaces {
  return {
    front: [
      {
        id: "front-initial-text",
        type: "text",
        x: 140,
        y: 160,
        rotation: 0,
        text: "YOUR BRAND",
        fontSize: 34,
        fontFamily: "Inter",
        color: "#f8fafc"
      }
    ],
    back: [],
    leftSleeve: [],
    rightSleeve: []
  };
}

function buildInitialPlacements(): DesignSurfacePlacements {
  return {
    front: { offsetX: 0, offsetY: 0, scale: 1, rotate: 0, mirrorX: false },
    back: { offsetX: 0, offsetY: 0, scale: 1, rotate: 0, mirrorX: false },
    leftSleeve: { offsetX: 0, offsetY: 0, scale: 1, rotate: 0, mirrorX: false },
    rightSleeve: { offsetX: 0, offsetY: 0, scale: 1, rotate: 0, mirrorX: false }
  };
}

function estimateTextBox(element: DesignerElement) {
  const text = element.text ?? "";
  const fontSize = element.fontSize ?? 28;

  return {
    width: Math.max(120, Math.ceil(text.length * fontSize * 0.62)),
    height: Math.max(36, Math.ceil(fontSize * 1.35))
  };
}

function getElementDimensions(element: DesignerElement) {
  if (element.type === "image") {
    return {
      width: element.width ?? 160,
      height: element.height ?? 160
    };
  }

  return estimateTextBox(element);
}

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

function RenderElements({
  elements,
  selectedId,
  scale = 1,
  interactive = false,
  onSelect,
  onStartDrag
}: {
  elements: DesignerElement[];
  selectedId?: string | null;
  scale?: number;
  interactive?: boolean;
  onSelect?: (id: string) => void;
  onStartDrag?: (id: string, event: ReactMouseEvent<HTMLDivElement>) => void;
}) {
  return (
    <>
      {elements.map((element) => {
        const dimensions = getElementDimensions(element);
        const commonClassName = cn(
          "absolute select-none",
          interactive && "cursor-move",
          selectedId === element.id && interactive && "ring-2 ring-cyan-300/70 ring-offset-2 ring-offset-white"
        );

        const commonStyle = {
          left: element.x * scale,
          top: element.y * scale,
          width: dimensions.width * scale,
          height: dimensions.height * scale,
          transform: `rotate(${element.rotation}deg)`,
          transformOrigin: "center center"
        } as const;

        if (element.type === "image") {
          return (
            <div
              key={element.id}
              className={commonClassName}
              style={commonStyle}
              onMouseDown={(event) => {
                event.stopPropagation();
                onSelect?.(element.id);
                onStartDrag?.(element.id, event);
              }}
            >
              <img
                src={element.src}
                alt="Uploaded design"
                draggable={false}
                className="h-full w-full rounded-xl object-cover"
              />
            </div>
          );
        }

        return (
          <div
            key={element.id}
            className={commonClassName}
            style={{
              ...commonStyle,
              color: element.color,
              fontSize: (element.fontSize ?? 28) * scale,
              fontFamily: element.fontFamily,
              fontWeight: 700,
              lineHeight: 1.15,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              textAlign: "center",
              whiteSpace: "pre-wrap",
              padding: 4 * scale
            }}
            onMouseDown={(event) => {
              event.stopPropagation();
              onSelect?.(element.id);
              onStartDrag?.(element.id, event);
            }}
          >
            {element.text}
          </div>
        );
      })}
    </>
  );
}

function areaLabel(area: PrintArea) {
  return printAreas.find((item) => item.id === area)?.label ?? area;
}

function layerLabel(element: DesignerElement, index: number) {
  if (element.type === "text") {
    return element.text?.trim() ? `Text: ${element.text.slice(0, 18)}` : `Text layer ${index + 1}`;
  }

  return `Artwork ${index + 1}`;
}

export function DesignerShell() {
  const router = useRouter();
  const surfaceRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<DragState | null>(null);

  const [product, setProduct] = useState<ProductType>("tshirt");
  const [shirtColor, setShirtColor] = useState("#111827");
  const [area, setArea] = useState<PrintArea>("front");
  const [surfaces, setSurfaces] = useState<DesignSurfaces>(() => buildInitialSurfaces());
  const [placements, setPlacements] = useState<DesignSurfacePlacements>(() => buildInitialPlacements());
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [designId, setDesignId] = useState<string | null>(null);
  const [submittedOrder, setSubmittedOrder] = useState<OrderRecord | null>(null);
  const [status, setStatus] = useState<string>("Ready");
  const [order, setOrder] = useState<OrderPayload>({
    customerName: "",
    company: "",
    email: "",
    phone: "",
    quantity: 50,
    notes: "",
    sizeMix: "M:20, L:20, XL:10",
    requestedDeadline: "",
    product: "tshirt",
    shirtColor: "#111827",
    printArea: "front"
  });

  const elements = surfaces[area] ?? [];
  const activePlacement = placements[area];
  const selectedElement = useMemo(
    () => elements.find((item) => item.id === selectedId) ?? null,
    [elements, selectedId]
  );

  useEffect(() => {
    setOrder((current) => ({ ...current, product, shirtColor, printArea: area }));
  }, [product, shirtColor, area]);

  useEffect(() => {
    setSelectedId(null);
  }, [area]);

  useEffect(() => {
    function handleMove(event: MouseEvent) {
      const drag = dragRef.current;
      const surface = surfaceRef.current;
      if (!drag || !surface) return;

      const rect = surface.getBoundingClientRect();
      const target = elements.find((item) => item.id === drag.id);
      if (!target) return;

      const dimensions = getElementDimensions(target);
      const x = clamp(event.clientX - rect.left - drag.offsetX, 0, canvasSize - dimensions.width);
      const y = clamp(event.clientY - rect.top - drag.offsetY, 0, canvasSize - dimensions.height);

      setSurfaces((current) => ({
        ...current,
        [area]: current[area].map((item) => (item.id === drag.id ? { ...item, x, y } : item))
      }));
    }

    function handleUp() {
      dragRef.current = null;
    }

    window.addEventListener("mousemove", handleMove);
    window.addEventListener("mouseup", handleUp);

    return () => {
      window.removeEventListener("mousemove", handleMove);
      window.removeEventListener("mouseup", handleUp);
    };
  }, [area, elements]);

  const areaTextureUrls = useMemo(
    () => ({
      front: buildAreaDesignTextureDataUrl(surfaces.front),
      back: buildAreaDesignTextureDataUrl(surfaces.back),
      leftSleeve: buildAreaDesignTextureDataUrl(surfaces.leftSleeve),
      rightSleeve: buildAreaDesignTextureDataUrl(surfaces.rightSleeve)
    }),
    [surfaces]
  );

  function updateCurrentArea(updater: (current: DesignerElement[]) => DesignerElement[]) {
    setSurfaces((current) => ({
      ...current,
      [area]: updater(current[area] ?? [])
    }));
  }

  function updateElement(id: string, patch: Partial<DesignerElement>) {
    updateCurrentArea((current) => current.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  }

  function addText() {
    const newElement: DesignerElement = {
      id: generateId("text"),
      type: "text",
      x: 110,
      y: 130,
      rotation: 0,
      text: "Add your message",
      fontSize: 28,
      fontFamily: "Inter",
      color: "#ffffff"
    };

    updateCurrentArea((current) => [...current, newElement]);
    setSelectedId(newElement.id);
    setStatus(`Added a text layer to ${areaLabel(area)}.`);
  }

  function addTemplate(templateId: string) {
    const template = templates.find((item) => item.id === templateId);
    if (!template) return;

    const headlineId = generateId("text");
    const accentId = generateId("text");

    setSurfaces((current) => ({
      ...current,
      [area]: [
        {
          id: headlineId,
          type: "text",
          x: 72,
          y: 132,
          rotation: 0,
          text: template.headline,
          fontSize: 38,
          fontFamily: "Impact",
          color: "#ffffff"
        },
        {
          id: accentId,
          type: "text",
          x: 88,
          y: 196,
          rotation: 0,
          text: template.accent,
          fontSize: 18,
          fontFamily: "Arial",
          color: "#22d3ee"
        }
      ]
    }));

    setSelectedId(headlineId);
    setStatus(`Applied template to ${areaLabel(area)}.`);
  }

  function handleImageUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const newElement: DesignerElement = {
        id: generateId("image"),
        type: "image",
        x: 150,
        y: 180,
        rotation: 0,
        width: 180,
        height: 180,
        src: String(reader.result)
      };

      updateCurrentArea((current) => [...current, newElement]);
      setSelectedId(newElement.id);
      setStatus(`Uploaded artwork to ${areaLabel(area)}.`);
    };
    reader.readAsDataURL(file);
  }

  function removeSelected() {
    if (!selectedId) return;
    updateCurrentArea((current) => current.filter((item) => item.id !== selectedId));
    setSelectedId(null);
    setStatus(`Removed selected layer from ${areaLabel(area)}.`);
  }

  async function handleSaveDesign() {
    try {
      setStatus("Saving design...");
      const payload: DesignPayload = {
        name: `${product}-${Date.now()}`,
        product,
        shirtColor,
        area,
        elements,
        surfaces,
        placements,
        previewDataUrl: buildSummaryPreviewDataUrl(surfaces, shirtColor)
      };

      const result = await saveDesign(payload);
      setDesignId(result.id);
      setStatus(`Design saved: ${result.id}`);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Failed to save design");
    }
  }

  async function handleSubmitOrder() {
    if (!order.customerName || !order.email || !order.quantity) {
      setStatus("Please complete name, email, and quantity before submitting.");
      return;
    }

    try {
      setStatus("Submitting order...");
      let activeDesignId = designId;
      const previewDataUrl = buildSummaryPreviewDataUrl(surfaces, shirtColor);

      if (!activeDesignId) {
        const saved = await saveDesign({
          name: `${product}-${Date.now()}`,
          product,
          shirtColor,
          area,
          elements,
          surfaces,
          placements,
          previewDataUrl
        });
        activeDesignId = saved.id;
        setDesignId(saved.id);
      }

      const result = await submitOrder({
        ...order,
        designId: activeDesignId,
        product,
        shirtColor,
        printArea: area
      });

      setSubmittedOrder(result.order);
      setStatus(`Order request sent: ${result.order.orderNumber}`);
      const params = new URLSearchParams({
        orderNumber: result.order.orderNumber,
        email: result.order.email
      });
      router.push(`/order-success?${params.toString()}`);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Failed to submit order");
    }
  }

  function startDrag(id: string, event: ReactMouseEvent<HTMLDivElement>) {
    const surface = surfaceRef.current;
    const target = elements.find((item) => item.id === id);
    if (!surface || !target) return;

    const rect = surface.getBoundingClientRect();
    dragRef.current = {
      id,
      offsetX: event.clientX - rect.left - target.x,
      offsetY: event.clientY - rect.top - target.y
    };
  }

  return (
    <div className="space-y-8">
      <div className="grid gap-8 xl:grid-cols-[300px_minmax(0,1.2fr)_380px]">
        <aside className="space-y-6 rounded-[2rem] border border-white/10 bg-white/5 p-6 backdrop-blur">
          <div>
            <p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.24em] text-cyan-300">
              <Shirt className="h-4 w-4" /> Product
            </p>
            <div className="mt-4 grid gap-3">
              {products.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setProduct(item.id);
                    setShirtColor(item.colors[0]);
                  }}
                  className={cn(
                    "rounded-2xl border p-4 text-left transition",
                    product === item.id
                      ? "border-cyan-400/40 bg-cyan-400/10"
                      : "border-white/10 bg-slate-950/40 hover:border-white/20"
                  )}
                >
                  <p className="text-base font-semibold text-white">{item.name}</p>
                  <p className="mt-2 text-sm leading-6 text-slate-300">{item.description}</p>
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.24em] text-cyan-300">
              <Palette className="h-4 w-4" /> Garment color
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              {products.find((item) => item.id === product)?.colors.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setShirtColor(color)}
                  className={cn(
                    "h-10 w-10 rounded-full border-2 transition",
                    shirtColor === color ? "scale-110 border-cyan-300" : "border-white/15"
                  )}
                  style={{ backgroundColor: color }}
                  aria-label={`Select ${color}`}
                />
              ))}
            </div>
          </div>

          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-cyan-300">Editable areas</p>
            <div className="mt-4 grid grid-cols-2 gap-3">
              {printAreas.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setArea(item.id)}
                  className={cn(
                    "rounded-2xl border px-4 py-3 text-left text-sm font-medium transition",
                    area === item.id
                      ? "border-cyan-400/40 bg-cyan-400/10 text-white"
                      : "border-white/10 bg-slate-950/40 text-slate-300 hover:border-white/20"
                  )}
                >
                  <span className="block">{item.label}</span>
                  <span className="mt-1 block text-xs text-slate-400">
                    {surfaces[item.id]?.length ?? 0} layer{(surfaces[item.id]?.length ?? 0) === 1 ? "" : "s"}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.24em] text-cyan-300">
              <Type className="h-4 w-4" /> Templates & text
            </p>
            <div className="mt-4 space-y-3">
              {templates.map((template) => (
                <button
                  key={template.id}
                  type="button"
                  onClick={() => addTemplate(template.id)}
                  className="w-full rounded-2xl border border-white/10 bg-slate-950/40 px-4 py-3 text-left text-sm text-slate-200 transition hover:border-white/20"
                >
                  <p className="font-semibold text-white">{template.name}</p>
                  <p className="mt-1 text-xs text-slate-400">Apply to {areaLabel(area)}</p>
                </button>
              ))}
            </div>
            <Button className="mt-4" fullWidth onClick={addText}>
              Add text layer
            </Button>
          </div>

          <label className="block cursor-pointer rounded-[1.5rem] border border-dashed border-cyan-400/30 bg-cyan-400/5 p-5 text-sm text-slate-200 transition hover:border-cyan-300/50">
            <span className="flex items-center gap-2 font-semibold text-white">
              <Upload className="h-4 w-4 text-cyan-300" /> Upload artwork
            </span>
            <span className="mt-2 block text-slate-400">Add artwork to the currently selected print area.</span>
            <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
          </label>
        </aside>

        <section className="space-y-6 rounded-[2rem] border border-white/10 bg-white/5 p-6 backdrop-blur">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm uppercase tracking-[0.24em] text-cyan-300">3D live design preview</p>
              <h2 className="mt-1 text-3xl font-semibold text-white">Editing: {areaLabel(area)}</h2>
            </div>
            <div className="rounded-full border border-white/10 bg-slate-950/60 px-4 py-2 text-sm text-slate-300">
              3D-first editing mode
            </div>
          </div>

          <div className="min-h-[42rem]">
            <Tshirt3DPreview
              shirtColor={shirtColor}
              activeArea={area}
              surfaces={surfaces}
              placements={placements}
              areaTextureUrls={areaTextureUrls}
            />
          </div>

          <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
            <div className="rounded-[1.75rem] border border-white/10 bg-slate-950/30 p-5">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.24em] text-cyan-300">Layers in {areaLabel(area)}</p>
                  <p className="mt-1 text-sm text-slate-400">Select a layer, then adjust it from the panel on the right.</p>
                </div>
                <Button variant="secondary" onClick={removeSelected}>
                  Delete selected
                </Button>
              </div>
              <div className="mt-4 space-y-3">
                {elements.length ? (
                  elements.map((element, index) => (
                    <button
                      key={element.id}
                      type="button"
                      onClick={() => setSelectedId(element.id)}
                      className={cn(
                        "w-full rounded-2xl border px-4 py-3 text-left transition",
                        selectedId === element.id
                          ? "border-cyan-400/40 bg-cyan-400/10"
                          : "border-white/10 bg-white/5 hover:border-white/20"
                      )}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="font-semibold text-white">{layerLabel(element, index)}</p>
                          <p className="mt-1 text-xs text-slate-400">
                            {element.type.toUpperCase()} • x {Math.round(element.x)} • y {Math.round(element.y)} • rot {Math.round(element.rotation)}°
                          </p>
                        </div>
                        <span className="rounded-full border border-white/10 bg-slate-950/60 px-3 py-1 text-xs uppercase tracking-[0.16em] text-slate-300">
                          {element.type}
                        </span>
                      </div>
                    </button>
                  ))
                ) : (
                  <div className="rounded-2xl border border-dashed border-white/10 bg-white/5 p-5 text-sm leading-7 text-slate-400">
                    No layers in this area yet. Add text or artwork from the left panel.
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-4 rounded-[1.75rem] border border-white/10 bg-slate-950/30 p-5">
              <p className="text-sm font-semibold uppercase tracking-[0.24em] text-cyan-300">Project actions</p>
              <Button onClick={handleSaveDesign} fullWidth>
                <Save className="mr-2 h-4 w-4" /> Save design
              </Button>
              <div className="rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-4 text-sm text-slate-300">
                {status}
              </div>
            </div>
          </div>
        </section>

        <aside className="space-y-6 rounded-[2rem] border border-white/10 bg-white/5 p-6 backdrop-blur">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-cyan-300">Properties</p>
            {selectedElement ? (
              <div className="mt-4 space-y-4">
                {selectedElement.type === "text" ? (
                  <>
                    <label className="block space-y-2 text-sm text-slate-300">
                      <span>Text content</span>
                      <input
                        value={selectedElement.text ?? ""}
                        onChange={(event) => updateElement(selectedElement.id, { text: event.target.value })}
                        className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none ring-0"
                      />
                    </label>
                    <div className="grid grid-cols-2 gap-4">
                      <label className="space-y-2 text-sm text-slate-300">
                        <span>Font</span>
                        <select
                          value={selectedElement.fontFamily}
                          onChange={(event) => updateElement(selectedElement.id, { fontFamily: event.target.value })}
                          className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none"
                        >
                          {fontOptions.map((font) => (
                            <option key={font} value={font}>
                              {font}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="space-y-2 text-sm text-slate-300">
                        <span>Color</span>
                        <input
                          type="color"
                          value={selectedElement.color}
                          onChange={(event) => updateElement(selectedElement.id, { color: event.target.value })}
                          className="h-12 w-full rounded-2xl border border-white/10 bg-slate-950/70 p-2"
                        />
                      </label>
                    </div>
                    <label className="block space-y-2 text-sm text-slate-300">
                      <span>Font size</span>
                      <input
                        type="range"
                        min={14}
                        max={88}
                        value={selectedElement.fontSize}
                        onChange={(event) => updateElement(selectedElement.id, { fontSize: Number(event.target.value) })}
                        className="w-full"
                      />
                    </label>
                  </>
                ) : (
                  <label className="block space-y-2 text-sm text-slate-300">
                    <span>Width</span>
                    <input
                      type="range"
                      min={60}
                      max={320}
                      value={selectedElement.width}
                      onChange={(event) =>
                        updateElement(selectedElement.id, {
                          width: Number(event.target.value),
                          height: Number(event.target.value)
                        })
                      }
                      className="w-full"
                    />
                  </label>
                )}

                <label className="block space-y-2 text-sm text-slate-300">
                  <span>Horizontal position: {Math.round(selectedElement.x)}</span>
                  <input
                    type="range"
                    min={0}
                    max={420}
                    value={selectedElement.x}
                    onChange={(event) => updateElement(selectedElement.id, { x: Number(event.target.value) })}
                    className="w-full"
                  />
                </label>
                <label className="block space-y-2 text-sm text-slate-300">
                  <span>Vertical position: {Math.round(selectedElement.y)}</span>
                  <input
                    type="range"
                    min={0}
                    max={420}
                    value={selectedElement.y}
                    onChange={(event) => updateElement(selectedElement.id, { y: Number(event.target.value) })}
                    className="w-full"
                  />
                </label>
                <label className="block space-y-2 text-sm text-slate-300">
                  <span>Rotation</span>
                  <input
                    type="range"
                    min={-45}
                    max={45}
                    value={selectedElement.rotation}
                    onChange={(event) => updateElement(selectedElement.id, { rotation: Number(event.target.value) })}
                    className="w-full"
                  />
                </label>
              </div>
            ) : (
              <p className="mt-4 rounded-2xl border border-dashed border-white/10 bg-slate-950/40 p-4 text-sm leading-7 text-slate-400">
                Select a text layer or image to edit its properties here.
              </p>
            )}
          </div>

          <div className="rounded-[1.75rem] border border-white/10 bg-slate-950/30 p-5">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-cyan-300">3D print placement</p>
            <p className="mt-2 text-sm leading-7 text-slate-400">
              Fine-tune where the current area lands on the 3D shirt model. This controls the live preview placement for {areaLabel(area)}.
            </p>
            <div className="mt-4 space-y-4">
              <label className="block space-y-2 text-sm text-slate-300">
                <span>Horizontal position: {activePlacement.offsetX}</span>
                <input
                  type="range"
                  min={-100}
                  max={100}
                  value={activePlacement.offsetX}
                  onChange={(event) =>
                    setPlacements((current) => ({
                      ...current,
                      [area]: { ...current[area], offsetX: Number(event.target.value) }
                    }))
                  }
                  className="w-full"
                />
              </label>
              <label className="block space-y-2 text-sm text-slate-300">
                <span>Vertical position: {activePlacement.offsetY}</span>
                <input
                  type="range"
                  min={-100}
                  max={100}
                  value={activePlacement.offsetY}
                  onChange={(event) =>
                    setPlacements((current) => ({
                      ...current,
                      [area]: { ...current[area], offsetY: Number(event.target.value) }
                    }))
                  }
                  className="w-full"
                />
              </label>
              <label className="block space-y-2 text-sm text-slate-300">
                <span>Scale: {activePlacement.scale.toFixed(2)}x</span>
                <input
                  type="range"
                  min={0.4}
                  max={1.8}
                  step={0.02}
                  value={activePlacement.scale}
                  onChange={(event) =>
                    setPlacements((current) => ({
                      ...current,
                      [area]: { ...current[area], scale: Number(event.target.value) }
                    }))
                  }
                  className="w-full"
                />
              </label>
              <label className="block space-y-2 text-sm text-slate-300">
                <span>Rotation: {activePlacement.rotate}°</span>
                <input
                  type="range"
                  min={-180}
                  max={180}
                  value={activePlacement.rotate}
                  onChange={(event) =>
                    setPlacements((current) => ({
                      ...current,
                      [area]: { ...current[area], rotate: Number(event.target.value) }
                    }))
                  }
                  className="w-full"
                />
              </label>
              <label className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-200">
                <span>Mirror text / artwork horizontally</span>
                <input
                  type="checkbox"
                  checked={activePlacement.mirrorX}
                  onChange={(event) =>
                    setPlacements((current) => ({
                      ...current,
                      [area]: { ...current[area], mirrorX: event.target.checked }
                    }))
                  }
                  className="h-4 w-4"
                />
              </label>
              <Button
                variant="secondary"
                fullWidth
                onClick={() =>
                  setPlacements((current) => ({
                    ...current,
                    [area]: buildInitialPlacements()[area]
                  }))
                }
              >
                Reset {areaLabel(area)} 3D placement
              </Button>
            </div>
          </div>

          <div>
            <p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.24em] text-cyan-300">
              <Send className="h-4 w-4" /> Submit order request
            </p>
            <div className="mt-4 space-y-3">
              <input
                placeholder="Your name"
                value={order.customerName}
                onChange={(event) => setOrder((current) => ({ ...current, customerName: event.target.value }))}
                className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none"
              />
              <input
                placeholder="Company / brand"
                value={order.company}
                onChange={(event) => setOrder((current) => ({ ...current, company: event.target.value }))}
                className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none"
              />
              <input
                placeholder="Email"
                value={order.email}
                onChange={(event) => setOrder((current) => ({ ...current, email: event.target.value }))}
                className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none"
              />
              <input
                placeholder="Phone / WhatsApp"
                value={order.phone}
                onChange={(event) => setOrder((current) => ({ ...current, phone: event.target.value }))}
                className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  placeholder="Quantity"
                  type="number"
                  min={1}
                  value={order.quantity}
                  onChange={(event) => setOrder((current) => ({ ...current, quantity: Number(event.target.value) }))}
                  className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none"
                />
                <input
                  placeholder="Size mix"
                  value={order.sizeMix}
                  onChange={(event) => setOrder((current) => ({ ...current, sizeMix: event.target.value }))}
                  className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none"
                />
              </div>
              <input
                type="date"
                value={order.requestedDeadline}
                onChange={(event) => setOrder((current) => ({ ...current, requestedDeadline: event.target.value }))}
                className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none"
              />
              <textarea
                rows={4}
                placeholder="Notes about garment, print requirements, deadline, or shipping preferences"
                value={order.notes}
                onChange={(event) => setOrder((current) => ({ ...current, notes: event.target.value }))}
                className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none"
              />
              <Button fullWidth onClick={handleSubmitOrder}>
                Submit order
              </Button>
              {submittedOrder ? (
                <div className="rounded-[1.5rem] border border-emerald-400/20 bg-emerald-400/10 p-4 text-sm leading-7 text-emerald-100">
                  <p className="font-semibold">Order received: {submittedOrder.orderNumber}</p>
                  <p className="mt-2">Redirecting to the order success page…</p>
                </div>
              ) : null}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

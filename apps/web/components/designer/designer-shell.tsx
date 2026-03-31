"use client";

import { useEffect, useMemo, useRef, useState, type ChangeEvent } from "react";
import type Konva from "konva";
import { Image as KonvaImage, Layer, Rect, Stage, Text as KonvaText } from "react-konva";
import useImage from "use-image";
import { Palette, Save, Send, Shirt, Type, Upload } from "lucide-react";
import type { DesignerElement, DesignPayload, OrderPayload, PrintArea, ProductType } from "@fulfillment/types";
import { Button } from "@fulfillment/ui";
import { printAreas, products, templates } from "@/lib/data/catalog";
import { saveDesign } from "@/lib/services/design-service";
import { submitOrder } from "@/lib/services/order-service";
import { cn } from "@/lib/utils";

const canvasSize = 520;
const fontOptions = ["Inter", "Arial", "Georgia", "Impact", "Trebuchet MS", "Courier New"];

function CanvasImageNode({
  element,
  isSelected,
  onSelect,
  onChange
}: {
  element: DesignerElement;
  isSelected: boolean;
  onSelect: () => void;
  onChange: (patch: Partial<DesignerElement>) => void;
}) {
  const [image] = useImage(element.src ?? "", "anonymous");

  if (!image) return null;

  return (
    <KonvaImage
      id={element.id}
      image={image}
      x={element.x}
      y={element.y}
      width={element.width}
      height={element.height}
      rotation={element.rotation}
      draggable
      shadowBlur={isSelected ? 20 : 0}
      shadowColor={isSelected ? "#22d3ee" : undefined}
      onClick={(event) => {
        event.cancelBubble = true;
        onSelect();
      }}
      onTap={onSelect}
      onDragEnd={(event) => onChange({ x: event.target.x(), y: event.target.y() })}
    />
  );
}

function generateId(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
}

function mockupPlacement(area: PrintArea) {
  switch (area) {
    case "back":
      return "top-[7.2rem] left-1/2 h-40 w-40 -translate-x-1/2";
    case "leftSleeve":
      return "top-[7rem] left-8 h-20 w-20";
    case "rightSleeve":
      return "top-[7rem] right-8 h-20 w-20";
    case "front":
    default:
      return "top-[7.5rem] left-1/2 h-36 w-36 -translate-x-1/2";
  }
}

export function DesignerShell() {
  const stageRef = useRef<Konva.Stage | null>(null);

  const [product, setProduct] = useState<ProductType>("tshirt");
  const [shirtColor, setShirtColor] = useState("#111827");
  const [area, setArea] = useState<PrintArea>("front");
  const [elements, setElements] = useState<DesignerElement[]>([
    {
      id: generateId("text"),
      type: "text",
      x: 140,
      y: 160,
      rotation: 0,
      text: "YOUR BRAND",
      fontSize: 34,
      fontFamily: "Inter",
      color: "#f8fafc"
    }
  ]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [previewDataUrl, setPreviewDataUrl] = useState<string>("");
  const [designId, setDesignId] = useState<string | null>(null);
  const [status, setStatus] = useState<string>("Ready");
  const [order, setOrder] = useState<OrderPayload>({
    customerName: "",
    company: "",
    email: "",
    quantity: 50,
    notes: "",
    sizeMix: "M:20, L:20, XL:10",
    product: "tshirt",
    shirtColor: "#111827",
    printArea: "front"
  });

  const selectedElement = useMemo(
    () => elements.find((item) => item.id === selectedId) ?? null,
    [elements, selectedId]
  );

  useEffect(() => {
    setOrder((current) => ({ ...current, product, shirtColor, printArea: area }));
  }, [product, shirtColor, area]);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const stage = stageRef.current;
      if (!stage) return;
      try {
        setPreviewDataUrl(stage.toDataURL({ pixelRatio: 2 }));
      } catch {
        // ignore preview serialization errors during hydration
      }
    });

    return () => cancelAnimationFrame(frame);
  }, [elements, shirtColor, area, product]);

  function updateElement(id: string, patch: Partial<DesignerElement>) {
    setElements((current) => current.map((item) => (item.id === id ? { ...item, ...patch } : item)));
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
    setElements((current) => [...current, newElement]);
    setSelectedId(newElement.id);
  }

  function addTemplate(templateId: string) {
    const template = templates.find((item) => item.id === templateId);
    if (!template) return;
    const headlineId = generateId("text");
    const accentId = generateId("text");
    setElements([
      {
        id: headlineId,
        type: "text",
        x: 88,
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
        x: 92,
        y: 190,
        rotation: 0,
        text: template.accent,
        fontSize: 18,
        fontFamily: "Arial",
        color: "#22d3ee"
      }
    ]);
    setSelectedId(headlineId);
    setStatus(`Applied template: ${template.name}`);
  }

  function handleImageUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const newElement: DesignerElement = {
        id: generateId("image"),
        type: "image",
        x: 130,
        y: 180,
        rotation: 0,
        width: 180,
        height: 180,
        src: String(reader.result)
      };
      setElements((current) => [...current, newElement]);
      setSelectedId(newElement.id);
      setStatus(`Uploaded ${file.name}`);
    };
    reader.readAsDataURL(file);
  }

  function removeSelected() {
    if (!selectedId) return;
    setElements((current) => current.filter((item) => item.id !== selectedId));
    setSelectedId(null);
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
        previewDataUrl
      };
      const result = await saveDesign(payload);
      setDesignId(result.id);
      setStatus(`Design saved: ${result.id}`);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Failed to save design");
    }
  }

  async function handleSubmitOrder() {
    try {
      setStatus("Submitting order...");
      let activeDesignId = designId;

      if (!activeDesignId) {
        const saved = await saveDesign({
          name: `${product}-${Date.now()}`,
          product,
          shirtColor,
          area,
          elements,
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
      setStatus(`Order request sent: ${result.id}`);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Failed to submit order");
    }
  }

  return (
    <div className="space-y-8">
      <div className="grid gap-8 xl:grid-cols-[320px_minmax(0,1fr)_360px]">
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
                    shirtColor === color ? "border-cyan-300 scale-110" : "border-white/15"
                  )}
                  style={{ backgroundColor: color }}
                  aria-label={`Select ${color}`}
                />
              ))}
            </div>
          </div>

          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-cyan-300">Print area</p>
            <div className="mt-4 grid grid-cols-2 gap-3">
              {printAreas.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setArea(item.id)}
                  className={cn(
                    "rounded-2xl border px-4 py-3 text-sm font-medium transition",
                    area === item.id
                      ? "border-cyan-400/40 bg-cyan-400/10 text-white"
                      : "border-white/10 bg-slate-950/40 text-slate-300 hover:border-white/20"
                  )}
                >
                  {item.label}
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
                  <p className="mt-1 text-xs text-slate-400">{template.headline}</p>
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
            <span className="mt-2 block text-slate-400">PNG, JPG, or transparent artwork for print placement.</span>
            <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
          </label>
        </aside>

        <section className="rounded-[2rem] border border-white/10 bg-white/5 p-6 backdrop-blur">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm uppercase tracking-[0.24em] text-cyan-300">2D editor</p>
              <h2 className="mt-1 text-2xl font-semibold text-white">Canva-style design workspace</h2>
            </div>
            <div className="rounded-full border border-white/10 bg-slate-950/60 px-4 py-2 text-sm text-slate-300">
              Drag layers inside the print zone
            </div>
          </div>
          <div className="overflow-hidden rounded-[1.75rem] border border-white/10 bg-slate-950 p-4">
            <div className="mx-auto flex max-w-[560px] justify-center rounded-[1.5rem] bg-gradient-to-b from-slate-200 to-slate-100 p-5">
              <div className="rounded-[1.5rem] border border-slate-300 bg-white/50 p-3 shadow-2xl">
                <Stage
                  width={canvasSize}
                  height={canvasSize}
                  ref={stageRef}
                  onMouseDown={(event) => {
                    if (event.target === event.target.getStage()) {
                      setSelectedId(null);
                    }
                  }}
                  className="rounded-[1.25rem] bg-white"
                >
                  <Layer>
                    <Rect x={0} y={0} width={canvasSize} height={canvasSize} fill="#ffffff" />
                    <Rect x={36} y={36} width={canvasSize - 72} height={canvasSize - 72} cornerRadius={36} fill={shirtColor} opacity={0.15} />
                    <Rect
                      x={90}
                      y={90}
                      width={canvasSize - 180}
                      height={canvasSize - 180}
                      cornerRadius={24}
                      fill="#0f172a"
                      opacity={0.04}
                      dash={[12, 12]}
                      stroke={selectedId ? "#22d3ee" : "#94a3b8"}
                    />
                    {elements.map((element) =>
                      element.type === "text" ? (
                        <KonvaText
                          key={element.id}
                          id={element.id}
                          x={element.x}
                          y={element.y}
                          text={element.text ?? ""}
                          fontSize={element.fontSize}
                          fontFamily={element.fontFamily}
                          fill={element.color}
                          rotation={element.rotation}
                          draggable
                          onClick={(event) => {
                            event.cancelBubble = true;
                            setSelectedId(element.id);
                          }}
                          onTap={() => setSelectedId(element.id)}
                          onDragEnd={(event) => updateElement(element.id, { x: event.target.x(), y: event.target.y() })}
                          shadowBlur={selectedId === element.id ? 20 : 0}
                          shadowColor={selectedId === element.id ? "#22d3ee" : undefined}
                        />
                      ) : (
                        <CanvasImageNode
                          key={element.id}
                          element={element}
                          isSelected={selectedId === element.id}
                          onSelect={() => setSelectedId(element.id)}
                          onChange={(patch) => updateElement(element.id, patch)}
                        />
                      )
                    )}
                  </Layer>
                </Stage>
              </div>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-3">
            <Button onClick={handleSaveDesign}>
              <Save className="mr-2 h-4 w-4" /> Save design
            </Button>
            <Button variant="secondary" onClick={removeSelected}>
              Delete selected layer
            </Button>
            <div className="rounded-full border border-white/10 bg-slate-950/60 px-4 py-3 text-sm text-slate-300">
              {status}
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
                  <>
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
                  </>
                )}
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

          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-cyan-300">Live mockup preview</p>
            <div className="mt-4 rounded-[1.75rem] border border-white/10 bg-gradient-to-b from-slate-100 to-slate-300 p-5">
              <div className="relative mx-auto h-[22rem] w-[18rem]">
                <div className="absolute left-1/2 top-4 h-14 w-24 -translate-x-1/2 rounded-b-3xl rounded-t-full bg-white/40" />
                <div className="absolute left-[3.3rem] top-[5.1rem] h-20 w-16 rotate-[18deg] rounded-full" style={{ backgroundColor: shirtColor }} />
                <div className="absolute right-[3.3rem] top-[5.1rem] h-20 w-16 -rotate-[18deg] rounded-full" style={{ backgroundColor: shirtColor }} />
                <div
                  className="absolute left-1/2 top-10 h-[18rem] w-[12rem] -translate-x-1/2 rounded-b-[2.2rem] rounded-t-[3.4rem] shadow-2xl"
                  style={{ backgroundColor: shirtColor }}
                />
                {previewDataUrl ? (
                  <div className={cn("absolute overflow-hidden rounded-2xl border border-white/20 bg-white/70 shadow-xl", mockupPlacement(area))}>
                    <img src={previewDataUrl} alt="Design preview" className="h-full w-full object-cover" />
                  </div>
                ) : null}
              </div>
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
              <textarea
                rows={4}
                placeholder="Notes about garment, print requirements, deadline, or shipping preferences"
                value={order.notes}
                onChange={(event) => setOrder((current) => ({ ...current, notes: event.target.value }))}
                className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none"
              />
              <Button fullWidth onClick={handleSubmitOrder}>
                Send order request
              </Button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

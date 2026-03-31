export type ProductType = "tshirt" | "sweatshirt" | "hoodie";
export type PrintArea = "front" | "back" | "leftSleeve" | "rightSleeve";

export type DesignerElement = {
  id: string;
  type: "text" | "image";
  x: number;
  y: number;
  rotation: number;
  width?: number;
  height?: number;
  text?: string;
  fontSize?: number;
  fontFamily?: string;
  color?: string;
  src?: string;
};

export type DesignPayload = {
  name: string;
  product: ProductType;
  shirtColor: string;
  area: PrintArea;
  elements: DesignerElement[];
  previewDataUrl?: string;
};

export type OrderPayload = {
  designId?: string;
  customerName: string;
  company?: string;
  email: string;
  quantity: number;
  notes?: string;
  sizeMix?: string;
  product: ProductType;
  shirtColor: string;
  printArea: PrintArea;
};

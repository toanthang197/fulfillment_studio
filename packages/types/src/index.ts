export type ProductType = "tshirt" | "sweatshirt" | "hoodie";
export type PrintArea = "front" | "back" | "leftSleeve" | "rightSleeve";
export type OrderStatus =
  | "new"
  | "in_review"
  | "approved"
  | "in_production"
  | "shipped"
  | "completed"
  | "cancelled";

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

export type DesignSurfaces = Record<PrintArea, DesignerElement[]>;

export type DesignSurfacePlacement = {
  offsetX: number;
  offsetY: number;
  scale: number;
  rotate: number;
  mirrorX: boolean;
};

export type DesignSurfacePlacements = Record<PrintArea, DesignSurfacePlacement>;

export type DesignPayload = {
  name: string;
  product: ProductType;
  shirtColor: string;
  area: PrintArea;
  elements: DesignerElement[];
  surfaces?: Partial<DesignSurfaces>;
  placements?: Partial<DesignSurfacePlacements>;
  previewDataUrl?: string;
};

export type DesignRecord = DesignPayload & {
  id: string;
  createdAt: string;
  updatedAt: string;
};

export type OrderPayload = {
  designId?: string;
  customerName: string;
  company?: string;
  email: string;
  phone?: string;
  quantity: number;
  notes?: string;
  sizeMix?: string;
  requestedDeadline?: string;
  product: ProductType;
  shirtColor: string;
  printArea: PrintArea;
};

export type OrderRecord = OrderPayload & {
  id: string;
  orderNumber: string;
  createdAt: string;
  updatedAt: string;
  status: OrderStatus;
  source: "website";
};

export type OrderListFilters = {
  status?: OrderStatus | "all";
  product?: ProductType | "all";
  search?: string;
};

export type Cabin = {
  id: string;
  name: string;
  capacity: number;
  description: string;
  price: number;
  /** GET /cabin returns basePrice instead of price; GET /cabin/available returns price. */
  basePrice?: number;
  /** Date-aware total for the searched date range, computed server-side. Only present on availability search results. */
  total?: number;
  images: string[];
  amenities: string[];
};

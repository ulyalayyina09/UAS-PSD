export type FinishingType = 'polos' | 'full_color';

export type CustomOrderType = '3d_file' | '2d_image';

export interface Product {
  id: string;
  name: string;
  description: string;
  category: string;
  baseHeightCm: number;
  basePricePolos: number;
  basePriceFullColor: number;
  imagePath: string;
  rating: number;
  tags: string[];
}

export interface CustomSpec {
  customType: CustomOrderType;
  fileName: string;
  fileDataUrl?: string; // Mock preview data
  description: string;
  heightCm: number;
  material: 'resin' | 'pla';
  finishing: FinishingType;
  colorNote: string;
}

export interface CartItem {
  id: string; // unique random cart item ID
  type: 'catalog' | 'custom';
  product?: Product;
  customSpec?: CustomSpec;
  finishing: FinishingType;
  heightCm: number;
  price: number;
  quantity: number;
}

export type OrderStatus =
  | 'pembayaran' // Menunggu Pembayaran
  | 'slicing'    // Proses Slicing 3D
  | 'printing'   // Proses Cetak 3D
  | 'finishing'  // Proses Finishing & Coloring
  | 'packaging'  // Pengemasan / Packing
  | 'dikirim'    // Dikirim (Kurir)
  | 'selesai';   // Selesai

export interface Order {
  id: string; // e.g. "INV-72918"
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  shippingAddress: string;
  items: CartItem[];
  totalAmount: number;
  paymentMethod: 'qris' | 'bank_transfer';
  paymentStatus: 'unpaid' | 'paid';
  status: OrderStatus;
  createdAt: string;
  trackingNumber?: string;
  notes?: string;
}

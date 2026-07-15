import { Product } from './types';

// Import images that we generated
import mechaImage from './assets/images/mecha_robot_1784129189908.jpg';
import mageImage from './assets/images/anime_mage_1784129205685.jpg';
import knightImage from './assets/images/dragon_knight_1784129328219.jpg';

export const products: Product[] = [
  {
    id: 'prod-mecha',
    name: 'Mecha G-100 Guardian',
    description: 'Model robot mecha futuristik dengan armor modular yang presisi. Sangat cocok dipajang di meja kerja, menampilkan detail sendi dan persenjataan lengkap.',
    category: 'Sci-Fi / Mecha',
    baseHeightCm: 15,
    basePricePolos: 185000,
    basePriceFullColor: 350000,
    imagePath: mechaImage,
    rating: 4.9,
    tags: ['Mecha', 'Sci-Fi', 'Detailed', 'Robot']
  },
  {
    id: 'prod-mage',
    name: 'Anya Chibi Mage',
    description: 'Action figure chibi penyihir lucu bergaun ungu dengan jubah bintang-bintang. Memegang tongkat sihir mini dengan ekspresi ceria menggemaskan.',
    category: 'Chibi / Anime',
    baseHeightCm: 10,
    basePricePolos: 95000,
    basePriceFullColor: 195000,
    imagePath: mageImage,
    rating: 4.8,
    tags: ['Anime', 'Chibi', 'Cute', 'Fantasy']
  },
  {
    id: 'prod-knight',
    name: 'Dragon Knight Drago',
    description: 'Kesatria berbaju besi naga dalam pose menyerang yang dinamis. Lengkap dengan pedang perak raksasa dan ukiran naga di pelindung dada yang megah.',
    category: 'Fantasy / Warrior',
    baseHeightCm: 18,
    basePricePolos: 250000,
    basePriceFullColor: 480000,
    imagePath: knightImage,
    rating: 5.0,
    tags: ['Fantasy', 'Knight', 'Epic', 'Action Pose']
  }
];

export const materials = [
  {
    id: 'resin',
    name: 'High-Detail Resin',
    description: 'Sangat halus, detail mikro terlihat jelas, cocok untuk action figure anime/karakter berukuran kecil hingga sedang.',
    pricePerGram: 3500
  },
  {
    id: 'pla',
    name: 'PLA Tough (FDM)',
    description: 'Kuat, tangguh, bertekstur halus, cocok untuk figure mecha besar atau objek dekoratif fungsional.',
    pricePerGram: 1500
  }
];

// Helper to calculate custom order pricing
export function calculateCustomPrice(
  heightCm: number,
  materialId: 'resin' | 'pla',
  finishing: 'polos' | 'full_color'
): number {
  const baseSetupFee = 45000; // Rp 45,000 for slicing/support removal setup
  
  // Estimate weight in grams based on height: volume scales cubicly
  // Example: a 10cm figure is approx 30g, a 15cm figure is approx 100g, 20cm figure is approx 240g
  const scaleFactor = heightCm / 10;
  const estimatedWeightGrams = Math.round(Math.pow(scaleFactor, 3) * 30);
  
  const materialPricePerGram = materialId === 'resin' ? 3500 : 1500;
  const materialCost = estimatedWeightGrams * materialPricePerGram;
  
  // Painting / Finishing cost
  const paintingCost = finishing === 'full_color' 
    ? Math.round(50000 + (heightCm * 8000)) // Base 50k + 8k per cm
    : 0;
    
  return baseSetupFee + materialCost + paintingCost;
}

// Map Indonesian status names and progress percent
export const statusMetadata = {
  pembayaran: {
    label: 'Menunggu Pembayaran',
    description: 'Menunggu konfirmasi pembayaran dari pelanggan via QRIS/Transfer Bank.',
    color: 'bg-amber-500 text-amber-950',
    percent: 15,
    step: 0
  },
  slicing: {
    label: 'Slicing & Persiapan',
    description: 'File 3D sedang dianalisis, ditambahkan struktur support, dan diekspor ke format printer (G-code).',
    color: 'bg-indigo-500 text-indigo-50',
    percent: 30,
    step: 1
  },
  printing: {
    label: 'Sedang Dicetak 3D',
    description: 'Figure Anda sedang masuk mesin printer 3D dengan ketebalan layer ultra presisi.',
    color: 'bg-blue-500 text-blue-50',
    percent: 50,
    step: 2
  },
  finishing: {
    label: 'Finishing & Coloring',
    description: 'Pembersihan sisa support, curing UV, pengamplasan, dan pengecatan manual oleh artist kami.',
    color: 'bg-purple-500 text-purple-50',
    percent: 70,
    step: 3
  },
  packaging: {
    label: 'Pengemasan Aman',
    description: 'Figure dibungkus pelindung bubble wrap berlapis dan dimasukkan box kardus kokoh.',
    color: 'bg-pink-500 text-pink-50',
    percent: 85,
    step: 4
  },
  dikirim: {
    label: 'Dalam Pengiriman',
    description: 'Pesanan telah diserahkan ke kurir ekspedisi. Nomor resi dapat dilacak secara real-time.',
    color: 'bg-teal-500 text-teal-950',
    percent: 95,
    step: 5
  },
  selesai: {
    label: 'Selesai Sampai Tujuan',
    description: 'Figure 3D premium Anda telah tiba di alamat tujuan. Selamat mengoleksi!',
    color: 'bg-emerald-500 text-emerald-950',
    percent: 100,
    step: 6
  }
};

import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Star, ShieldCheck, Ruler, Palette, ShoppingCart, Check, Heart } from 'lucide-react';
import { Product, CartItem, FinishingType } from '../types';
import { products } from '../data';

interface ProductCatalogProps {
  onAddToCart: (item: Omit<CartItem, 'id'>) => void;
}

export default function ProductCatalog({ onAddToCart }: ProductCatalogProps) {
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [finishing, setFinishing] = useState<FinishingType>('full_color');
  const [heightCm, setHeightCm] = useState<number>(12);
  const [isAdded, setIsAdded] = useState(false);

  // Initialize modal settings when a product is clicked
  const handleOpenDetails = (product: Product) => {
    setSelectedProduct(product);
    setHeightCm(product.baseHeightCm);
    setFinishing('full_color');
    setIsAdded(false);
  };

  // Pricing calculation based on height and finishing
  const getDynamicPrice = (product: Product, height: number, finish: FinishingType) => {
    const isFullColor = finish === 'full_color';
    const basePrice = isFullColor ? product.basePriceFullColor : product.basePricePolos;
    const ratio = height / product.baseHeightCm;
    
    // Scale volume cubic-ish factor, capped so it remains affordable but realistic
    const scaleFactor = Math.pow(ratio, 1.8);
    return Math.round((basePrice * scaleFactor) / 1000) * 1000;
  };

  const handleAddToCartClick = () => {
    if (!selectedProduct) return;
    
    const price = getDynamicPrice(selectedProduct, heightCm, finishing);
    
    const cartItem: Omit<CartItem, 'id'> = {
      type: 'catalog',
      product: selectedProduct,
      finishing,
      heightCm,
      price,
      quantity: 1
    };

    onAddToCart(cartItem);
    setIsAdded(true);
    setTimeout(() => {
      setIsAdded(false);
      setSelectedProduct(null);
    }, 1200);
  };

  return (
    <div className="space-y-8">
      {/* Hero Intro */}
      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white p-8 md:p-12 shadow-xl border border-indigo-500/10">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-600/10 rounded-full filter blur-3xl"></div>
        <div className="relative max-w-2xl space-y-4">
          <span className="px-3 py-1 bg-indigo-500/20 text-indigo-300 text-xs font-semibold rounded-full border border-indigo-400/20 uppercase tracking-wider">
            Premium 3D Print Studio
          </span>
          <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight">
            Wujudkan Figure Impian Anda Jadi Nyata
          </h1>
          <p className="text-slate-300 text-sm md:text-base leading-relaxed">
            Cetak karakter game, anime, atau mecha favorit Anda dengan kualitas resin presisi tinggi. Pilih ukuran sesuka hati, tentukan finishing polos untuk melukis sendiri, atau <span className="text-indigo-400 font-semibold">Full Color hand-painted</span> oleh pro-artist kami.
          </p>
        </div>
      </div>

      {/* Catalog Title */}
      <div>
        <h2 className="text-2xl font-bold text-slate-950 tracking-tight">Koleksi Figure Terpopuler</h2>
        <p className="text-slate-500 text-sm">Pilih desain premium kami dan kustomisasi sesuai keinginan Anda.</p>
      </div>

      {/* Products Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {products.map((product) => (
          <motion.div
            key={product.id}
            whileHover={{ y: -6 }}
            id={`product-card-${product.id}`}
            className="bg-white rounded-2xl border border-slate-100 overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col cursor-pointer"
            onClick={() => handleOpenDetails(product)}
          >
            {/* Image Container */}
            <div className="relative aspect-square overflow-hidden bg-slate-50">
              <img
                src={product.imagePath}
                alt={product.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
              />
              <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-md px-2.5 py-1 rounded-full text-xs font-bold text-slate-800 flex items-center shadow-sm">
                <Star className="w-3.5 h-3.5 text-amber-500 mr-1 fill-amber-500" />
                {product.rating.toFixed(1)}
              </div>
              <div className="absolute top-3 right-3 bg-indigo-600 px-2.5 py-1 rounded-full text-[10px] font-bold text-white tracking-wide uppercase">
                {product.category}
              </div>
            </div>

            {/* Content info */}
            <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
              <div className="space-y-1.5">
                <h3 className="text-lg font-bold text-slate-900 tracking-tight hover:text-indigo-600 transition-colors">
                  {product.name}
                </h3>
                <p className="text-slate-500 text-xs line-clamp-2 leading-relaxed">
                  {product.description}
                </p>
              </div>

              {/* Price and Details */}
              <div className="pt-4 border-t border-slate-50 flex items-center justify-between">
                <div>
                  <span className="text-slate-400 text-[10px] uppercase font-semibold block">Mulai dari</span>
                  <span className="text-indigo-600 font-extrabold text-lg">
                    Rp {product.basePricePolos.toLocaleString('id-ID')}
                  </span>
                </div>
                <span className="px-3 py-1.5 bg-slate-50 text-slate-700 hover:bg-indigo-50 hover:text-indigo-600 rounded-lg text-xs font-semibold transition-colors">
                  Kustomisasi &rarr;
                </span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Product Customization Modal */}
      <AnimatePresence>
        {selectedProduct && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              id="product-customizer-modal"
              className="bg-white rounded-3xl overflow-hidden shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto"
            >
              <div className="grid grid-cols-1 md:grid-cols-2">
                {/* Product Image Section */}
                <div className="relative bg-slate-50 aspect-square md:aspect-auto md:h-full min-h-[300px]">
                  <img
                    src={selectedProduct.imagePath}
                    alt={selectedProduct.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <button
                    onClick={() => setSelectedProduct(null)}
                    className="absolute top-4 left-4 bg-slate-900/80 hover:bg-slate-900 text-white p-2 rounded-full backdrop-blur-md transition-colors"
                  >
                    &larr; Kembali
                  </button>
                  <div className="absolute bottom-4 left-4 right-4 bg-white/90 backdrop-blur-md p-4 rounded-xl border border-white shadow-sm">
                    <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest block">Spesifikasi Default</span>
                    <h4 className="font-bold text-slate-800 text-sm mt-0.5">{selectedProduct.name}</h4>
                    <div className="flex space-x-4 mt-2 text-xs text-slate-500">
                      <span>Tinggi Asli: {selectedProduct.baseHeightCm}cm</span>
                      <span>Kategori: {selectedProduct.category}</span>
                    </div>
                  </div>
                </div>

                {/* Customizer Settings Form */}
                <div className="p-6 md:p-8 flex flex-col justify-between space-y-6">
                  {/* Title and rating */}
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <span className="px-2.5 py-0.5 bg-indigo-50 text-indigo-600 text-xs font-semibold rounded-full border border-indigo-100">
                        {selectedProduct.category}
                      </span>
                      <div className="flex items-center text-xs text-slate-500">
                        <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500 mr-1" />
                        <span className="font-bold text-slate-800 mr-1">{selectedProduct.rating}</span>
                        (Ulasan Pro)
                      </div>
                    </div>
                    <h3 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                      Kustom {selectedProduct.name}
                    </h3>
                    <p className="text-slate-500 text-xs leading-relaxed">
                      {selectedProduct.description}
                    </p>
                  </div>

                  {/* Option 2: Choose Finishing style */}
                  <div className="space-y-3">
                    <span className="font-bold text-slate-800 flex items-center gap-1.5 text-sm">
                      <Palette className="w-4 h-4 text-indigo-600" />
                      Pilih Finishing Pewarnaan
                    </span>
                    <div className="grid grid-cols-2 gap-4">
                      {/* Polos finishing */}
                      <button
                        type="button"
                        onClick={() => setFinishing('polos')}
                        className={`p-3.5 rounded-xl border text-left transition-all ${
                          finishing === 'polos'
                            ? 'border-indigo-600 bg-indigo-50/40 ring-1 ring-indigo-600'
                            : 'border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-slate-800 text-xs">Polos (Putih)</span>
                          {finishing === 'polos' && <Check className="w-4 h-4 text-indigo-600" />}
                        </div>
                        <p className="text-[10px] text-slate-500 mt-1">
                          Warna putih polos, siap diamplas halus & dicat mandiri.
                        </p>
                      </button>

                      {/* Full Color finishing */}
                      <button
                        type="button"
                        onClick={() => setFinishing('full_color')}
                        className={`p-3.5 rounded-xl border text-left transition-all ${
                          finishing === 'full_color'
                            ? 'border-indigo-600 bg-indigo-50/40 ring-1 ring-indigo-600'
                            : 'border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-slate-800 text-xs">Full Color Premium</span>
                          {finishing === 'full_color' && <Check className="w-4 h-4 text-indigo-600" />}
                        </div>
                        <p className="text-[10px] text-slate-500 mt-1">
                          Pengecatan tangan profesional dengan detail akurat & finishing anti-UV.
                        </p>
                      </button>
                    </div>
                  </div>

                  {/* Guaranteed Badge */}
                  <div className="bg-slate-50 p-3 rounded-xl flex items-center space-x-3 border border-slate-100">
                    <ShieldCheck className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                    <p className="text-[11px] text-slate-600 leading-snug">
                      <strong>Garansi Kepuasan:</strong> Model dicetak dengan printer SLA LCD 4K untuk detail ekstrem tanpa guratan kasar khas printer rumahan.
                    </p>
                  </div>

                  {/* Action Purchase */}
                  <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-slate-400 uppercase font-semibold block">Total Estimasi Harga</span>
                      <span className="text-slate-900 font-extrabold text-2xl">
                        Rp {getDynamicPrice(selectedProduct, heightCm, finishing).toLocaleString('id-ID')}
                      </span>
                    </div>

                    <button
                      onClick={handleAddToCartClick}
                      disabled={isAdded}
                      className={`flex items-center space-x-2 px-6 py-3 rounded-xl font-bold text-sm transition-all shadow-md ${
                        isAdded
                          ? 'bg-emerald-600 text-white'
                          : 'bg-indigo-600 text-white hover:bg-indigo-700 hover:shadow-lg'
                      }`}
                    >
                      {isAdded ? (
                        <>
                          <Check className="w-4 h-4" />
                          <span>Berhasil Masuk!</span>
                        </>
                      ) : (
                        <>
                          <ShoppingCart className="w-4 h-4" />
                          <span>Tambah ke Keranjang</span>
                        </>
                      )}
                    </button>
                  </div>

                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

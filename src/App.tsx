import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Printer, ShieldAlert, BadgeInfo, PhoneCall, MapPin, Mail, 
  HelpCircle, MessageSquare, ExternalLink, RefreshCw 
} from 'lucide-react';

import Navbar from './components/Navbar';
import ProductCatalog from './components/ProductCatalog';
import CustomForm from './components/CustomForm';
import Cart from './components/Cart';
import OrderStatus from './components/OrderStatus';
import AdminPanel from './components/AdminPanel';

import { CartItem } from './types';

export default function App() {
  const [activeTab, setActiveTab] = useState<'catalog' | 'custom' | 'cart' | 'tracker' | 'admin'>('catalog');
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [selectedTrackId, setSelectedTrackId] = useState<string>('');

  // Load cart items from localStorage on mount
  useEffect(() => {
    const savedCart = localStorage.getItem('studio3d_cart');
    if (savedCart) {
      try {
        setCartItems(JSON.parse(savedCart));
      } catch (e) {
        console.error('Error parsing cart items', e);
      }
    }
  }, []);

  // Save cart items to localStorage on modification
  const saveCartToStorage = (items: CartItem[]) => {
    setCartItems(items);
    localStorage.setItem('studio3d_cart', JSON.stringify(items));
  };

  const handleAddToCart = (item: Omit<CartItem, 'id'>) => {
    const existingIndex = cartItems.findIndex(cartIt => {
      if (cartIt.type !== item.type) return false;
      if (cartIt.finishing !== item.finishing) return false;
      if (cartIt.heightCm !== item.heightCm) return false;
      
      if (item.type === 'catalog') {
        return cartIt.product?.id === item.product?.id;
      } else {
        return cartIt.customSpec?.fileName === item.customSpec?.fileName && 
               cartIt.customSpec?.customType === item.customSpec?.customType;
      }
    });

    if (existingIndex !== -1) {
      // Increment quantity of existing item
      const updated = [...cartItems];
      updated[existingIndex].quantity += 1;
      saveCartToStorage(updated);
    } else {
      // Add as new item
      const newItem: CartItem = {
        ...item,
        id: `cart-item-${Math.random().toString(36).substr(2, 9)}`
      };
      saveCartToStorage([...cartItems, newItem]);
    }
  };

  const handleUpdateQuantity = (id: string, delta: number) => {
    const updated = cartItems.map(item => {
      if (item.id === id) {
        const newQty = item.quantity + delta;
        return { ...item, quantity: Math.max(1, newQty) };
      }
      return item;
    });
    saveCartToStorage(updated);
  };

  const handleRemoveItem = (id: string) => {
    const filtered = cartItems.filter(item => item.id !== id);
    saveCartToStorage(filtered);
  };

  // Callback when checking out completes (receives created order)
  const handleCheckoutComplete = (order: any) => {
    // Clear cart entirely
    saveCartToStorage([]);
    // Load this order code into tracker tab automatically
    setSelectedTrackId(order.id);
    setActiveTab('tracker');
  };

  // Return count of items
  const totalCartQuantity = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <div className="min-h-screen bg-slate-50/50 flex flex-col justify-between font-sans">
      
      {/* Top Header & Navigation */}
      <Navbar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        cartCount={totalCartQuantity} 
      />

      {/* Main Contents Panel */}
      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
          >
            {activeTab === 'catalog' && (
              <ProductCatalog onAddToCart={handleAddToCart} />
            )}
            
            {activeTab === 'custom' && (
              <CustomForm onAddToCart={handleAddToCart} />
            )}
            
            {activeTab === 'cart' && (
              <Cart 
                cartItems={cartItems}
                onUpdateQuantity={handleUpdateQuantity}
                onRemoveItem={handleRemoveItem}
                onCheckoutComplete={handleCheckoutComplete}
              />
            )}
            
            {activeTab === 'tracker' && (
              <OrderStatus 
                initialOrderId={selectedTrackId}
                onClearInitialId={() => setSelectedTrackId('')}
              />
            )}
            
            {activeTab === 'admin' && (
              <AdminPanel />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Footer Info Section */}
      <footer className="bg-slate-900 border-t border-slate-800 text-slate-400 text-xs mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* Logo & About */}
          <div className="space-y-4 md:col-span-1">
            <div className="flex items-center space-x-2">
              <div className="p-1.5 bg-indigo-600 rounded text-white">
                <Printer className="w-4 h-4" />
              </div>
              <span className="text-base font-extrabold text-white tracking-tight">
                Figure<span className="text-indigo-400">Kita</span>
              </span>
            </div>
            <p className="leading-relaxed text-slate-400">
              Solusi manufaktur aditif & cetak kustom 3D figure premium di Indonesia. Presisi tinggi, bahan resin LCD terbaik, dan detail warna hand-painted profesional.
            </p>
          </div>

          {/* Quick Help Guidelines */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-white tracking-wide uppercase">Panduan Cetak</h4>
            <ul className="space-y-2 text-slate-400 leading-normal">
              <li>&bull; File 3D disarankan berekstensi <strong className="text-slate-300">.STL</strong></li>
              <li>&bull; Minimum tebal dinding model: 1.2 mm</li>
              <li>&bull; Bahan Resin disarankan untuk figure detail tinggi</li>
              <li>&bull; Bahan PLA tangguh untuk figure besar & cosplay</li>
            </ul>
          </div>

          {/* Contact Details */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-white tracking-wide uppercase">Lokasi Workshop & Kontak</h4>
            <div className="space-y-2 text-slate-400">
              <p className="flex items-start gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-indigo-400 flex-shrink-0 mt-0.5" />
                <span>Kawasan Industri Kreatif Digital No. 12, Bandung, Jawa Barat</span>
              </p>
              <p className="flex items-center gap-1.5 font-mono">
                <PhoneCall className="w-3.5 h-3.5 text-indigo-400" />
                <span>+62-812-3456-7890</span>
              </p>
              <p className="flex items-center gap-1.5 font-mono">
                <Mail className="w-3.5 h-3.5 text-indigo-400" />
                <span>support@figurekita.id</span>
              </p>
            </div>
          </div>

          {/* Technology Badges */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-white tracking-wide uppercase">Spesifikasi Teknologi</h4>
            <div className="space-y-2">
              <div className="flex justify-between border-b border-slate-800 pb-1.5">
                <span>Printer SLA / LCD:</span>
                <span className="text-slate-200 font-mono font-bold">Phrozen Sonic 4K</span>
              </div>
              <div className="flex justify-between border-b border-slate-800 pb-1.5">
                <span>Printer FDM (PLA):</span>
                <span className="text-slate-200 font-mono font-bold">Bambu Lab X1-Carbon</span>
              </div>
              <div className="flex justify-between pb-1 text-[10px] text-slate-500 italic">
                <span>Mendukung pengiriman kilat berasuransi ke seluruh pelosok Indonesia.</span>
              </div>
            </div>
          </div>

        </div>

        {/* Lower footer copyright line */}
        <div className="bg-slate-950 py-6 border-t border-slate-900 text-center">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-[11px] text-slate-500 font-mono">
              &copy; {new Date().getFullYear()} Figure Kita Indonesia. Seluruh hak cipta dilindungi. Built with AI Studio.
            </p>
            <div className="flex items-center space-x-4 text-[10px] text-slate-500 font-mono">
              <span className="hover:text-indigo-400 transition-colors cursor-pointer">Syarat Ketentuan</span>
              <span>&bull;</span>
              <span className="hover:text-indigo-400 transition-colors cursor-pointer">Kebijakan Privasi</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Trash2, Plus, Minus, CreditCard, MapPin, Phone, Mail, User, 
  ShoppingBag, Check, QrCode, Building, ArrowRight, ShieldCheck 
} from 'lucide-react';
import { CartItem } from '../types';

interface CartProps {
  cartItems: CartItem[];
  onUpdateQuantity: (id: string, delta: number) => void;
  onRemoveItem: (id: string) => void;
  onCheckoutComplete: (order: any) => void;
}

export default function Cart({ cartItems, onUpdateQuantity, onRemoveItem, onCheckoutComplete }: CartProps) {
  // Checkout Form states
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'qris' | 'bank_transfer'>('qris');
  
  // Checking states
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [checkoutStep, setCheckoutStep] = useState<'cart' | 'payment'>('cart');
  const [createdOrder, setCreatedOrder] = useState<any | null>(null);
  const [isPaying, setIsPaying] = useState(false);
  const [isPaidSuccess, setIsPaidSuccess] = useState(false);

  const totalPrice = cartItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);

  // Send Order to Backend
  const handleCreateOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cartItems.length === 0) return;
    
    setIsSubmitting(true);
    
    const orderPayload = {
      customerName,
      customerPhone,
      customerEmail,
      shippingAddress,
      items: cartItems,
      totalAmount: totalPrice,
      paymentMethod,
      notes
    };

    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderPayload)
      });
      
      if (response.ok) {
        const orderData = await response.json();
        setCreatedOrder(orderData);
        setCheckoutStep('payment');
      } else {
        alert('Gagal membuat pesanan, harap cek kembali data Anda.');
      }
    } catch (err) {
      console.error(err);
      alert('Terjadi kesalahan koneksi server.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Simulate Payments API Call
  const handleSimulatePayment = async () => {
    if (!createdOrder) return;
    
    setIsPaying(true);
    
    try {
      const response = await fetch(`/api/orders/${createdOrder.id}/pay`, {
        method: 'POST'
      });
      
      if (response.ok) {
        const data = await response.json();
        setTimeout(() => {
          setIsPaying(false);
          setIsPaidSuccess(true);
          
          // Let it show success, then transition back to App level with order info
          setTimeout(() => {
            onCheckoutComplete(data.order);
          }, 1500);
        }, 1500); // Simulate network latency
      } else {
        setIsPaying(false);
        alert('Simulasi pembayaran gagal.');
      }
    } catch (err) {
      console.error(err);
      setIsPaying(false);
    }
  };

  if (checkoutStep === 'cart' && cartItems.length === 0) {
    return (
      <div className="text-center py-16 max-w-md mx-auto space-y-4">
        <div className="p-4 bg-indigo-50 text-indigo-600 rounded-full inline-block">
          <ShoppingBag className="w-12 h-12" />
        </div>
        <h2 className="text-xl font-bold text-slate-800">Keranjang Masih Kosong</h2>
        <p className="text-sm text-slate-500">
          Belum ada produk yang Anda tambahkan. Silakan pilih dari Katalog Figure premium kami atau ajukan kustom cetak file 3D Anda sendiri!
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto">
      <AnimatePresence mode="wait">
        
        {/* STEP 1: REVIEW CART AND CHECOUT FORM */}
        {checkoutStep === 'cart' && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8"
          >
            {/* Cart Items List */}
            <div className="lg:col-span-7 space-y-6">
              <h2 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
                <ShoppingBag className="w-6 h-6 text-indigo-600" />
                Daftar Keranjang Anda ({cartItems.length})
              </h2>

              <div className="space-y-4">
                {cartItems.map((item) => (
                  <div 
                    key={item.id} 
                    className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-100 shadow-sm flex space-x-4 items-start"
                  >
                    {/* Item Image or Placeholder Icon */}
                    <div className="w-20 h-20 bg-slate-50 rounded-xl overflow-hidden flex-shrink-0 border border-slate-100 flex items-center justify-center">
                      {item.type === 'catalog' && item.product ? (
                        <img 
                          src={item.product.imagePath} 
                          alt={item.product.name} 
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover" 
                        />
                      ) : (
                        <div className="p-3 bg-indigo-50 rounded-xl text-indigo-600">
                          <QrCode className="w-8 h-8" />
                        </div>
                      )}
                    </div>

                    {/* Item Details */}
                    <div className="flex-grow flex flex-col justify-between min-h-[80px]">
                      <div>
                        <div className="flex items-start justify-between">
                          <h3 className="font-bold text-slate-800 text-sm sm:text-base leading-snug">
                            {item.type === 'catalog' ? item.product?.name : 'Kustom Figure Cetak'}
                          </h3>
                          <button
                            onClick={() => onRemoveItem(item.id)}
                            className="text-slate-400 hover:text-rose-600 p-1 rounded-lg hover:bg-slate-50 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        
                        {/* Tags */}
                        <div className="flex flex-wrap gap-1.5 mt-1 text-[10px] text-slate-500">
                          <span className="bg-slate-100 px-2 py-0.5 rounded-full font-mono">
                            Tinggi: {item.heightCm}cm
                          </span>
                          <span className="bg-slate-100 px-2 py-0.5 rounded-full">
                            Pewarnaan: {item.finishing === 'full_color' ? 'Full Color' : 'Polos'}
                          </span>
                          {item.type === 'custom' && item.customSpec && (
                            <span className="bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-full font-semibold">
                              Custom {item.customSpec.customType === '3d_file' ? '3D' : '2D'}
                            </span>
                          )}
                        </div>

                        {item.type === 'custom' && item.customSpec && (
                          <p className="text-[10px] text-slate-400 mt-1.5 line-clamp-1 italic">
                            File: {item.customSpec.fileName}
                          </p>
                        )}
                      </div>

                      {/* Quantity & Subtotal Price */}
                      <div className="flex items-center justify-between pt-2 mt-2 border-t border-slate-50">
                        {/* Qty Adjustment */}
                        <div className="flex items-center border border-slate-200 rounded-lg p-0.5 bg-slate-50/50">
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(item.id, -1)}
                            className="p-1 rounded-md text-slate-500 hover:bg-white hover:text-slate-800 transition-colors"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="px-3 text-xs font-bold text-slate-800 font-mono">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(item.id, 1)}
                            className="p-1 rounded-md text-slate-500 hover:bg-white hover:text-slate-800 transition-colors"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {/* Price */}
                        <span className="font-extrabold text-sm sm:text-base text-indigo-600 font-mono">
                          Rp {(item.price * item.quantity).toLocaleString('id-ID')}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Checkout Billing Form */}
            <form onSubmit={handleCreateOrder} className="lg:col-span-5 bg-white p-6 sm:p-8 rounded-3xl border border-slate-100 shadow-sm space-y-6">
              <h3 className="text-lg font-bold text-slate-900 tracking-tight pb-3 border-b border-slate-100 flex items-center gap-2">
                <MapPin className="w-5 h-5 text-indigo-600" />
                Informasi Pengiriman & Pembayaran
              </h3>

              <div className="space-y-4">
                {/* Name Input */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-slate-400" /> Nama Penerima
                  </label>
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Nama lengkap Anda..."
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-600 text-sm"
                    required
                  />
                </div>

                {/* Phone Input */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-slate-400" /> Nomor WhatsApp Aktif
                  </label>
                  <input
                    type="tel"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="Contoh: 08123456789"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-600 text-sm"
                    required
                  />
                </div>

                {/* Email Input */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-slate-400" /> Alamat Email
                  </label>
                  <input
                    type="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="nama@email.com"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-600 text-sm"
                    required
                  />
                </div>

                {/* Shipping Address */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" /> Alamat Lengkap Pengiriman
                  </label>
                  <textarea
                    value={shippingAddress}
                    onChange={(e) => setShippingAddress(e.target.value)}
                    placeholder="Nama jalan, Nomor rumah, RT/RW, Kelurahan, Kecamatan, Kota/Kabupaten, Kode Pos..."
                    rows={3}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-600 text-sm leading-relaxed"
                    required
                  />
                </div>

                {/* Payment Method Option */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-700 block">Metode Pembayaran Terintegrasi</label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('qris')}
                      className={`p-3 rounded-xl border flex flex-col items-center justify-center space-y-1 text-center transition-all ${
                        paymentMethod === 'qris'
                          ? 'bg-indigo-50 border-indigo-600 ring-1 ring-indigo-600'
                          : 'bg-white border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <QrCode className="w-5 h-5 text-indigo-600" />
                      <span className="text-[11px] font-bold text-slate-800">QRIS Instan</span>
                      <span className="text-[9px] text-slate-400">Scan & Verifikasi Otomatis</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPaymentMethod('bank_transfer')}
                      className={`p-3 rounded-xl border flex flex-col items-center justify-center space-y-1 text-center transition-all ${
                        paymentMethod === 'bank_transfer'
                          ? 'bg-indigo-50 border-indigo-600 ring-1 ring-indigo-600'
                          : 'bg-white border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <Building className="w-5 h-5 text-indigo-600" />
                      <span className="text-[11px] font-bold text-slate-800">Transfer Bank</span>
                      <span className="text-[9px] text-slate-400">Verifikasi Manual / BCA</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Price Breakdown Summary */}
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-2 text-xs">
                <div className="flex justify-between text-slate-500">
                  <span>Subtotal Belanja:</span>
                  <span className="font-semibold font-mono text-slate-700">Rp {totalPrice.toLocaleString('id-ID')}</span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>Ongkos Kirim:</span>
                  <span className="font-semibold text-emerald-600">GRATIS PROMO</span>
                </div>
                <div className="flex justify-between pt-2 border-t border-slate-200/60 text-sm font-bold text-slate-800">
                  <span>Total Bayar:</span>
                  <span className="text-lg text-indigo-600 font-extrabold font-mono">Rp {totalPrice.toLocaleString('id-ID')}</span>
                </div>
              </div>

              {/* Action Submit Checkout */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-4 bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm rounded-xl transition-all shadow-md flex items-center justify-center space-x-2"
              >
                {isSubmitting ? (
                  <span>Sedang memproses...</span>
                ) : (
                  <>
                    <span>Proses Checkout</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          </motion.div>
        )}

        {/* STEP 2: GATEWAY INTEGRATED PAYMENT SIMULATION */}
        {checkoutStep === 'payment' && createdOrder && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="max-w-xl mx-auto bg-white rounded-3xl border border-slate-100 shadow-xl overflow-hidden"
          >
            {/* Header payment */}
            <div className="bg-slate-900 text-white p-6 sm:p-8 text-center space-y-2">
              <span className="px-2.5 py-0.5 bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-xs font-mono rounded-full uppercase tracking-wider">
                Gerbang Pembayaran Terintegrasi
              </span>
              <h2 className="text-2xl font-bold tracking-tight">Menunggu Pembayaran</h2>
              <p className="text-xs text-slate-400">Kode Invoice: <span className="font-mono text-white font-bold">{createdOrder.id}</span></p>
              <p className="text-lg font-extrabold text-indigo-400 font-mono">Rp {createdOrder.totalAmount.toLocaleString('id-ID')}</p>
            </div>

            {/* Payment visual details */}
            <div className="p-6 sm:p-8 space-y-6 text-center">
              {paymentMethod === 'qris' ? (
                <div className="space-y-4">
                  <div className="p-4 bg-slate-50 border border-slate-200/60 rounded-2xl inline-block">
                    {/* Realistic Mock QRIS Design */}
                    <div className="w-48 h-48 mx-auto bg-white border border-slate-200 p-2 rounded-lg flex flex-col justify-between shadow-sm relative">
                      {/* Red bar typical of QRIS logo */}
                      <div className="text-center font-extrabold text-[10px] text-red-600 bg-slate-50 py-0.5 border-b border-slate-100 tracking-wide">
                        QRIS GPN INDONESIA
                      </div>
                      
                      {/* Pseudo QR code block with small blocks */}
                      <div className="flex-grow flex items-center justify-center">
                        <div className="grid grid-cols-5 gap-1.5 p-1">
                          <div className="w-7 h-7 bg-slate-900 rounded border-2 border-white ring-2 ring-slate-900"></div>
                          <div className="w-7 h-7 bg-slate-900/40 rounded"></div>
                          <div className="w-7 h-7 bg-slate-900 rounded"></div>
                          <div className="w-7 h-7 bg-slate-900/60 rounded"></div>
                          <div className="w-7 h-7 bg-slate-900 rounded border-2 border-white ring-2 ring-slate-900"></div>
                          <div className="w-7 h-7 bg-slate-900/25 rounded"></div>
                          <div className="w-7 h-7 bg-slate-900 rounded"></div>
                          <div className="w-7 h-7 bg-slate-900/80 rounded"></div>
                          <div className="w-7 h-7 bg-slate-900/30 rounded"></div>
                          <div className="w-7 h-7 bg-slate-900/50 rounded"></div>
                          <div className="w-7 h-7 bg-slate-900 rounded"></div>
                          <div className="w-7 h-7 bg-slate-900/15 rounded"></div>
                          <div className="w-7 h-7 bg-indigo-600 rounded"></div> {/* Highlight */}
                          <div className="w-7 h-7 bg-slate-900/85 rounded"></div>
                          <div className="w-7 h-7 bg-slate-900 rounded"></div>
                          <div className="w-7 h-7 bg-slate-900/60 rounded"></div>
                          <div className="w-7 h-7 bg-slate-900 rounded"></div>
                          <div className="w-7 h-7 bg-slate-900/40 rounded"></div>
                          <div className="w-7 h-7 bg-slate-900 rounded"></div>
                          <div className="w-7 h-7 bg-slate-900/70 rounded"></div>
                          <div className="w-7 h-7 bg-slate-900 rounded border-2 border-white ring-2 ring-slate-900"></div>
                          <div className="w-7 h-7 bg-slate-900/10 rounded"></div>
                          <div className="w-7 h-7 bg-slate-900 rounded"></div>
                          <div className="w-7 h-7 bg-slate-900/45 rounded"></div>
                          <div className="w-7 h-7 bg-slate-900 rounded border-2 border-white ring-2 ring-slate-900"></div>
                        </div>
                      </div>

                      <div className="text-[7px] text-slate-400 font-mono uppercase">Studio3D-Payment-Gate</div>
                    </div>
                  </div>
                  <div className="space-y-1.5 max-w-sm mx-auto">
                    <p className="font-bold text-slate-800 text-sm">Pindai Kode QR di atas</p>
                    <p className="text-slate-500 text-xs leading-relaxed">
                      Mendukung semua aplikasi e-wallet (Gopay, OVO, Dana, LinkAja) atau m-Banking Indonesia Anda. Status pembayaran akan terverifikasi otomatis.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="bg-slate-50 p-5 rounded-2xl text-left border border-slate-100 space-y-4 max-w-sm mx-auto">
                  <div className="flex items-center space-x-3 pb-3 border-b border-slate-200/60">
                    <div className="px-2.5 py-1 bg-indigo-600 rounded text-white font-extrabold text-xs">
                      BCA
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 font-semibold block">Bank Transfer Indonesia</span>
                      <span className="font-bold text-slate-800 text-sm">Bank Central Asia</span>
                    </div>
                  </div>
                  <div className="space-y-3 text-xs">
                    <div>
                      <span className="text-slate-400 block">Nomor Rekening:</span>
                      <div className="flex items-center justify-between mt-1">
                        <span className="font-bold text-slate-800 text-base font-mono">8042 1192 4410</span>
                        <span className="text-indigo-600 font-bold bg-indigo-50 px-2 py-0.5 rounded cursor-pointer hover:bg-indigo-100">Salin</span>
                      </div>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Nama Penerima Rekening:</span>
                      <span className="font-bold text-slate-800 block mt-0.5">PT STUDIO TIGA DIMENSI</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Security info */}
              <div className="bg-emerald-50 p-3.5 rounded-xl flex items-center space-x-3 border border-emerald-100 text-emerald-800 max-w-sm mx-auto">
                <ShieldCheck className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                <p className="text-[10px] text-left leading-normal">
                  <strong>Simulasi Gateway Pembayaran Aman:</strong> Tombol di bawah mensimulasikan respons pembayaran lunas dari server bank untuk melacak status pengerjaan secara real-time.
                </p>
              </div>

              {/* Actions Simulate Verification */}
              <div className="pt-4 border-t border-slate-100 space-y-3">
                <button
                  type="button"
                  onClick={handleSimulatePayment}
                  disabled={isPaying || isPaidSuccess}
                  className={`w-full py-3 rounded-xl font-bold text-sm transition-all shadow-md flex items-center justify-center space-x-2 ${
                    isPaidSuccess
                      ? 'bg-emerald-600 text-white'
                      : isPaying
                        ? 'bg-indigo-300 text-white cursor-not-allowed'
                        : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                  }`}
                >
                  {isPaidSuccess ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Pembayaran Lunas Terverifikasi!</span>
                    </>
                  ) : isPaying ? (
                    <span>Sedang memverifikasi transaksi...</span>
                  ) : (
                    <>
                      <span>Saya Sudah Bayar (Simulasi Sukses)</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => onCheckoutComplete(createdOrder)}
                  className="text-xs font-semibold text-slate-500 hover:text-indigo-600 transition-colors block w-full text-center py-1"
                >
                  Lewati Pembayaran (Bayar Nanti) &rarr;
                </button>
              </div>
            </div>
          </motion.div>
        )}

      </AnimatePresence>
    </div>
  );
}

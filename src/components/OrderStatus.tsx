import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Search, SearchCheck, Calendar, MapPin, Truck, AlertCircle, Info, Check, Clock, Box, Play, CheckCircle
} from 'lucide-react';
import { Order } from '../types';
import type { OrderStatus as OrderStatusType } from '../types';
import { statusMetadata } from '../data';

interface OrderStatusProps {
  initialOrderId?: string;
  onClearInitialId?: () => void;
}

export default function OrderStatus({ initialOrderId, onClearInitialId }: OrderStatusProps) {
  const [searchId, setSearchId] = useState(initialOrderId || '');
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [recentOrders, setRecentOrders] = useState<any[]>([]);

  // Fetch recent orders for easy demo access
  const fetchRecentOrders = async () => {
    try {
      const res = await fetch('/api/orders');
      if (res.ok) {
        const data = await res.json();
        setRecentOrders(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchRecentOrders();
  }, []);

  // Handle searching an order by ID
  const handleSearch = async (orderIdToSearch: string) => {
    if (!orderIdToSearch.trim()) return;
    
    setLoading(true);
    setError('');
    setOrder(null);
    
    try {
      const res = await fetch(`/api/orders/${orderIdToSearch.trim()}`);
      if (res.ok) {
        const data = await res.json();
        setOrder(data);
        setSearchId(data.id); // Normalize case
      } else {
        const errData = await res.json();
        setError(errData.message || 'Pesanan tidak ditemukan.');
      }
    } catch (err) {
      setError('Gagal menghubungi server pelacakan.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // If initialOrderId is passed, search it on mount
  useEffect(() => {
    if (initialOrderId) {
      handleSearch(initialOrderId);
      if (onClearInitialId) {
        onClearInitialId();
      }
    }
  }, [initialOrderId]);

  // Order status progression array
  const stepsKeys: OrderStatusType[] = [
    'pembayaran',
    'slicing',
    'printing',
    'finishing',
    'packaging',
    'dikirim',
    'selesai'
  ];

  const currentStepIndex = order ? statusMetadata[order.status]?.step ?? 0 : 0;

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Search Bar section */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-100 shadow-sm space-y-4">
        <h2 className="text-xl font-bold text-slate-950 tracking-tight">Pelacakan Status Pesanan & Produksi</h2>
        <p className="text-slate-500 text-xs">
          Masukkan kode Invoice (contoh: <span className="font-mono text-indigo-600 font-semibold">INV-98214</span>) untuk melihat kemajuan pengerjaan printer 3D, pengecatan, hingga pengantaran kurir secara real-time.
        </p>

        <div className="flex gap-2">
          <div className="relative flex-grow">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
            <input
              type="text"
              value={searchId}
              onChange={(e) => setSearchId(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch(searchId)}
              placeholder="Masukkan kode invoice (INV-XXXXX)..."
              className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-600 text-sm font-mono tracking-wider placeholder:text-slate-400"
            />
          </div>
          <button
            onClick={() => handleSearch(searchId)}
            disabled={loading}
            className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold rounded-xl transition-all shadow-md flex items-center space-x-2 flex-shrink-0"
          >
            <span>{loading ? 'Mencari...' : 'Lacak'}</span>
          </button>
        </div>

        {/* Recent Orders List for demo ease of use */}
        {recentOrders.length > 0 && (
          <div className="pt-2">
            <span className="text-[10px] text-slate-400 uppercase font-semibold block mb-2">Riwayat / Contoh Pesanan Tersedia:</span>
            <div className="flex flex-wrap gap-2">
              {recentOrders.map((o) => (
                <button
                  key={o.id}
                  onClick={() => {
                    setSearchId(o.id);
                    handleSearch(o.id);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono font-medium border transition-all ${
                    order?.id === o.id
                      ? 'bg-indigo-50 border-indigo-200 text-indigo-700'
                      : 'bg-slate-50 hover:bg-slate-100 border-slate-200/80 text-slate-600'
                  }`}
                >
                  {o.id} ({o.customerName.split(' ')[0]}) - <span className="font-sans text-[10px] italic font-normal text-slate-400">{statusMetadata[o.status as OrderStatusType]?.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Error View */}
      {error && (
        <div className="bg-rose-50 border border-rose-100 p-5 rounded-2xl flex items-start space-x-3 text-rose-700 max-w-lg mx-auto shadow-sm">
          <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5 text-rose-500" />
          <div className="space-y-1">
            <h4 className="font-bold text-sm">Pesanan Tidak Ditemukan</h4>
            <p className="text-xs leading-normal">{error}</p>
          </div>
        </div>
      )}

      {/* Tracked Order Details */}
      {order && (
        <div className="space-y-8">
          {/* Status Progress Header Box */}
          <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden grid grid-cols-1 md:grid-cols-12">
            {/* Left box: General detail */}
            <div className="p-6 sm:p-8 md:col-span-8 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="space-y-1">
                  <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Status Pesanan Saat Ini</span>
                  <h3 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
                    {statusMetadata[order.status].label}
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${order.paymentStatus === 'paid' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-amber-50 text-amber-700 border border-amber-200'}`}>
                      {order.paymentStatus === 'paid' ? 'LUNAS' : 'BELUM BAYAR'}
                    </span>
                  </h3>
                </div>
                
                <div className="text-right">
                  <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider block">Tanggal Order</span>
                  <span className="text-sm font-semibold text-slate-700 font-mono">
                    {new Date(order.createdAt).toLocaleDateString('id-ID', {
                      year: 'numeric', month: 'long', day: 'numeric'
                    })}
                  </span>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="space-y-2">
                <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${statusMetadata[order.status].percent}%` }}
                    transition={{ duration: 0.8, ease: 'easeOut' }}
                    className="h-full bg-indigo-600 rounded-full"
                  />
                </div>
                <p className="text-xs text-slate-500 italic">
                  <strong>Keterangan:</strong> {statusMetadata[order.status].description}
                </p>
              </div>
            </div>

            {/* Right box: Customer quick reference info */}
            <div className="bg-slate-50/70 p-6 sm:p-8 md:col-span-4 border-t md:border-t-0 md:border-l border-slate-100 flex flex-col justify-between space-y-4">
              <div className="space-y-3 text-xs">
                <div>
                  <span className="text-slate-400 font-semibold uppercase text-[9px] tracking-wider block">Diterima Oleh</span>
                  <span className="font-bold text-slate-800 text-sm">{order.customerName}</span>
                </div>
                <div>
                  <span className="text-slate-400 font-semibold uppercase text-[9px] tracking-wider block">Alamat Tujuan</span>
                  <span className="text-slate-600 leading-normal line-clamp-2 mt-0.5">{order.shippingAddress}</span>
                </div>
                {order.trackingNumber && (
                  <div>
                    <span className="text-slate-400 font-semibold uppercase text-[9px] tracking-wider block flex items-center gap-1">
                      <Truck className="w-3 h-3 text-indigo-600" /> Resi Ekspedisi
                    </span>
                    <span className="font-mono font-bold text-indigo-700 mt-0.5 block">{order.trackingNumber}</span>
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-slate-200/60 flex justify-between items-center text-xs">
                <span className="font-bold text-slate-500">Total Biaya:</span>
                <span className="font-extrabold text-slate-900 font-mono text-base">
                  Rp {order.totalAmount.toLocaleString('id-ID')}
                </span>
              </div>
            </div>
          </div>

          {/* Vertical Timeline Production */}
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-100 shadow-sm space-y-6">
            <h3 className="text-lg font-bold text-slate-950 tracking-tight flex items-center gap-2">
              <Clock className="w-5 h-5 text-indigo-600" />
              Alur Produksi Figure Anda
            </h3>

            {/* Steps List */}
            <div className="relative pl-6 border-l-2 border-slate-100 ml-3 space-y-8">
              {stepsKeys.map((key, index) => {
                const stepMeta = statusMetadata[key];
                const isCompleted = index < currentStepIndex;
                const isCurrent = index === currentStepIndex;
                const isUpcoming = index > currentStepIndex;

                return (
                  <div key={key} className="relative">
                    {/* Circle Step indicator */}
                    <div className={`absolute -left-[31px] top-0.5 w-[18px] h-[18px] rounded-full flex items-center justify-center transition-all ${
                      isCompleted 
                        ? 'bg-emerald-600 text-white ring-4 ring-emerald-50' 
                        : isCurrent 
                          ? 'bg-indigo-600 text-white ring-4 ring-indigo-50 animate-pulse'
                          : 'bg-white border-2 border-slate-200 text-slate-400'
                    }`}>
                      {isCompleted ? (
                        <Check className="w-3 h-3 stroke-[3]" />
                      ) : isCurrent ? (
                        <div className="w-1.5 h-1.5 bg-white rounded-full"></div>
                      ) : null}
                    </div>

                    {/* Step details */}
                    <div className="space-y-1">
                      <h4 className={`text-sm font-bold tracking-tight ${
                        isCompleted 
                          ? 'text-emerald-700' 
                          : isCurrent 
                            ? 'text-indigo-600' 
                            : 'text-slate-400'
                      }`}>
                        {stepMeta.label}
                        {isCurrent && (
                          <span className="ml-2 px-2 py-0.5 bg-indigo-50 text-indigo-600 text-[9px] font-bold rounded-full border border-indigo-100 animate-bounce inline-block">
                            PROSES SEKARANG
                          </span>
                        )}
                      </h4>
                      <p className={`text-xs ${isCurrent ? 'text-slate-600 font-medium' : 'text-slate-400'}`}>
                        {index === 0 && order.paymentStatus === 'unpaid' 
                          ? 'Silakan selesaikan pembayaran agar model Anda bisa dilanjutkan ke tahap persiapan cetak.' 
                          : stepMeta.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Order Itemized Summary List */}
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-100 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider pb-2 border-b border-slate-100">Rincian Item Yang Diproduksi</h3>
            <div className="space-y-4">
              {order.items.map((item, idx) => (
                <div key={item.id || idx} className="flex space-x-4 items-center justify-between text-xs">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-slate-50 border border-slate-100 rounded-lg flex items-center justify-center text-slate-500 font-bold">
                      {idx + 1}
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-800 text-sm">
                        {item.type === 'catalog' ? item.product?.name : 'Kustom Figure Cetak'}
                      </h4>
                      <p className="text-slate-400 text-[10px] mt-0.5">
                        Tinggi: <span className="font-semibold text-slate-600">{item.heightCm} cm</span> | finishing: <span className="font-semibold text-slate-600">{item.finishing === 'full_color' ? 'Full Color' : 'Polos'}</span>
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="font-mono font-bold text-slate-700 block">Rp {item.price.toLocaleString('id-ID')}</span>
                    <span className="text-[10px] text-slate-400 block">{item.quantity} pcs</span>
                  </div>
                </div>
              ))}
            </div>

            {order.notes && (
              <div className="p-3 bg-slate-50 rounded-xl text-slate-600 text-xs mt-4">
                <strong>Catatan Tambahan Pelanggan:</strong>
                <p className="mt-1 italic">&ldquo;{order.notes}&rdquo;</p>
              </div>
            )}
          </div>

        </div>
      )}
    </div>
  );
}

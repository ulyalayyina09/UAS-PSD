import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Settings, Layers, RefreshCw, CheckCircle, ShieldAlert, 
  Trash2, ArrowRight, Printer, Palette, Truck, Package, DollarSign
} from 'lucide-react';
import { Order, OrderStatus } from '../types';
import { statusMetadata } from '../data';

interface AdminPanelProps {
  onOrderUpdated?: () => void;
}

export default function AdminPanel({ onOrderUpdated }: AdminPanelProps) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/orders');
      if (res.ok) {
        const data = await res.json();
        setOrders(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleUpdateStatus = async (orderId: string, status: OrderStatus) => {
    try {
      const res = await fetch(`/api/orders/${orderId}/update-status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      
      if (res.ok) {
        setMessage(`Berhasil mengubah status ${orderId} menjadi: ${statusMetadata[status].label}`);
        fetchOrders();
        if (onOrderUpdated) onOrderUpdated();
        setTimeout(() => setMessage(''), 3000);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleResetDB = async () => {
    if (!window.confirm('Apakah Anda yakin ingin mengatur ulang data pesanan ke setelan pabrik?')) return;
    try {
      const res = await fetch('/api/orders/reset', { method: 'POST' });
      if (res.ok) {
        setMessage('Database pesanan berhasil disetel ulang.');
        fetchOrders();
        if (onOrderUpdated) onOrderUpdated();
        setTimeout(() => setMessage(''), 3000);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Helper icons for status controls
  const getStatusIcon = (status: OrderStatus) => {
    switch (status) {
      case 'pembayaran': return <DollarSign className="w-4 h-4" />;
      case 'slicing': return <Layers className="w-4 h-4" />;
      case 'printing': return <Printer className="w-4 h-4" />;
      case 'finishing': return <Palette className="w-4 h-4" />;
      case 'packaging': return <Package className="w-4 h-4" />;
      case 'dikirim': return <Truck className="w-4 h-4" />;
      case 'selesai': return <CheckCircle className="w-4 h-4" />;
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Admin Panel Welcome */}
      <div className="bg-indigo-900 text-white rounded-3xl p-6 sm:p-8 border border-indigo-950 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 shadow-md">
        <div className="space-y-1">
          <h2 className="text-xl font-bold tracking-tight flex items-center gap-2">
            <Settings className="w-5 h-5 animate-spin" />
            Panel Operator Produksi (Simulasi Workspace)
          </h2>
          <p className="text-xs text-indigo-200">
            Kendali penuh alur workshop pencetakan 3D. Di sini Anda bertindak sebagai admin untuk mengubah status pesanan pelanggan dan menguji sistem pelacakan otomatis.
          </p>
        </div>

        <button
          onClick={handleResetDB}
          className="px-4 py-2 bg-indigo-800 hover:bg-indigo-700 text-white border border-indigo-700 hover:border-indigo-600 rounded-xl text-xs font-bold transition-all flex items-center justify-center space-x-1.5 self-start sm:self-center"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Reset Database</span>
        </button>
      </div>

      {/* Success notification banner */}
      {message && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-semibold flex items-center space-x-2"
        >
          <CheckCircle className="w-4 h-4 text-emerald-600" />
          <span>{message}</span>
        </motion.div>
      )}

      {/* Orders List Grid */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold text-slate-900 tracking-tight flex items-center gap-2">
          <span>Daftar Pesanan Masuk</span>
          <span className="px-2.5 py-0.5 bg-slate-100 text-slate-700 text-xs font-semibold rounded-full border border-slate-200">
            {orders.length} Total
          </span>
        </h3>

        {loading ? (
          <div className="text-center py-12 text-slate-500 text-sm">Memuat daftar pesanan...</div>
        ) : orders.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-slate-200 text-slate-500 text-sm">
            Tidak ada pesanan masuk dalam database. Silakan buat pesanan di halaman Katalog atau Kustom terlebih dahulu.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6">
            {orders.map((order) => {
              const currentStatusMeta = statusMetadata[order.status];
              return (
                <div 
                  key={order.id}
                  className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden flex flex-col md:flex-row divide-y md:divide-y-0 md:divide-x divide-slate-100 hover:border-indigo-100 transition-colors"
                >
                  {/* Left Column: Order metadata */}
                  <div className="p-5 md:w-1/3 space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-bold text-slate-900 text-base">{order.id}</span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${order.paymentStatus === 'paid' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-amber-50 text-amber-700 border border-amber-100'}`}>
                        {order.paymentStatus === 'paid' ? 'LUNAS' : 'BELUM BAYAR'}
                      </span>
                    </div>

                    <div className="space-y-1.5 text-xs">
                      <div>
                        <span className="text-slate-400 font-semibold uppercase text-[9px] block">Pemesan:</span>
                        <span className="font-bold text-slate-800">{order.customerName}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 font-semibold uppercase text-[9px] block">Kontak:</span>
                        <span className="text-slate-600 font-mono">{order.customerPhone} | {order.customerEmail}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 font-semibold uppercase text-[9px] block">Item Cetak:</span>
                        <div className="mt-1 space-y-1">
                          {order.items.map((it, idx) => (
                            <span key={idx} className="inline-block bg-slate-50 border border-slate-100 px-2 py-0.5 rounded text-[10px] text-slate-700 font-medium mr-1 mb-1">
                              {it.type === 'catalog' ? it.product?.name : 'Kustom 3D/2D'} ({it.heightCm}cm, {it.finishing === 'full_color' ? 'Color' : 'Polos'}) x{it.quantity}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Status controllers */}
                  <div className="p-5 md:w-2/3 flex flex-col justify-between space-y-4 bg-slate-50/30">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                      <div>
                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Status Produksi Sekarang:</span>
                        <span className="text-sm font-extrabold text-slate-800 flex items-center gap-1.5">
                          {getStatusIcon(order.status)}
                          {currentStatusMeta.label}
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] text-slate-400 font-bold uppercase block">Nilai Transaksi:</span>
                        <span className="font-mono font-bold text-indigo-600 text-sm">Rp {order.totalAmount.toLocaleString('id-ID')}</span>
                      </div>
                    </div>

                    {/* Controller Action buttons */}
                    <div className="space-y-2">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Pindah Alur Produksi:</span>
                      
                      <div className="flex flex-wrap gap-1.5">
                        <button
                          onClick={() => handleUpdateStatus(order.id, 'pembayaran')}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition-all border ${
                            order.status === 'pembayaran'
                              ? 'bg-amber-50 border-amber-300 text-amber-700 shadow-sm ring-1 ring-amber-300'
                              : 'bg-white border-slate-200/80 text-slate-600 hover:border-slate-300'
                          }`}
                        >
                          <DollarSign className="w-3.5 h-3.5" />
                          <span>Pihak Ke-1 (Menunggu Bayar)</span>
                        </button>

                        <button
                          onClick={() => handleUpdateStatus(order.id, 'slicing')}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition-all border ${
                            order.status === 'slicing'
                              ? 'bg-indigo-50 border-indigo-300 text-indigo-700 shadow-sm ring-1 ring-indigo-300'
                              : 'bg-white border-slate-200/80 text-slate-600 hover:border-slate-300'
                          }`}
                        >
                          <Layers className="w-3.5 h-3.5" />
                          <span>Slicing 3D</span>
                        </button>

                        <button
                          onClick={() => handleUpdateStatus(order.id, 'printing')}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition-all border ${
                            order.status === 'printing'
                              ? 'bg-blue-50 border-blue-300 text-blue-700 shadow-sm ring-1 ring-blue-300'
                              : 'bg-white border-slate-200/80 text-slate-600 hover:border-slate-300'
                          }`}
                        >
                          <Printer className="w-3.5 h-3.5" />
                          <span>Cetak 3D</span>
                        </button>

                        <button
                          onClick={() => handleUpdateStatus(order.id, 'finishing')}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition-all border ${
                            order.status === 'finishing'
                              ? 'bg-purple-50 border-purple-300 text-purple-700 shadow-sm ring-1 ring-purple-300'
                              : 'bg-white border-slate-200/80 text-slate-600 hover:border-slate-300'
                          }`}
                        >
                          <Palette className="w-3.5 h-3.5" />
                          <span>Pewarnaan</span>
                        </button>

                        <button
                          onClick={() => handleUpdateStatus(order.id, 'packaging')}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition-all border ${
                            order.status === 'packaging'
                              ? 'bg-pink-50 border-pink-300 text-pink-700 shadow-sm ring-1 ring-pink-300'
                              : 'bg-white border-slate-200/80 text-slate-600 hover:border-slate-300'
                          }`}
                        >
                          <Package className="w-3.5 h-3.5" />
                          <span>Pengepakan</span>
                        </button>

                        <button
                          onClick={() => handleUpdateStatus(order.id, 'dikirim')}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition-all border ${
                            order.status === 'dikirim'
                              ? 'bg-teal-50 border-teal-300 text-teal-700 shadow-sm ring-1 ring-teal-300'
                              : 'bg-white border-slate-200/80 text-slate-600 hover:border-slate-300'
                          }`}
                        >
                          <Truck className="w-3.5 h-3.5" />
                          <span>Kirim Kurir</span>
                        </button>

                        <button
                          onClick={() => handleUpdateStatus(order.id, 'selesai')}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition-all border ${
                            order.status === 'selesai'
                              ? 'bg-emerald-50 border-emerald-300 text-emerald-700 shadow-sm ring-1 ring-emerald-300'
                              : 'bg-white border-slate-200/80 text-slate-600 hover:border-slate-300'
                          }`}
                        >
                          <CheckCircle className="w-3.5 h-3.5" />
                          <span>Selesai</span>
                        </button>
                      </div>
                    </div>

                    {/* Shipping Tracking label indicator */}
                    {order.trackingNumber && (
                      <p className="text-[10px] text-slate-500 font-mono flex items-center gap-1">
                        <Truck className="w-3 h-3 text-indigo-600" />
                        Resi Pengiriman Aktif: <strong className="text-slate-700">{order.trackingNumber}</strong>
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

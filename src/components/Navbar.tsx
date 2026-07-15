import { ShoppingBag, Printer, Search, Settings, FileSpreadsheet } from 'lucide-react';

interface NavbarProps {
  activeTab: 'catalog' | 'custom' | 'cart' | 'tracker' | 'admin';
  setActiveTab: (tab: 'catalog' | 'custom' | 'cart' | 'tracker' | 'admin') => void;
  cartCount: number;
}

export default function Navbar({ activeTab, setActiveTab, cartCount }: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo */}
          <div className="flex items-center space-x-2 cursor-pointer" onClick={() => setActiveTab('catalog')}>
            <div className="p-2 bg-indigo-600 rounded-lg text-white">
              <Printer className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <span className="text-xl font-bold tracking-tight text-slate-900">
                Figure<span className="text-indigo-600">Kita</span>
              </span>
              <span className="hidden sm:block text-[10px] font-mono text-slate-500 uppercase tracking-widest leading-none">
                Figure & Custom Print
              </span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="flex items-center space-x-1 sm:space-x-4">
            <button
              onClick={() => setActiveTab('catalog')}
              className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                activeTab === 'catalog'
                  ? 'bg-slate-100 text-indigo-700'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              Katalog Figure
            </button>
            <button
              onClick={() => setActiveTab('custom')}
              className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                activeTab === 'custom'
                  ? 'bg-slate-100 text-indigo-700'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              Custom 3D
            </button>
            <button
              onClick={() => setActiveTab('tracker')}
              className={`flex items-center space-x-1 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                activeTab === 'tracker'
                  ? 'bg-slate-100 text-indigo-700'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <Search className="w-4 h-4" />
              <span>Lacak Pesanan</span>
            </button>
          </nav>

          {/* Actions: Cart & Sandbox Admin */}
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setActiveTab('admin')}
              className={`p-2 rounded-lg text-slate-600 hover:text-indigo-600 hover:bg-slate-100 transition-all relative ${
                activeTab === 'admin' ? 'bg-indigo-50 text-indigo-600' : ''
              }`}
              title="Dashboard Admin (Simulasi Alur Produksi)"
            >
              <Settings className="w-5 h-5" />
              <span className="absolute -top-1 -right-1 flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
              </span>
            </button>

            <button
              onClick={() => setActiveTab('cart')}
              className={`p-2.5 rounded-lg text-slate-700 hover:text-indigo-600 hover:bg-slate-100 transition-all relative border border-slate-200/80 ${
                activeTab === 'cart' ? 'bg-indigo-50 border-indigo-200 text-indigo-600' : ''
              }`}
            >
              <ShoppingBag className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-indigo-600 text-[11px] font-bold text-white ring-2 ring-white animate-bounce">
                  {cartCount}
                </span>
              )}
            </button>
          </div>

        </div>
      </div>
    </header>
  );
}

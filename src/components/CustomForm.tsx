import React, { useState, useRef, DragEvent, ChangeEvent } from 'react';
import { motion } from 'motion/react';
import { 
  Upload, FileCode, Image, Calculator, Sparkles, AlertCircle, Info, 
  Ruler, Palette, Box, Check, ShoppingCart 
} from 'lucide-react';
import { CustomOrderType, CustomSpec, CartItem, FinishingType } from '../types';
import { calculateCustomPrice, materials } from '../data';

interface CustomFormProps {
  onAddToCart: (item: Omit<CartItem, 'id'>) => void;
}

export default function CustomForm({ onAddToCart }: CustomFormProps) {
  const [customType, setCustomType] = useState<CustomOrderType>('3d_file');
  const [fileName, setFileName] = useState<string>('');
  const [filePreview, setFilePreview] = useState<string>(''); // Base64 preview for 2D images
  const [description, setDescription] = useState<string>('');
  const [heightCm, setHeightCm] = useState<number>(10);
  const [material, setMaterial] = useState<'resin' | 'pla'>('pla');
  const [finishing, setFinishing] = useState<FinishingType>('polos');
  const [colorNote, setColorNote] = useState<string>('');
  
  const [dragActive, setDragActive] = useState<boolean>(false);
  const [isAdded, setIsAdded] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Drag and drop event handlers
  const handleDrag = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const processFile = (file: File) => {
    setError('');
    
    // Validate file extensions
    const ext = file.name.split('.').pop()?.toLowerCase();
    if (customType === '3d_file') {
      const valid3d = ['stl', 'obj', '3mf', 'ply', 'fbx'];
      if (!ext || !valid3d.includes(ext)) {
        setError('Format file salah! Harap unggah file 3D (.stl, .obj, .3mf, .ply, .fbx)');
        return;
      }
    } else {
      const valid2d = ['jpg', 'jpeg', 'png', 'webp', 'bmp'];
      if (!ext || !valid2d.includes(ext)) {
        setError('Format file salah! Harap unggah gambar 2D (.jpg, .jpeg, .png, .webp)');
        return;
      }
    }

    setFileName(file.name);
    
    // For 2D images, read as DataURL to show thumbnail preview
    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        if (e.target?.result) {
          setFilePreview(e.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    } else {
      // For 3D files, just set a simple indicator or mock data url
      setFilePreview('3d_mock');
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const onButtonClick = () => {
    fileInputRef.current?.click();
  };

  const handleTypeChange = (type: CustomOrderType) => {
    setCustomType(type);
    setFileName('');
    setFilePreview('');
    setError('');
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fileName) {
      setError('Harap unggah berkas rancangan (2D/3D) Anda terlebih dahulu.');
      return;
    }

    const price = calculateCustomPrice(heightCm, material, finishing);
    
    const customSpec: CustomSpec = {
      customType,
      fileName,
      fileDataUrl: filePreview,
      description,
      heightCm,
      material,
      finishing,
      colorNote: finishing === 'full_color' ? colorNote : 'Polos (Warna Putih)'
    };

    const cartItem: Omit<CartItem, 'id'> = {
      type: 'custom',
      customSpec,
      finishing,
      heightCm,
      price,
      quantity: 1
    };

    onAddToCart(cartItem);
    setIsAdded(true);
    
    // Reset Form
    setTimeout(() => {
      setIsAdded(false);
      setFileName('');
      setFilePreview('');
      setDescription('');
      setHeightCm(10);
      setMaterial('pla');
      setFinishing('polos');
      setColorNote('');
    }, 1500);
  };

  const currentEstimatedPrice = calculateCustomPrice(heightCm, material, finishing);

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Kustom Cetak Figure Sendiri</h1>
        <p className="text-slate-500 text-sm mt-1">
          Kirim file model 3D milik Anda (.stl, .obj) atau cukup unggah referensi gambar 2D biasa, kami akan bantu membuat cetakannya!
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Side: Upload & Input Form */}
        <form onSubmit={handleFormSubmit} className="lg:col-span-7 bg-white p-6 sm:p-8 rounded-3xl border border-slate-100 shadow-sm space-y-6">
          
          {/* Custom Type Selector (2D vs 3D) */}
          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-800 block">Jenis Metode Kustom</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleTypeChange('3d_file')}
                className={`p-3 rounded-xl border flex items-center justify-center space-x-2 text-sm font-semibold transition-all ${
                  customType === '3d_file'
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                }`}
              >
                <FileCode className="w-4 h-4" />
                <span>Unggah File 3D (.STL)</span>
              </button>
              <button
                type="button"
                onClick={() => handleTypeChange('2d_image')}
                className={`p-3 rounded-xl border flex items-center justify-center space-x-2 text-sm font-semibold transition-all ${
                  customType === '2d_image'
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                }`}
              >
                <Image className="w-4 h-4" />
                <span>Kirim Gambar 2D</span>
              </button>
            </div>
          </div>

          {/* Drag & Drop File Zone */}
          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-800 block">Unggah Berkas Desain</label>
            <div
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              onClick={onButtonClick}
              className={`border-2 border-dashed rounded-2xl p-6 sm:p-8 text-center cursor-pointer transition-all flex flex-col items-center justify-center ${
                dragActive 
                  ? 'border-indigo-600 bg-indigo-50/50' 
                  : fileName 
                    ? 'border-emerald-500 bg-emerald-50/10' 
                    : 'border-slate-200 hover:border-slate-300 bg-slate-50/50'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                className="hidden"
                accept={customType === '3d_file' ? '.stl,.obj,.3mf,.ply,.fbx' : 'image/*'}
                onChange={handleChange}
              />
              
              {fileName ? (
                <div className="space-y-3">
                  <div className="p-3 bg-emerald-100 rounded-full text-emerald-600 inline-block">
                    <Check className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="font-bold text-slate-800 text-sm max-w-xs truncate mx-auto">{fileName}</p>
                    <p className="text-[10px] text-slate-500 mt-0.5">Selesai diunggah. Klik untuk ganti berkas.</p>
                  </div>
                  {customType === '2d_image' && filePreview && (
                    <div className="w-20 h-20 mx-auto rounded-lg overflow-hidden border border-slate-200 shadow-sm">
                      <img src={filePreview} alt="Preview" className="w-full h-full object-cover" />
                    </div>
                  )}
                  {customType === '3d_file' && (
                    <div className="inline-flex items-center space-x-1.5 px-2.5 py-1 bg-slate-100 text-slate-700 text-xs rounded-full font-mono">
                      <Box className="w-3.5 h-3.5" />
                      <span>3D Mesh Ready</span>
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="p-3.5 bg-slate-100 rounded-full text-slate-500 inline-block group-hover:text-indigo-600 transition-colors">
                    <Upload className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="font-bold text-slate-800 text-sm">
                      Tarik & lepas file di sini, atau <span className="text-indigo-600">pilih dari berkas</span>
                    </p>
                    <p className="text-xs text-slate-400 mt-1">
                      {customType === '3d_file' 
                        ? 'Mendukung format STL, OBJ, 3MF, FBX (Maks 50MB)' 
                        : 'Mendukung gambar JPG, PNG, WEBP untuk acuan pemodelan'}
                    </p>
                  </div>
                </div>
              )}
            </div>
            {error && (
              <div className="p-3 bg-rose-50 border border-rose-100 text-rose-600 rounded-xl text-xs flex items-center space-x-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}
          </div>

          {/* Description / Instructions */}
          <div className="space-y-1.5">
            <label className="text-sm font-bold text-slate-800 flex items-center gap-1">
              <span>Catatan / Deskripsi Model</span>
              <span className="text-xs text-slate-400 font-normal">(Opsional)</span>
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={
                customType === '3d_file'
                  ? 'Contoh: Bagian sayap mohon dipertebal agar tidak patah, dicetak tanpa sambungan...'
                  : 'Contoh: Saya ingin karakter di gambar ini dibuatkan figure 3D tinggi 10cm, pose tangan kanan sedang memegang tameng...'
              }
              rows={3}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-600 text-sm placeholder:text-slate-400 transition-all"
            />
          </div>

          {/* Slider Height Customization */}
          <div className="space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="font-bold text-slate-800 flex items-center gap-1.5">
                <Ruler className="w-4 h-4 text-indigo-600" />
                Tinggi Cetak Figure
              </span>
              <span className="font-semibold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md">
                {heightCm} cm
              </span>
            </div>
            <input
              type="range"
              min="5"
              max="30"
              step="1"
              value={heightCm}
              onChange={(e) => setHeightCm(parseInt(e.target.value))}
              className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
              required
            />
            <div className="flex justify-between text-[10px] text-slate-400 font-mono">
              <span>Miniatur (5 cm)</span>
              <span>Sedang (15 cm)</span>
              <span>Action Figure Besar (30 cm)</span>
            </div>
          </div>

          {/* Material selection (Filamen PLA saja yang didukung) */}
          <div className="space-y-3">
            <label className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
              <Box className="w-4 h-4 text-indigo-600" />
              Bahan Cetak 3D
            </label>
            <div className="p-4 rounded-xl border border-indigo-600 bg-indigo-50/40 ring-1 ring-indigo-600 text-left transition-all">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-800 text-xs">PLA Tough (FDM Filament)</span>
                <span className="px-2.5 py-0.5 bg-indigo-600 text-white text-[9px] font-bold rounded-full">TERSEDIA</span>
              </div>
              <p className="text-[10px] text-slate-500 mt-1.5 leading-relaxed">
                Kuat, tangguh, dan presisi. Sangat cocok untuk figure mecha besar, objek pajangan, ataupun fungsional. Cetakan kustom khusus menggunakan metode filamen ini untuk hasil maksimal.
              </p>
              <span className="text-[10px] font-bold text-indigo-600 mt-2 block font-mono">
                Rp 1.500 /gram
              </span>
            </div>
          </div>

          {/* Option Finishing */}
          <div className="space-y-3">
            <label className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
              <Palette className="w-4 h-4 text-indigo-600" />
              Pilihan Finishing Pewarnaan
            </label>
            <div className="grid grid-cols-2 gap-4">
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
                  Warna putih polos, siap di-cat atau di-finishing mandiri.
                </p>
              </button>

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
                  Dilukis manual oleh tim pro-artist kami dengan detail yang memukau.
                </p>
              </button>
            </div>
          </div>

          {/* Specific Color Notes (Conditional) */}
          {finishing === 'full_color' && (
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 block">Panduan Skema Warna Cetakan</label>
              <textarea
                value={colorNote}
                onChange={(e) => setColorNote(e.target.value)}
                placeholder="Sebutkan panduan warna, misal: Rambut kuning pirang, celana hitam matte, sepatu merah mengkilap..."
                rows={2}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-600 text-xs placeholder:text-slate-400 transition-all bg-slate-50/30"
                required
              />
            </div>
          )}

          {/* Form Action Submit */}
          <button
            type="submit"
            disabled={isAdded}
            className={`w-full py-4 rounded-xl font-bold text-sm transition-all shadow-md flex items-center justify-center space-x-2 ${
              isAdded
                ? 'bg-emerald-600 text-white'
                : 'bg-indigo-600 text-white hover:bg-indigo-700 hover:shadow-lg'
            }`}
          >
            {isAdded ? (
              <>
                <Check className="w-4 h-4" />
                <span>Berhasil Ditambahkan ke Keranjang!</span>
              </>
            ) : (
              <>
                <ShoppingCart className="w-4.5 h-4.5" />
                <span>Masukkan ke Keranjang</span>
              </>
            )}
          </button>

        </form>

        {/* Right Side: Price Live Calculator Card */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-slate-800 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full filter blur-2xl"></div>
            
            <div className="flex items-center space-x-2 text-indigo-400 mb-6">
              <Calculator className="w-5 h-5" />
              <h2 className="font-extrabold text-sm uppercase tracking-wider">Kalkulator Estimasi Instan</h2>
            </div>

            <div className="space-y-4">
              <div className="flex justify-between border-b border-slate-800 pb-3 text-sm">
                <span className="text-slate-400">Tinggi Cetakan:</span>
                <span className="font-semibold text-slate-200">{heightCm} cm</span>
              </div>
              <div className="flex justify-between border-b border-slate-800 pb-3 text-sm">
                <span className="text-slate-400">Bahan Terpilih:</span>
                <span className="font-semibold text-slate-200">
                  PLA Filament
                </span>
              </div>
              <div className="flex justify-between border-b border-slate-800 pb-3 text-sm">
                <span className="text-slate-400">Estimasi Bobot:</span>
                <span className="font-semibold text-slate-200 font-mono">
                  &plusmn; {Math.round(Math.pow(heightCm / 10, 3) * 30)} gram
                </span>
              </div>
              <div className="flex justify-between border-b border-slate-800 pb-3 text-sm">
                <span className="text-slate-400">Finishing Finishing:</span>
                <span className="font-semibold text-slate-200">
                  {finishing === 'full_color' ? 'Full Color Premium' : 'Polos (Warna Putih)'}
                </span>
              </div>
              <div className="flex justify-between pt-2">
                <div>
                  <span className="text-xs text-slate-400 block font-semibold uppercase">Estimasi Biaya</span>
                  <span className="text-3xl font-extrabold text-indigo-400 font-mono leading-none">
                    Rp {currentEstimatedPrice.toLocaleString('id-ID')}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-6 p-4 bg-slate-800/60 rounded-2xl flex items-start space-x-3 text-xs text-slate-300">
              <Info className="w-4 h-4 text-indigo-400 flex-shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-bold text-slate-100">Cara Kerja Kustom 3D:</p>
                <p className="leading-relaxed">
                  Setelah order diajukan, tim teknisi kami akan melakukan 3D Slicing dan pengecekan file secara gratis untuk memastikan model kokoh sebelum dicetak.
                </p>
              </div>
            </div>
          </div>

          {/* Interactive tips */}
          <div className="bg-slate-50 border border-slate-200/60 rounded-2xl p-5 flex items-start space-x-3 text-xs text-slate-600">
            <Sparkles className="w-5 h-5 text-indigo-500 flex-shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h4 className="font-bold text-slate-800">Butuh Bantuan Desain?</h4>
              <p className="leading-relaxed">
                Jika Anda tidak memiliki file 3D, cukup unggah gambar karakter 2D biasa yang jelas (tampak depan/samping). Tim 3D Modeler kami siap merancang desain 3D dari nol khusus untuk Anda!
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

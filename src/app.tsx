import { useState, useRef, useEffect, type DragEvent, type ChangeEvent } from 'react';
import { Camera, UploadCloud, X, AlertCircle } from 'lucide-react';
import { BrowserPDF417Reader } from '@zxing/browser';
import CredencialSocio from './CredencialSocio';

const App = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [datosSocio, setDatosSocio] = useState<any>(null);
  const [error, setError] = useState('');
  
  // Estados para manejar la cámara y subida
  const [isScanning, setIsScanning] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const controlsRef = useRef<any>(null); // Para poder detener la cámara

  // Limpiar la cámara al desmontar el componente
  useEffect(() => {
    return () => stopCamera();
  }, []);

  // Función para extraer el DNI del formato argentino
  const extractDNI = (rawText: string) => {
    const parts = rawText.split('@');
    // En el formato estándar del DNI argentino, el número está en la posición 4
    if (parts.length >= 5) {
      const possibleDNI = parts[4];
      if (/^\d{7,8}$/.test(possibleDNI)) return possibleDNI;
    }
    // Fallback: buscar el primer bloque que tenga exactamente 7 u 8 números
    const fallbackDNI = parts.find(part => /^\d{7,8}$/.test(part));
    return fallbackDNI || null;
  };

  const procesarIngreso = async (dniExtraido: string) => {
    setIsLoading(true);
    setError('');
    
    try {
      const response = await fetch('http://localhost:3001/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dni: dniExtraido })
      });

      const data = await response.json();

      if (response.ok) {
        setDatosSocio(data);
        setIsLoggedIn(true);
      } else {
        setError(data.error || 'DNI no encontrado en el sistema.');
      }
    } catch (err) {
      setError('Error al conectar con el servidor.');
    } finally {
      setIsLoading(false);
    }
  };

  const startCamera = async () => {
    setError('');
    setIsScanning(true);
    const codeReader = new BrowserPDF417Reader();

    try {
      // Inicia la cámara trasera por defecto si está en un celular
      const videoInputDevices = await BrowserPDF417Reader.listVideoInputDevices();
      const selectedDeviceId = videoInputDevices.length > 0 ? videoInputDevices[videoInputDevices.length - 1].deviceId : undefined;

      if (videoRef.current) {
        controlsRef.current = await codeReader.decodeFromVideoDevice(
          selectedDeviceId,
          videoRef.current,
          (result, err) => {
            if (result) {
              const dni = extractDNI(result.getText());
              if (dni) {
                stopCamera();
                procesarIngreso(dni);
              } else {
                setError('Código leído, pero no parece ser un DNI argentino válido.');
              }
            }
          }
        );
      }
    } catch (err) {
      setError('Error al acceder a la cámara. Revisa los permisos.');
      setIsScanning(false);
    }
  };

  const stopCamera = () => {
    if (controlsRef.current) {
      controlsRef.current.stop();
      controlsRef.current = null;
    }
    setIsScanning(false);
  };

  // Manejadores para arrastrar y soltar (Drag & Drop)
  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processImageFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileInput = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processImageFile(e.target.files[0]);
    }
  };

  const processImageFile = async (file: File) => {
    setError('');
    setIsLoading(true);
    const codeReader = new BrowserPDF417Reader();
    const imageUrl = URL.createObjectURL(file);

    try {
      const result = await codeReader.decodeFromImageUrl(imageUrl);
      const dni = extractDNI(result.getText());
      if (dni) {
        procesarIngreso(dni);
      } else {
        setError('No se detectó un DNI válido en la imagen.');
      }
    } catch (err) {
      setError('No se pudo leer el código PDF417 de la imagen. Asegurate de que tenga buena calidad.');
    } finally {
      setIsLoading(false);
      URL.revokeObjectURL(imageUrl); // Limpiamos la memoria
    }
  };

  if (isLoggedIn && datosSocio) {
    return <CredencialSocio socio={datosSocio} />;
  }

return (
    <div className="min-h-[100dvh] bg-gray-50 flex flex-col font-sans">
      
      {/* HEADER: Fijo arriba, más grande y centrado */}
      <header className="bg-[#DA251D] text-white text-center py-10 px-6 shadow-lg">
        <div className="max-w-md mx-auto flex flex-col items-center justify-center">
          <div className="w-20 h-20 flex items-center justify-center mb-4">
                        <img 
              src="/rfc-logo2.png" 
              alt="Logo RFC" 
              className="w-full h-full object-contain"
            />
          </div>
          <h1 className="text-2xl font-bold tracking-wider">ROMANG FC</h1>
          <p className="text-sm text-red-100 mt-1">Control de Acceso</p>
        </div>
      </header>

      {/* MAIN: Contenido en el medio (ocupa el resto de la pantalla) */}
      <main className="flex-1 w-full max-w-md mx-auto px-6 py-8 flex flex-col justify-center space-y-8">
        
        {/* Lector de Cámara */}
        {isScanning ? (
          <div className="relative rounded-2xl overflow-hidden bg-black aspect-[3/4] shadow-lg flex flex-col items-center justify-center">
            <video ref={videoRef} className="w-full h-full object-cover" />
            <button 
              onClick={stopCamera}
              className="absolute top-4 right-4 bg-white/20 p-2 rounded-full text-white hover:bg-white/40 backdrop-blur-sm transition-all"
            >
              <X size={24} />
            </button>
            <div className="absolute bottom-4 left-0 right-0 text-center">
              <p className="text-white text-sm font-medium bg-black/50 py-1 px-3 rounded-full inline-block backdrop-blur-md">
                Enfocá el código PDF417 del DNI
              </p>
            </div>
          </div>
        ) : (
          <button
            onClick={startCamera}
            className="w-full flex items-center justify-center gap-3 bg-gray-900 text-white px-6 py-4 rounded-xl font-bold text-lg shadow-md hover:bg-gray-800 transition-all active:scale-95"
          >
            <Camera size={24} />
            Escanear con Cámara
          </button>
        )}

        {!isScanning && (
          <>
            <div className="flex items-center gap-4">
              <div className="h-px bg-gray-300 flex-1"></div>
              <span className="text-gray-400 text-sm font-medium">O subir imagen</span>
              <div className="h-px bg-gray-300 flex-1"></div>
            </div>

            {/* Zona de Drag & Drop */}
            <div 
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`border-2 border-dashed rounded-2xl p-6 text-center transition-all bg-white shadow-sm ${
                isDragging ? 'border-[#DA251D] bg-red-50' : 'border-gray-300 hover:border-gray-400'
              }`}
            >
              <input 
                type="file" 
                accept="image/*" 
                className="hidden" 
                id="file-upload" 
                onChange={handleFileInput}
              />
              <label htmlFor="file-upload" className="cursor-pointer flex flex-col items-center justify-center gap-2">
                <UploadCloud size={32} className={`${isDragging ? 'text-[#DA251D]' : 'text-gray-400'}`} />
                <p className="text-sm font-medium text-gray-600">
                  Arrastrá el dorso del DNI acá o <span className="text-[#DA251D] font-semibold underline">subí un archivo</span>
                </p>SRC
              </label>
            </div>
          </>
        )}

        {/* Imagen ilustrativa de guía */}
        {!isScanning && (
          <div className="flex flex-col items-center animate-fade-in pt-4">
            <img 
              src="/img.png" 
              alt="Guía para escanear DNI" 
              className="w-68 opacity-95 rounded-lg shadow-md"
            />
          </div>
        )}

        {/* Mensajes de Error y Carga */}
        {isLoading && (
          <p className="text-center text-[#DA251D] font-semibold animate-pulse bg-red-50 py-3 rounded-xl">
            Verificando acceso...
          </p>
        )}

        {error && (
          <div className="flex items-start gap-2 bg-red-50 p-4 rounded-xl shadow-sm border border-red-100">
            <AlertCircle size={20} className="text-red-500 shrink-0 mt-0.5" />
            <p className="text-red-600 text-sm font-medium leading-relaxed">
              {error}
            </p>
          </div>
        )}

      </main>

      {/* FOOTER: Fijo abajo */}
      <footer className="w-full text-center py-6 text-gray-400 text-xs">
        <p>Romang FC . Sistema de acceso</p>
      </footer>

    </div>
  );
};

export default App;
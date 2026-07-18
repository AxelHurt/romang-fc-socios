import { useState } from 'react';
import QRCode from 'react-qr-code';
import { User, Calendar, CheckCircle, XCircle, QrCode, ArrowLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// Exportamos la interfaz para que App.tsx también la conozca si lo necesita
export interface Socio {
  nombre: string;
  numeroSocio: string;
  dni?: string; // Lo marcamos opcional porque no lo estamos trayendo de la BD
  estado: 'AL_DIA' | 'MOROSO';
  vencimiento: string;
  foto: string | null;
}

// Le indicamos al componente que ahora recibe un "socio" como propiedad
const CredencialSocio = ({ socio }: { socio: Socio }) => {
  const [mostrarQR, setMostrarQR] = useState(false);

  // BORRAMOS SOCIO MOCK - ¡Ahora usamos los datos reales!
  const qrValue = `https://sistema.romangfc.com/validar/${socio.numeroSocio}`;

  return (
    <div className="h-[100dvh] bg-white flex flex-col font-sans overflow-hidden">
      
      {/* HEADER NATIVO - Queda fijo arriba */}
      <div className="bg-[#DA251D] text-white text-center py-5 px-4 shadow-md z-10 w-full shrink-0">
        <h1 className="text-2xl font-bold tracking-wider">ROMANG FC</h1>
        <p className="text-sm text-red-100 mt-1">Credencial de Socio</p>
      </div>

      {/* CONTENEDOR DEL CUERPO - Este es el que va a scrollear si la pantalla es muy chica */}
      <div className="flex-1 w-full max-w-md mx-auto relative overflow-y-auto overflow-x-hidden">
        
        <AnimatePresence initial={false} mode="wait">
          
          {!mostrarQR ? (
            /* =========================================
               VISTA 1: FRENTE
               ========================================= */
            <motion.div
              key="frente"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.1, ease: "easeInOut" }}
              className="flex flex-col min-h-full items-center px-6 pt-10 pb-8 bg-white w-full"
            >
              
              <div className="w-40 h-40 bg-gray-50 rounded-full flex items-center justify-center overflow-hidden border-4 border-gray-100 mb-6 shadow-md shrink-0">
                {socio.foto ? (
                  <img src={socio.foto} alt={`Foto de ${socio.nombre}`} className="w-full h-full object-cover" />
                ) : (
                  <User size={80} className="text-gray-300" />
                )}
              </div>

              <h2 className="text-3xl font-bold text-gray-800 mb-8 text-center shrink-0">
                {socio.nombre}
              </h2>

              {socio.estado === 'AL_DIA' ? (
                <div className="flex items-center gap-3 text-green-700 bg-green-50 border border-green-200 px-6 py-3 rounded-2xl font-bold w-full justify-center shadow-sm shrink-0">
                  <CheckCircle size={26} />
                  <span className="uppercase tracking-wider text-base">Cuota al día</span>
                </div>
              ) : (
                 <div className="flex items-center gap-3 text-red-700 bg-red-50 border border-red-200 px-6 py-3 rounded-2xl font-bold w-full justify-center shadow-sm shrink-0">
                  <XCircle size={26} />
                  <span className="uppercase tracking-wider text-base">Pendiente de pago</span>
                </div>
              )}

              <div className="mt-auto w-full pt-8 shrink-0">
                <button 
                  onClick={() => setMostrarQR(true)}
                  className="flex items-center gap-2 bg-[#DA251D] text-white px-6 py-4 rounded-2xl font-semibold shadow-lg hover:bg-[#b91e17] transition-all w-full justify-center text-lg active:scale-95"
                >
                  <QrCode size={24} />
                  Mostrar QR para Ingreso
                </button>
              </div>
            </motion.div>

          ) : (
            /* =========================================
               VISTA 2: DORSO
               ========================================= */
            <motion.div
              key="dorso"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.1, ease: "easeInOut" }}
              className="flex flex-col min-h-full items-center px-6 pt-10 pb-8 bg-white w-full"
            >
              
              <button 
                onClick={() => setMostrarQR(false)}
                className="self-start mb-8 flex items-center gap-2 text-gray-500 hover:text-[#DA251D] transition-colors font-medium text-lg active:scale-95 shrink-0"
              >
                <ArrowLeft size={24} />
                Volver
              </button>

              <div className="bg-white p-4 rounded-2xl shadow-lg border border-gray-100 mb-8 w-full max-w-[280px] aspect-square flex items-center justify-center shrink-0">
                <QRCode 
                  value={qrValue} 
                  style={{ height: "100%", width: "100%" }}
                  fgColor="#111827" 
                />
              </div>

              <div className="w-full space-y-5 text-gray-700 bg-gray-50 p-6 rounded-2xl border border-gray-100 shadow-inner mt-auto shrink-0">
                <div className="flex items-center gap-4 border-b border-gray-200 pb-4">
                  <div className="w-[24px] text-center text-[#DA251D] font-black text-xl">#</div>
                  <div>
                    <p className="text-sm text-gray-500 uppercase font-bold tracking-wide">Número de Socio</p>
                    <p className="font-bold text-xl mt-1">{socio.numeroSocio}</p>
                  </div>
                </div>

                <div className="flex items-center gap-4 pt-2">
                  <Calendar size={24} className="text-[#DA251D]" />
                  <div>
                    <p className="text-sm text-gray-500 uppercase font-bold tracking-wide">Mes de Vencimiento</p>
                    <p className="font-bold text-xl text-gray-800 mt-1">{socio.vencimiento}</p>
                  </div>
                </div>
              </div>

            </motion.div>
          )}

        </AnimatePresence>
      </div>
    </div>
  );
};

export default CredencialSocio;
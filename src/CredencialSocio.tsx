import QRCode from 'react-qr-code';
import { CheckCircle, XCircle, UserCircle } from 'lucide-react';

// Definimos la interfaz para que TypeScript sepa qué datos trae el socio
interface SocioProps {
  socio: {
    nombre: string;
    numero_socio: string;
    estado: string;
    vencimiento: string;
    categoria?: string; // Agregamos la categoría (opcional por si aún no está en la BD)
  };
}

const CredencialSocio = ({ socio }: SocioProps) => {
  // Evaluamos si está al día para cambiar los colores dinámicamente
  const isAlDia = socio.estado === 'AL_DIA';

  return (
    <div className="min-h-[100dvh] bg-gray-50 flex flex-col font-sans">
      
      {/* HEADER: Agrandado (py-10, h1 text-3xl, p text-base) */}
      <header className="bg-[#DA251D] text-white text-center py-10 px-6 shadow-md">
        <h1 className="text-3xl font-bold tracking-wider">ROMANG FC</h1>
        <p className="text-base text-red-100 mt-1">Credencial de Socio</p>
      </header>

      {/* MAIN: Contenido central unificado (space-y-8 para más aire entre elementos) */}
      <main className="flex-1 w-full max-w-sm mx-auto px-6 py-8 flex flex-col items-center justify-center space-y-8">
        
        {/* Código QR con Logo en el centro */}
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 relative flex items-center justify-center">
          
          {/* QR más grande: size pasó de 180 a 240 */}
          <QRCode 
            value={socio.numero_socio || 'MOCK_USER_1234'} 
            size={240} 
            level="H" // Esto es clave para que el logo no interfiera
          />
          
          {/* Logo superpuesto escalado para el nuevo tamaño del QR */}
          <div className="absolute flex items-center justify-center w-21 h-32 rounded-xl shadow-sm p-1">
            <img 
              src="/rfc-logo2.png" 
              alt="Logo RFC" 
              className="w-full h-full object-contain"
            />
          </div>

        </div>

        {/* Nombre del Asociado: Agrandado a text-3xl */}
        <h2 className="text-3xl font-bold text-gray-800 text-center tracking-tight leading-tight">
          {socio.nombre}
        </h2>

        {/* Categoría de Socio: Agrandado (text-base, ícono más grande, más padding) */}
        <div className="flex items-center gap-2 text-gray-600 font-semibold bg-gray-200 px-6 py-3 rounded-full text-base">
          <UserCircle size={22} />
          <span className="uppercase tracking-wider">
            {socio.categoria || 'SOCIO'}
          </span>
        </div>

        {/* Bloque de Estado y Vencimiento: Textos e íconos más grandes */}
        <div className={`w-full flex flex-col items-center justify-center p-6 rounded-2xl shadow-sm border-2 transition-colors ${
          isAlDia 
            ? 'bg-green-50 border-green-400 text-green-700' 
            : 'bg-red-50 border-red-400 text-red-700'
        }`}>
          <div className="flex items-center gap-2 font-black text-xl mb-1">
            {isAlDia ? <CheckCircle size={26} /> : <XCircle size={26} />}
            <span>{isAlDia ? 'CUOTA AL DÍA' : 'CUOTA VENCIDA'}</span>
          </div>
          <p className="text-base font-bold opacity-80 uppercase tracking-wide">
            Vto: {socio.vencimiento}
          </p>
        </div>

      </main>

      {/* FOOTER: Fijo abajo */}
      <footer className="w-full text-center py-6 text-gray-400 text-xs font-medium">
        <p>Romang FC . Sistema de asociados</p>
      </footer>

    </div>
  );
};

export default CredencialSocio;
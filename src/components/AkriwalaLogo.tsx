import { ImageWithFallback } from "./figma/ImageWithFallback";

interface AkriwalaLogoProps {
  className?: string;
}

export function AkriwalaLogo({ className = "w-10 h-10" }: AkriwalaLogoProps) {
  return (
    <div className="relative">
      <ImageWithFallback 
        src="figma:asset/e0357e1a8aafbc0438d7da075e7bf23dc5bb3daf.png"
        alt="Akriwala Logo" 
        className={`${className} object-contain`}
      />
      {/* Invisible fallback that shows if the image fails to load */}
      <div 
        className={`${className} bg-gradient-to-br from-green-400 to-green-600 rounded-lg flex items-center justify-center shadow-sm absolute top-0 left-0 opacity-0 -z-10`}
        style={{ 
          opacity: 'var(--fallback-opacity, 0)' 
        }}
      >
        <span className="text-white font-bold text-lg">A</span>
      </div>
    </div>
  );
}
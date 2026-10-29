import React from 'react';

/**
 * Icono de Samurai / Casco Kabuto japonés para el gimnasio MUSASHI.
 * Diseño heráldico japonés de alto contraste y legibilidad.
 */
export default function SamuraiIcon({ className = "w-6 h-6", ...props }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      {/* Cuernos de Samurai (Kuwagata Crest) con relleno sutil */}
      <path
        d="M12 7.5L5.5 1.5C6.8 3.8 7.8 5.8 8.8 7.5"
        fill="currentColor"
        fillOpacity="0.25"
      />
      <path
        d="M12 7.5L18.5 1.5C17.2 3.8 16.2 5.8 15.2 7.5"
        fill="currentColor"
        fillOpacity="0.25"
      />

      {/* Emblema circular central (Maedate) */}
      <circle cx="12" cy="7" r="1.5" fill="currentColor" stroke="none" />

      {/* Cúpula del casco (Kabuto Dome) */}
      <path
        d="M5.5 11C5.5 6.8 8.2 4.8 12 4.8C15.8 4.8 18.5 6.8 18.5 11"
        fill="currentColor"
        fillOpacity="0.15"
      />

      {/* Visera frontal (Mabisashi) */}
      <path d="M4 11C8 12.5 16 12.5 20 11" strokeWidth="2.2" />

      {/* Alas laterales protectoras (Fukikaeshi) */}
      <path d="M4 11C2 11.5 2 14.5 4.5 15.5C5.5 15.8 6 15 6 15" />
      <path d="M20 11C22 11.5 22 14.5 19.5 15.5C18.5 15.8 18 15 18 15" />

      {/* Mirada / Ojos del guerrero */}
      <path d="M8 13.5L10.5 14" strokeWidth="2" />
      <path d="M16 13.5L13.5 14" strokeWidth="2" />

      {/* Máscara Menpo (Armadura facial) */}
      <path
        d="M7.5 15C7.5 18.8 10 21.2 12 21.8C14 21.2 16.5 18.8 16.5 15"
        fill="currentColor"
        fillOpacity="0.25"
      />

      {/* Detalles de la máscara / bigote de guerra */}
      <path d="M9.5 17C10.5 17.8 13.5 17.8 14.5 17" />
      <path d="M10.5 19.5H13.5" />
    </svg>
  );
}

import { useId } from 'react'

type PagoLogoProps = {
  metodo?: string | null
  size?: number
}

const TEXTOS: Record<string, string> = {
  yape: 'yape',
  plin: 'plin',
}

/**
 * Marcas vectoriales de los metodos de pago de Frescolito.
 * Yape y Plin usan su color de marca con el logotipo en negativo.
 * Si consigues los archivos oficiales, reemplaza estos SVG por los originales
 * manteniendo el mismo nombre en /imagenes/pagos/.
 */
export default function PagoLogo({ metodo, size = 22 }: PagoLogoProps) {
  const uid = useId().replace(/:/g, '')
  const clave = (metodo || '').toLowerCase()
  const texto = TEXTOS[clave]

  if (texto) {
    const esYape = clave === 'yape'
    const grad = `grad-${clave}-${uid}`
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 40 40"
        role="img"
        aria-label={esYape ? 'Yape' : 'Plin'}
        style={{ flexShrink: 0, borderRadius: 8, display: 'block' }}
      >
        <defs>
          <linearGradient id={grad} x1="0" y1="0" x2="1" y2="1">
            {esYape ? (
              <>
                <stop offset="0%" stopColor="#7C3AED" />
                <stop offset="100%" stopColor="#5B21B6" />
              </>
            ) : (
              <>
                <stop offset="0%" stopColor="#F0559B" />
                <stop offset="100%" stopColor="#BE185D" />
              </>
            )}
          </linearGradient>
        </defs>
        <rect width="40" height="40" rx="10" fill={`url(#${grad})`} />
        <text
          x="20"
          y="26"
          textAnchor="middle"
          fill="#ffffff"
          fontFamily="Poppins, Verdana, sans-serif"
          fontSize="15"
          fontWeight="700"
          letterSpacing="-0.6"
        >
          {texto}
        </text>
      </svg>
    )
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      role="img"
      aria-label="Efectivo"
      style={{ flexShrink: 0, display: 'block' }}
    >
      <rect width="40" height="40" rx="10" fill="#FDF3DC" />
      <rect x="8" y="12" width="24" height="16" rx="3" fill="none" stroke="#E09E00" strokeWidth="2" />
      <circle cx="20" cy="20" r="4" fill="none" stroke="#E09E00" strokeWidth="2" />
    </svg>
  )
}

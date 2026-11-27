type PagoLogoProps = {
  metodo?: string | null
  size?: number
}

const MARCAS: Record<string, { src: string; alt: string; radio?: string }> = {
  yape: { src: '/imagenes/pagos/yape.png', alt: 'Yape', radio: '18%' },
  plin: { src: '/imagenes/pagos/plin.png', alt: 'Plin' },
}

/**
 * Logos de los metodos de pago de Frescolito.
 * Yape y Plin usan los archivos oficiales de marca (public/imagenes/pagos/).
 * El efectivo se dibuja en vector para mantener el mismo estilo.
 */
export default function PagoLogo({ metodo, size = 22 }: PagoLogoProps) {
  const clave = (metodo || '').toLowerCase()
  const marca = MARCAS[clave]

  if (marca) {
    return (
      <img
        src={marca.src}
        width={size}
        height={size}
        alt={marca.alt}
        loading="lazy"
        decoding="async"
        style={{
          display: 'block',
          flexShrink: 0,
          borderRadius: marca.radio,
          objectFit: 'contain',
        }}
      />
    )
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      role="img"
      aria-label="Efectivo"
      style={{ display: 'block', flexShrink: 0 }}
    >
      <rect width="40" height="40" rx="10" fill="#FDF3DC" />
      <rect x="9" y="13" width="22" height="14" rx="2.5" fill="none" stroke="#D18E06" strokeWidth="2" />
      <circle cx="20" cy="20" r="3.6" fill="none" stroke="#D18E06" strokeWidth="2" />
    </svg>
  )
}

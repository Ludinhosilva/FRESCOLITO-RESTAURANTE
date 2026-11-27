import { lazy, Suspense, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import Proveedores from './Proveedores.tsx'
import GuardPersonal from './GuardPersonal.tsx'
import AppShell from './AppShell.tsx'
import { listarPlatos, obtenerConfiguracion, fechaHoyLima } from '../../lib/pedidos.ts'
import { useRealtime } from '../../hooks/useRealtime.ts'
import AdminResumen from './admin/AdminResumen.tsx'
import AdminPedidos from './admin/AdminPedidos.tsx'
import AdminMes from './admin/AdminMes.tsx'
import AdminCatalogo from './admin/AdminCatalogo.tsx'
import AdminConfig from './admin/AdminConfig.tsx'
import AdminGaleria from './admin/AdminGaleria.tsx'
import AdminMesas from './admin/AdminMesas.tsx'
import AdminPromociones from './admin/AdminPromociones.tsx'
import {
  LayoutDashboard,
  ClipboardList,
  CalendarDays,
  Settings,
  UtensilsCrossed,
  Boxes,
  Table2,
  Clock,
  Images,
  BadgePercent,
  ChefHat,
  Truck,
  ShoppingBag,
} from 'lucide-react'

const UsoPanel = lazy(() => import('./UsoPanel.tsx'))

const GRUPOS = [
  {
    label: 'General',
    items: [
      { id: 'dia', label: 'Resumen', icon: LayoutDashboard, titulo: 'Resumen del día', sub: 'Caja, pedidos y platos más vendidos.' },
      { id: 'pedidos', label: 'Pedidos', icon: ClipboardList, titulo: 'Pedidos', sub: 'Revisa, cobra y cancela los pedidos del día.' },
      { id: 'mes', label: 'Cierre del mes', icon: CalendarDays, titulo: 'Cierre del mes', sub: 'Ventas y consolidado del mes en curso.' },
      { id: 'uso', label: 'Uso del sistema', icon: Settings, titulo: 'Uso del sistema', sub: 'Estado del panel y consumos de la plataforma.' },
    ],
  },
  {
    label: 'Gestión',
    items: [
      { id: 'platos', label: 'Carta de platos', icon: UtensilsCrossed, titulo: 'Carta de platos', sub: 'Alta, edición y destacados de la carta.' },
      { id: 'inventario', label: 'Inventario', icon: Boxes, titulo: 'Inventario', sub: 'Stock disponible de cada plato.' },
      { id: 'mesas', label: 'Mesas', icon: Table2, titulo: 'Mesas', sub: 'Distribución del salón y plano de mesas.' },
      { id: 'horario', label: 'Horario', icon: Clock, titulo: 'Horario de atención', sub: 'Días, horas y tarifas de la casa.' },
    ],
  },
  {
    label: 'Contenido',
    items: [
      { id: 'galeria', label: 'Galería', icon: Images, titulo: 'Galería', sub: 'Fotos de platos y ambiente del local.' },
      { id: 'promociones', label: 'Flyers y promos', icon: BadgePercent, titulo: 'Flyers y promociones', sub: 'Promociones del inicio y su plato en el carrito.' },
    ],
  },
]

const OPERACION = [
  { href: '/cocina', label: 'Cocina', icon: ChefHat },
  { href: '/repartidor', label: 'Reparto', icon: Truck },
  { href: '/mesera', label: 'Pedido en salón', icon: ShoppingBag },
]

const TITULOS = Object.fromEntries(
  GRUPOS.flatMap((g) => g.items.map((i) => [i.id, { titulo: i.titulo, sub: i.sub }])),
)

function MenuAdmin({ tab, setTab }) {
  return (
    <nav className="side-nav" aria-label="Secciones de administración">
      {GRUPOS.map((grupo) => (
        <div className="side-group" key={grupo.label}>
          <span className="side-group-label">{grupo.label}</span>
          {grupo.items.map((item) => {
            const Icon = item.icon
            return (
              <button
                key={item.id}
                type="button"
                className={'side-item' + (tab === item.id ? ' active' : '')}
                onClick={() => setTab(item.id)}
                aria-current={tab === item.id ? 'page' : undefined}
              >
                <Icon className="side-item-icon" />
                <span>{item.label}</span>
              </button>
            )
          })}
        </div>
      ))}

      <div className="side-group">
        <span className="side-group-label">Operación</span>
        {OPERACION.map((item) => {
          const Icon = item.icon
          return (
            <a key={item.href} className="side-item" href={item.href}>
              <Icon className="side-item-icon" />
              <span>{item.label}</span>
            </a>
          )
        })}
      </div>
    </nav>
  )
}

function AdminContenido({ tab, fecha, setFecha }) {
  const queryClient = useQueryClient()

  useRealtime('pedidos', () => {
    queryClient.invalidateQueries({ queryKey: ['pedidos-admin'] })
    queryClient.invalidateQueries({ queryKey: ['ventas'] })
    queryClient.invalidateQueries({ queryKey: ['ventas-rango'] })
  })

  const { data: platos = [] } = useQuery({ queryKey: ['platos-admin'], queryFn: listarPlatos })
  const { data: config } = useQuery({ queryKey: ['config-admin'], queryFn: obtenerConfiguracion })

  const meta = TITULOS[tab] || { titulo: 'Administración', sub: '' }

  return (
    <div>
      <div className="admin-head">
        <div className="admin-head-text">
          <span className="admin-head-eyebrow">Panel de administración</span>
          <h1 className="admin-head-title">{meta.titulo}</h1>
          {meta.sub && <p className="admin-head-sub">{meta.sub}</p>}
        </div>
      </div>

      {tab === 'dia' && <AdminResumen fecha={fecha} setFecha={setFecha} />}
      {tab === 'pedidos' && <AdminPedidos fecha={fecha} setFecha={setFecha} platos={platos} />}
      {tab === 'mes' && <AdminMes />}
      {tab === 'uso' && (
        <Suspense fallback={<div className="skeleton" style={{ height: 120 }} />}>
          <UsoPanel />
        </Suspense>
      )}
      {tab === 'platos' && <AdminCatalogo vista="platos" />}
      {tab === 'galeria' && <AdminGaleria />}
      {tab === 'promociones' && <AdminPromociones />}
      {tab === 'mesas' && <AdminMesas />}
      {tab === 'inventario' && <AdminCatalogo vista="inventario" />}
      {tab === 'horario' && <AdminConfig config={config} />}
    </div>
  )
}

export default function AdminIsland() {
  const [tab, setTab] = useState('dia')
  const [fecha, setFecha] = useState(fechaHoyLima)

  return (
    <Proveedores>
      <GuardPersonal roles={['admin']}>
        <AppShell side={<MenuAdmin tab={tab} setTab={setTab} />}>
          <AdminContenido tab={tab} fecha={fecha} setFecha={setFecha} />
        </AppShell>
      </GuardPersonal>
    </Proveedores>
  )
}

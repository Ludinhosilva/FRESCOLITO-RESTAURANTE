import { useQuery } from '@tanstack/react-query'
import { Banknote, Wallet, TrendingUp, Receipt, Clock, Download } from 'lucide-react'
import { ventasDelDia, listarPedidosDiaAdmin } from '../../../lib/pedidos.ts'
import { CANAL_LABEL, PAGO_LABEL, PAGO_CLASS } from '../../../lib/dominio.ts'
import PagoLogo from '../bits/PagoLogo.tsx'
import { descargarCSV } from './utils.ts'

export default function AdminResumen({ fecha, setFecha }) {
  const { data: ventas, isLoading, isError } = useQuery({ queryKey: ['ventas', fecha], queryFn: () => ventasDelDia(fecha) })
  const { data: pedidos = [] } = useQuery({
    queryKey: ['pedidos-admin', fecha],
    queryFn: () => listarPedidosDiaAdmin(fecha),
  })

  const pm = ventas?.por_metodo || {}
  const totalDigital = (pm.yape ?? 0) + (pm.plin ?? 0)
  const porPlato = ventas?.por_plato ?? []
  const maxPlato = porPlato.reduce((max, p) => Math.max(max, Number(p.total ?? 0)), 0)
  const ultimos = [...pedidos].reverse().slice(0, 6)
  const pendientes = pedidos.filter((p) => p.estado !== 'cancelado' && p.estado !== 'entregado').length

  return (
    <div>
      <div className="field">
        <label htmlFor="fecha-dia">Fecha</label>
        <input id="fecha-dia" type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} />
      </div>

      {isLoading && <div className="skeleton" style={{ height: 90, marginBottom: 12 }} />}
      {isError && <div className="empty" role="alert">No se pudieron cargar las ventas. Revisa tu conexión.</div>}

      {!isLoading && !isError && (
        <>
          <div className="kpi-grid">
            <div className="kpi primary">
              <div className="kpi-label"><Banknote /> Cobrado</div>
              <div className="kpi-value">S/ {Number(ventas?.cobrado ?? 0).toFixed(2)}</div>
            </div>
            <div className="kpi small">
              <div className="kpi-label"><TrendingUp /> Total del día</div>
              <div className="kpi-value">S/ {Number(ventas?.total_vendido ?? 0).toFixed(2)}</div>
            </div>
            <div className="kpi small">
              <div className="kpi-label"><Receipt /> Pedidos</div>
              <div className="kpi-value">{ventas?.num_pedidos ?? 0}</div>
            </div>
            <div className="kpi small">
              <div className="kpi-label"><Clock /> En curso</div>
              <div className="kpi-value">{pendientes}</div>
            </div>
          </div>

          <div className="admin-grid">
            <div>
              <div className="card">
                <div className="card-title">Vendido por plato</div>
                {porPlato.length === 0 && <div className="text-sm muted">Aún no hay ventas este día</div>}
                {porPlato.map((p) => {
                  const pct = maxPlato > 0 ? Math.round((Number(p.total ?? 0) / maxPlato) * 100) : 0
                  return (
                    <div className="bar-row" key={p.plato_nombre}>
                      <span className="bar-label">{p.plato_nombre} × {p.cantidad}</span>
                      <span className="bar-track"><span className="bar-fill" style={{ width: `${Math.max(pct, 6)}%` }} /></span>
                      <span className="bar-value">S/ {Number(p.total).toFixed(2)}</span>
                    </div>
                  )
                })}
              </div>

              <div className="card">
                <div className="card-title">Caja (cobrado) por método</div>
                <div className="total-row">
                  <span className="total-row-item"><PagoLogo metodo="efectivo" /> Efectivo</span>
                  <span>S/ {Number(pm.efectivo ?? 0).toFixed(2)}</span>
                </div>
                <div className="total-row">
                  <span className="total-row-item"><PagoLogo metodo="yape" /> Yape</span>
                  <span>S/ {Number(pm.yape ?? 0).toFixed(2)}</span>
                </div>
                <div className="total-row">
                  <span className="total-row-item"><PagoLogo metodo="plin" /> Plin</span>
                  <span>S/ {Number(pm.plin ?? 0).toFixed(2)}</span>
                </div>
                <div className="total-row final"><span>Cobrado</span><span>S/ {Number(ventas?.cobrado ?? 0).toFixed(2)}</span></div>
                <div className="total-row" style={{ color: 'var(--warning)' }}>
                  <span className="total-row-item">
                    <PagoLogo metodo="yape" size={18} />
                    <PagoLogo metodo="plin" size={18} />
                    Yape + Plin
                  </span>
                  <span>S/ {Number(totalDigital).toFixed(2)}</span>
                </div>
              </div>
            </div>

            <div>
              <div className="card">
                <div className="card-title">Pedidos del día ({pedidos.length})</div>
                {ultimos.length === 0 && <div className="text-sm muted">Todavía no hay pedidos</div>}
                <div className="resumen-lista">
                  {ultimos.map((p) => (
                    <div className="resumen-lista-item" key={p.id}>
                      <span className="resumen-lista-num">#{p.numero_orden}</span>
                      <span className="resumen-lista-name">
                        {p.cliente_nombre || 'Mostrador'} · {CANAL_LABEL[p.canal] || p.canal}
                      </span>
                      <PagoLogo metodo={p.metodo_pago} size={18} />
                      <span className={'pago-chip ' + (PAGO_CLASS[p.estado_pago] || '')}>
                        {PAGO_LABEL[p.estado_pago] || p.estado}
                      </span>
                      <span className="resumen-lista-total">S/ {Number(p.total).toFixed(2)}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="card">
                <div className="card-title">Cuentas abiertas</div>
                <div className="total-row"><span><Wallet /> Por cobrar</span><span>S/ {Number(ventas?.cuentas_abiertas ?? 0).toFixed(2)}</span></div>
              </div>

              <button
                className="btn btn-outline btn-block"
                onClick={() =>
                  descargarCSV(`ventas_${fecha}.csv`, (ventas?.por_plato ?? []).map((p) => ({
                    dia: fecha, plato: p.plato_nombre, cantidad: p.cantidad, total: p.total,
                  })))
                }
              >
                <Download /> Exportar día a Excel (CSV)
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

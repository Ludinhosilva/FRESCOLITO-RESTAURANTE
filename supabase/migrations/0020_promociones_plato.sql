-- ============================================================
-- 0020: Vincular promociones con un plato del menu
--   - Permite que el popup agregue el plato directo al carrito.
--   - Si el plato se elimina, la promocion queda sin vinculo.
-- ============================================================

alter table public.promociones
  add column if not exists plato_id bigint references public.platos(id) on delete set null;

create index if not exists promociones_plato_idx
  on public.promociones (plato_id)
  where plato_id is not null;

-- ============================================================
-- FIN 0020
-- ============================================================

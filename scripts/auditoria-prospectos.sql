-- ¿Hay datos para entrenar una probabilidad de cierre? Ejecútalo en el SQL editor de Supabase.
-- Una fila por cliente: señales de interés (variables) y si llegó a cerrar una negociación (resultado).
select
  u.id,
  (select count(*) from public.favorito f where f.id_cliente = u.id)                          as favoritos,
  (select count(*) from public.busqueda b where b.id_cliente = u.id)                          as busquedas,
  exists (select 1 from public.preferencias p where p.id_cliente = u.id)                      as tiene_preferencias,
  exists (select 1 from public.negociacion n where n.id_cliente = u.id and n.estado = 'cerrada') as cerro
from public.usuario u
where u.rol = 1;

-- Resumen: para una regresión logística conviene tener al menos ~30 clientes que cerraron y ~30 que no.
select
  count(*)                                         as clientes,
  count(*) filter (where cerro)                    as cerraron,
  count(*) filter (where not cerro)                as no_cerraron
from (
  select exists (select 1 from public.negociacion n where n.id_cliente = u.id and n.estado = 'cerrada') as cerro
  from public.usuario u where u.rol = 1
) t;

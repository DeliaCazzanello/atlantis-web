-- Una sola fila de preferencias por cliente.
-- La app edita esa fila o crea la primera; antes la tabla permitía varias y la app tomaba la más reciente.
-- Se puede ejecutar más de una vez.

-- Si ya hay filas repetidas, deja solo la más reciente de cada cliente (la que la app venía mostrando).
delete from public.preferencias p
using public.preferencias newer
where newer.id_cliente = p.id_cliente
  and newer.id > p.id;

create unique index if not exists preferencias_un_registro_por_cliente
  on public.preferencias (id_cliente);

-- Prospectos del asesor: lectura de los datos de los clientes que alimentan su lista de prospectos.
-- Se puede ejecutar más de una vez. Requiere private.es_asesor() (atlantis-dashboard) y 20261103120000.
--
-- Un prospecto es cualquier cliente activo cuyas preferencias o búsquedas coinciden con inmuebles del asesor,
-- o que guardó uno de ellos. Esa coincidencia se calcula en la app, así que el asesor lee TODOS los clientes
-- activos, sus preferencias y sus búsquedas; de los favoritos solo ve los de sus propios inmuebles.
-- Solo SELECT: el asesor no edita nada de esto.
 
drop policy if exists "usuario: el asesor ve a los clientes activos" on public.usuario;
create policy "usuario: el asesor ve a los clientes activos"
  on public.usuario for select
  to authenticated
  using (rol = 1 and activo and (select private.es_asesor()));

drop policy if exists "preferencias: el asesor ve las de los clientes" on public.preferencias;
create policy "preferencias: el asesor ve las de los clientes"
  on public.preferencias for select
  to authenticated
  using ((select private.es_asesor()));

drop policy if exists "busqueda: el asesor ve las de los clientes" on public.busqueda;
create policy "busqueda: el asesor ve las de los clientes"
  on public.busqueda for select
  to authenticated
  using ((select private.es_asesor()));

drop policy if exists "favorito: el asesor ve los de sus inmuebles" on public.favorito;
create policy "favorito: el asesor ve los de sus inmuebles"
  on public.favorito for select
  to authenticated
  using (
    (select private.es_asesor())
    and exists (select 1 from public.inmueble i where i.id = favorito.id_inmueble and i.id_asesor = (select auth.uid()))
  );

create index if not exists favorito_id_inmueble_idx on public.favorito (id_inmueble);

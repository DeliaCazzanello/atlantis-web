-- RLS del módulo de clientes.
-- Se puede ejecutar más de una vez: borra y recrea sus políticas, funciones y triggers.
-- Roles en public.usuario.rol: 1 = cliente, 2 = asesor.
-- Catálogo público: visitantes sin sesión (anon) ven inmuebles, precios y asesores.
--
-- Todo lo que aquí no tiene política queda DENEGADO para anon y authenticated
-- (solo service_role lo salta). Eso incluye por ahora lo que necesita el módulo de asesores
-- (crear/editar inmuebles, leer prospectos); sus políticas van en una migración aparte.

-- ---------------------------------------------------------------------------
-- 1. Funciones auxiliares
-- Esquema privado: no queda expuesto como RPC en la API de Supabase.
-- security definer: leen public.usuario sin pasar por su RLS (evita recursión en las políticas).
-- ---------------------------------------------------------------------------
create schema if not exists private;
grant usage on schema private to anon, authenticated;

create or replace function private.es_cliente()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.usuario where id = (select auth.uid()) and rol = 1
  );
$$;

grant execute on function private.es_cliente() to anon, authenticated;

-- ---------------------------------------------------------------------------
-- 2. Alta de clientes
-- Sin política de INSERT en usuario: si el navegador pudiera insertar su propia fila,
-- podría registrarse con rol = 2 (asesor). La fila la crea este trigger, siempre como cliente.
-- Los asesores se promueven desde el panel de Supabase o con service_role.
--
-- Datos extra: se leen del metadata del registro, que la app envía así:
--   supabase.auth.signUp({ email, password, options: { data: { nombre, telefono, whatsapp } } })
-- El rol NO se lee del metadata: el navegador lo controla y podría enviar rol = 2.
-- ---------------------------------------------------------------------------
create or replace function private.crear_usuario_cliente()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.usuario (id, nombre, correo, telefono, whatsapp, rol)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'nombre'), ''), new.email),
    new.email,
    nullif(trim(new.raw_user_meta_data ->> 'telefono'), ''),
    nullif(trim(new.raw_user_meta_data ->> 'whatsapp'), ''),
    1
  )
  -- Si la fila ya existía (creada a mano), no se toca: un error aquí cancelaría el registro en Auth.
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists al_registrar_usuario on auth.users;
create trigger al_registrar_usuario
  after insert on auth.users
  for each row execute function private.crear_usuario_cliente();

-- Mantiene usuario.correo igual al email de Auth. Supabase solo cambia auth.users.email
-- cuando el usuario confirma el nuevo correo, así que aquí nunca entra un email sin verificar.
create or replace function private.sincronizar_correo_usuario()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.usuario set correo = new.email where id = new.id;
  return new;
end;
$$;

drop trigger if exists al_cambiar_correo on auth.users;
create trigger al_cambiar_correo
  after update of email on auth.users
  for each row
  when (new.email is distinct from old.email)
  execute function private.sincronizar_correo_usuario();

-- Usuarios que ya existían en Auth antes del trigger: se les crea su fila como clientes.
-- Las filas existentes no se tocan. Revisa después si alguno debía ser asesor (rol = 2).
insert into public.usuario (id, nombre, correo, telefono, whatsapp, rol)
select
  u.id,
  coalesce(nullif(trim(u.raw_user_meta_data ->> 'nombre'), ''), u.email),
  u.email,
  nullif(trim(u.raw_user_meta_data ->> 'telefono'), ''),
  nullif(trim(u.raw_user_meta_data ->> 'whatsapp'), ''),
  1
from auth.users u
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- 3. Activar RLS en todas las tablas expuestas
-- Las financieras (negociacion, participacion_asesor, movimiento_financiero) quedan sin políticas:
-- contienen comisiones internas y un cliente no debe leerlas, ni siquiera las suyas.
-- ---------------------------------------------------------------------------
alter table public.usuario enable row level security;
alter table public.inmueble enable row level security;
alter table public.inmueble_modalidad enable row level security;
alter table public.preferencias enable row level security;
alter table public.favorito enable row level security;
alter table public.busqueda enable row level security;
alter table public.negociacion enable row level security;
alter table public.participacion_asesor enable row level security;
alter table public.movimiento_financiero enable row level security;

-- ---------------------------------------------------------------------------
-- 4. Catálogo público (solo lectura)
-- ---------------------------------------------------------------------------
drop policy if exists "catalogo: todos ven los inmuebles" on public.inmueble;
create policy "catalogo: todos ven los inmuebles"
  on public.inmueble for select
  to anon, authenticated
  using (true);

drop policy if exists "catalogo: todos ven precios y operaciones" on public.inmueble_modalidad;
create policy "catalogo: todos ven precios y operaciones"
  on public.inmueble_modalidad for select
  to anon, authenticated
  using (true);

-- ---------------------------------------------------------------------------
-- 5. usuario
-- Cualquiera ve a los asesores (perfil público, contacto en las tarjetas).
-- Un cliente solo ve y edita su propia fila; nunca la de otros clientes.
-- ---------------------------------------------------------------------------
drop policy if exists "usuario: todos ven a los asesores" on public.usuario;
create policy "usuario: todos ven a los asesores"
  on public.usuario for select
  to anon, authenticated
  using (rol = 2);

drop policy if exists "usuario: cada uno ve su propia fila" on public.usuario;
create policy "usuario: cada uno ve su propia fila"
  on public.usuario for select
  to authenticated
  using (id = (select auth.uid()));

drop policy if exists "usuario: cada uno edita su propia fila" on public.usuario;
create policy "usuario: cada uno edita su propia fila"
  on public.usuario for update
  to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- La política de UPDATE no puede comparar valores viejos y nuevos, así que las columnas
-- editables se limitan con permisos: nadie puede cambiarse rol, id ni correo desde la app
-- (correo debe seguir al email de Supabase Auth).
revoke update on public.usuario from anon, authenticated;
grant update (nombre, telefono, whatsapp) on public.usuario to authenticated;

-- ---------------------------------------------------------------------------
-- 6. Datos propios del cliente: preferencias, favoritos e historial de búsquedas
-- id_cliente pasa a tomar por defecto el usuario con sesión (antes era un uuid aleatorio,
-- que además rompía la llave foránea). Así la app puede insertar sin enviarlo.
-- ---------------------------------------------------------------------------
alter table public.preferencias alter column id_cliente set default auth.uid();
alter table public.favorito alter column id_cliente set default auth.uid();
alter table public.busqueda alter column id_cliente set default auth.uid();

-- Las políticas filtran por id_cliente en cada consulta.
create index if not exists preferencias_id_cliente_idx on public.preferencias (id_cliente);
create index if not exists favorito_id_cliente_idx on public.favorito (id_cliente);
create index if not exists busqueda_id_cliente_idx on public.busqueda (id_cliente);

-- preferencias: el cliente las ve, crea, edita y borra.
drop policy if exists "preferencias: el cliente ve las suyas" on public.preferencias;
create policy "preferencias: el cliente ve las suyas"
  on public.preferencias for select
  to authenticated
  using (id_cliente = (select auth.uid()));

drop policy if exists "preferencias: el cliente crea las suyas" on public.preferencias;
create policy "preferencias: el cliente crea las suyas"
  on public.preferencias for insert
  to authenticated
  with check (id_cliente = (select auth.uid()) and (select private.es_cliente()));

drop policy if exists "preferencias: el cliente edita las suyas" on public.preferencias;
create policy "preferencias: el cliente edita las suyas"
  on public.preferencias for update
  to authenticated
  using (id_cliente = (select auth.uid()))
  with check (id_cliente = (select auth.uid()));

drop policy if exists "preferencias: el cliente borra las suyas" on public.preferencias;
create policy "preferencias: el cliente borra las suyas"
  on public.preferencias for delete
  to authenticated
  using (id_cliente = (select auth.uid()));

-- favorito: guardar y quitar (no hay nada que editar en un favorito).
drop policy if exists "favorito: el cliente ve los suyos" on public.favorito;
create policy "favorito: el cliente ve los suyos"
  on public.favorito for select
  to authenticated
  using (id_cliente = (select auth.uid()));

drop policy if exists "favorito: el cliente guarda inmuebles" on public.favorito;
create policy "favorito: el cliente guarda inmuebles"
  on public.favorito for insert
  to authenticated
  with check (id_cliente = (select auth.uid()) and (select private.es_cliente()));

drop policy if exists "favorito: el cliente quita los suyos" on public.favorito;
create policy "favorito: el cliente quita los suyos"
  on public.favorito for delete
  to authenticated
  using (id_cliente = (select auth.uid()));

-- busqueda: historial de solo agregar; el cliente no reescribe búsquedas pasadas.
drop policy if exists "busqueda: el cliente ve su historial" on public.busqueda;
create policy "busqueda: el cliente ve su historial"
  on public.busqueda for select
  to authenticated
  using (id_cliente = (select auth.uid()));

drop policy if exists "busqueda: el cliente registra sus búsquedas" on public.busqueda;
create policy "busqueda: el cliente registra sus búsquedas"
  on public.busqueda for insert
  to authenticated
  with check (id_cliente = (select auth.uid()) and (select private.es_cliente()));

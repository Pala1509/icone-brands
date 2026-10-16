# Icone Brands · tienda online

Tienda de Icone Brands: catálogo por categorías con mega menú, colecciones, constructor de combos con descuento, checkout con **agenda de entregas** (día + franja con cupos), **apartado con abono**, pago con **Wompi** (tarjeta, PSE, Nequi, Bancolombia) o contraentrega, seguimiento de pedido y **panel admin** (pedidos por estados, agenda de entregas, productos e inventario).

Stack: React 19 + Vite + TypeScript + Tailwind v4 · Supabase (Postgres, Auth, Storage, Edge Functions) · Wompi Web Checkout · Resend (correos).

## Correr en local

```bash
npm install
npm run dev
```

Sin `.env.local` arranca en **modo demo**: usa los datos de `src/data/mock.ts`, simula el pago y guarda los pedidos en el navegador. Sirve para mostrarle la tienda al cliente. El panel está en `/admin`.

## Conectar Supabase

1. Crea el proyecto en Supabase y copia `.env.example` a `.env.local` con la URL y la anon key.
2. Aplica el esquema y los datos de ejemplo:
   ```bash
   npx supabase link --project-ref <ref>
   npx supabase db push              # supabase/migrations
   psql "$DATABASE_URL" -f supabase/seed.sql   # o pégalo en el SQL editor
   ```
3. El dueño se registra en la tienda (`/registro`) y luego lo vuelves admin en el SQL editor (solo la primera vez; los demás admins se agregan desde **Panel → Ajustes**):
   ```sql
   insert into admins (user_id) select id from auth.users where email = 'dueno@correo.com';
   ```
   En **Authentication → URL Configuration** pon la URL de la tienda en *Site URL* y agrega `https://<tu-dominio>/restablecer` y `https://<tu-dominio>/cuenta` en *Redirect URLs*.
4. Variables de las Edge Functions (**Project Settings → Edge Functions → Secrets**):

   | Variable | Para qué |
   |---|---|
   | `SITE_URL` | URL pública de la tienda, ej. `https://iconebrands.co` |
   | `WOMPI_PUBLIC_KEY` | Llave pública (`pub_test_…` en sandbox, `pub_prod_…` en producción) |
   | `WOMPI_INTEGRITY_SECRET` | Secreto de integridad (Wompi → Desarrolladores) |
   | `WOMPI_EVENTS_SECRET` | Secreto de eventos (Wompi → Desarrolladores) |
   | `RESEND_API_KEY` | Opcional. Sin ella no se mandan correos |
   | `EMAIL_FROM` | Opcional. Ej. `Icone Brands <pedidos@iconebrands.co>` |

5. Despliega las funciones:
   ```bash
   npx supabase functions deploy create-order track-order update-order-status
   npx supabase functions deploy wompi-webhook --no-verify-jwt
   ```
6. En Wompi → Desarrolladores → **URL de eventos**: `https://<ref>.supabase.co/functions/v1/wompi-webhook`

## Cuentas

- `/registro`, `/ingresar`, `/recuperar` (correo con enlace) y `/restablecer` (nueva contraseña).
- `/cuenta`: pedidos del cliente y sus datos; el checkout se llena solo con esos datos.
- El mismo login sirve para el admin: si la cuenta es administradora, entra directo a `/admin`.
- En modo demo hay un admin de prueba: `admin@iconebrands.co` / `admin1234`.

## Panel admin (`/admin`)

| Sección | Qué hace |
|---|---|
| Resumen | Ventas de hoy, 7 días y mes, por cobrar, entregas, tallas agotadas, más vendidos |
| Pedidos | Tablero por estados, botón de WhatsApp con mensaje listo, guía de envío, cancelar (devuelve stock) |
| Agenda de entregas | Hoja de ruta por día y franja, imprimible |
| Clientes | Registrados e invitados, total comprado, exportar CSV |
| Inventario | Stock por talla con ajuste rápido y bitácora de movimientos (ventas, compras, ajustes, devoluciones) |
| Compras | Compras a proveedores: borrador → recibir mercancía (suma al stock y guarda el costo) |
| Productos | Fotos, precio, costo y margen, tallas y colores |
| Categorías / Colecciones / Combos | Arman el mega menú, la página de colecciones y Crea tu combo |
| Envíos y horarios | Tarifas por ciudad y franjas de entrega con cupos |
| Ajustes | WhatsApp, punto de recogida, % de abono, política de cambios y administradores |

## Cómo funciona el cobro

- El navegador **nunca** decide precios: `create-order` relee precios, stock, combos, envío y cupos desde la base, crea el pedido y firma el link de Wompi (`signature:integrity`).
- `wompi-webhook` verifica la firma del evento; si el pago es `APPROVED` y el monto coincide, marca el pedido como **pagado** o **abonado**, descuenta inventario y manda el correo.
- Contraentrega: el pedido entra como **por confirmar** y descuenta inventario de una vez. Si se cancela, el inventario vuelve.
- Los pedidos pendientes de pago reservan su cupo de entrega 30 minutos.

## Mensajes al cliente

- **Correo automático** en cada cambio de estado (Resend).
- **WhatsApp sin API**: en el panel, cada pedido tiene un botón que abre WhatsApp con el mensaje ya escrito según el estado. El dueño solo le da enviar.

## Estructura

```
src/
  pages/        Inicio, Tienda, Producto, Colecciones, Combo, Nosotros, Checkout, Seguimiento
  admin/        Panel: pedidos (por estados), agenda de entregas, productos/inventario
  components/   Header con mega menú, Footer, carrito, tarjetas
  lib/          api (Supabase o demo), precios, tipos, formato
  data/mock.ts  Catálogo de ejemplo (genera supabase/seed.sql con `npx tsx scripts/gen-seed.ts`)
supabase/
  migrations/   Esquema, RLS, cupos, inventario
  functions/    create-order, wompi-webhook, track-order, update-order-status
```

> Los precios del catálogo de ejemplo son de prueba. Las fotos se suben desde el panel (Storage `products`).

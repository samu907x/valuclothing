# Valuclothing

Tu clóset, tus outfits, tu estilo. App para armar outfits usando tu propia foto como "modelo",
llevar el estado de qué está limpio o sucio, y planificar looks en un calendario.

Stack: **Next.js 14 + TypeScript (App Router)**, **Tailwind CSS**, **Supabase** (Auth + Postgres + Storage),
desplegado en **Vercel**.

## Arquitectura (POO)

```
src/
  lib/
    models/          -> Clases de dominio (ClothingItem, Outfit, OutfitLayer, Profile, CalendarEntry)
    services/         -> Clases de acceso a datos (BaseService abstracta + servicios concretos)
      BaseService.ts       clase base: conexión a Supabase + manejo de errores
      StorageService.ts    sube/borra imágenes (usada por composición en los otros servicios)
      ClothingService.ts   CRUD del clóset
      OutfitService.ts     outfits + sus capas (prendas posicionadas)
      ProfileService.ts    foto de perfil
      CalendarService.ts   asignación de outfits a fechas
    supabase/client.ts -> SupabaseConnection: singleton del cliente de Supabase
    hooks/useAppData.ts -> conecta los servicios (clases) con el estado de React
  components/         -> Vistas (React), consumen los servicios vía el hook
  app/                -> rutas de Next.js (App Router)
```

Los **modelos** encapsulan datos + comportamiento (ej: `item.toggleStatus()`, `outfit.addLayer()`,
`layer.moveTo(x, y)`). Los **servicios** heredan de `BaseService` y son responsables de hablar con
Supabase (patrón repositorio). `StorageService` se reutiliza por composición en `ClothingService` y
`ProfileService`. La UI en React nunca llama a Supabase directamente: siempre pasa por una clase de servicio.

## 1. Crear el proyecto en Supabase

1. Andá a [supabase.com](https://supabase.com) → **New project**.
2. Cuando esté listo, andá a **SQL Editor** → pegá todo el contenido de `supabase/schema.sql` → **Run**.
   Esto crea las tablas, activa Row Level Security (cada usuaria solo ve sus propios datos) y crea
   los buckets de Storage (`clothing-images`, `profile-photos`).
3. Andá a **Project Settings → API** y copiá:
   - `Project URL`
   - `anon public` key

## 2. Configurar el proyecto localmente (VS Code)

```bash
npm install
cp .env.local.example .env.local
```

Editá `.env.local` con los valores del paso 1:

```
NEXT_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu-anon-key
```

Correr en desarrollo:

```bash
npm run dev
```

Abrí [http://localhost:3000](http://localhost:3000). Vas a ver la pantalla de login: creá una cuenta
con email/contraseña (es la cuenta de la app, no tiene que ver con tu cuenta de Supabase).

> Por defecto Supabase pide confirmar el email al registrarse. Si querés desactivarlo para probar más
> rápido: **Authentication → Providers → Email → "Confirm email"** (apagalo).

## 3. Deploy en Vercel

1. Subí este proyecto a un repo de GitHub (o `vercel` CLI directo sin git).
2. En [vercel.com](https://vercel.com) → **Add New → Project** → importá el repo.
3. En **Environment Variables** agregá las mismas dos variables de `.env.local`.
4. Deploy. Listo — cada push a `main` vuelve a desplegar automáticamente.

Con CLI, alternativamente:

```bash
npm i -g vercel
vercel
vercel env add NEXT_PUBLIC_SUPABASE_URL
vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY
vercel --prod
```

## Notas

- Las imágenes se comprimen en el navegador antes de subirse a Storage (más rápido y liviano).
- Todo queda filtrado por usuaria vía Row Level Security: si en algún momento agregás más gente a la
  app, cada una ve solo su propio clóset.
- El armado de outfits es un "collage": tu foto de base + las prendas superpuestas y ajustables
  (tamaño, posición, rotación) — no es un ajuste automático fotorrealista.

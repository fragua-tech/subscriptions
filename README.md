# Subs — gestor de suscripciones

App Android (Expo + TS) para registrar suscripciones, ver el gasto mensual, prever renovaciones y proyectar gastos. Datos 100% locales (SQLite); se pierden al desinstalar.

## Stack

- Expo 51 + expo-router (file-based)
- TypeScript estricto
- expo-sqlite con migraciones versionadas
- Zustand para estado UI
- react-native-paper como motor de UI, con **paleta semántica daisyUI** (primary/secondary/accent/info/success/warning/error) portada a tokens MD3
- react-native-gifted-charts para gráficos
- date-fns para fechas
- jest + jest-expo para tests

> Nota: el plan original proponía NativeWind + componentes propios estilo daisyUI. Se descartó en favor de Paper + paleta daisyUI porque mantiene el mismo patrón del proyecto hermano (`fitness2/`) y evita el día completo de UI Kit que el propio plan marcaba como riesgo.

## Estructura

```
app/
  _layout.tsx
  (tabs)/
    _layout.tsx
    index.tsx           # Home
    subscriptions.tsx   # Lista + buscador
    insights.tsx        # Gráficos + proyección
    settings.tsx
  subscription/
    new.tsx
    [id].tsx            # Detalle / edición
src/
  db/                   # client, migrations, repositories
  domain/types.ts
  stores/               # zustand
  services/             # calculations, projection, exportData
  ui/                   # theme, DbBootstrap
  utils/                # date, currency
  components/           # tarjetas, listas, color picker
```

## Scripts

```bash
npm install
npm start          # Expo dev
npm run android    # build dispositivo Android
npm test           # jest
```

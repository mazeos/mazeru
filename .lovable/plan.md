

## Plan: Rebranding Completo de la App

### Resumen
Aplicar una nueva paleta de colores basada en los 4 colores de la imagen: **lime neon (#c5ff49)**, **negro (#000000)**, **gris (#b7b7b7)** y **blanco (#ffffff)**. Esto creara un look moderno, oscuro y profesional con acentos neon.

### Paleta en HSL

| Color | Hex | HSL | Uso |
|-------|-----|-----|-----|
| Lime neon | #c5ff49 | 78 100% 64% | Primary / Accents / CTAs |
| Negro | #000000 | 0 0% 0% | Backgrounds (dark) |
| Gris | #b7b7b7 | 0 0% 72% | Muted text / borders |
| Blanco | #ffffff | 0 0% 100% | Foreground text / cards |

---

### Cambios por Archivo

#### 1. `src/index.css` - Variables CSS (cambio principal)

**Tema claro (`:root`):**
- `--background`: blanco suave (0 0% 98%)
- `--foreground`: negro (0 0% 5%)
- `--card`: blanco puro (0 0% 100%)
- `--primary`: lime neon (78 100% 64%) con foreground negro (0 0% 0%)
- `--secondary`: gris oscuro (0 0% 15%) con foreground blanco
- `--muted`: gris claro (0 0% 93%)
- `--muted-foreground`: gris medio (0 0% 45%)
- `--accent`: lime neon mas tenue (78 80% 90%) con foreground negro
- `--border`: gris claro (0 0% 88%)
- `--ring`: lime neon (78 100% 64%)
- Gradientes actualizados con lime neon

**Tema oscuro (`.dark`):**
- `--background`: negro puro (0 0% 4%)
- `--foreground`: blanco (0 0% 98%)
- `--card`: gris muy oscuro (0 0% 8%)
- `--primary`: lime neon (78 100% 64%) con foreground negro
- `--secondary`: gris oscuro (0 0% 20%)
- `--muted`: gris oscuro (0 0% 12%)
- `--muted-foreground`: gris (0 0% 55%)
- `--border`: gris oscuro (0 0% 15%)
- Sidebar: negro con acentos lime

**Variables de nodos (ambos temas):**
- `--traffic`: lime neon (78 100% 64%)
- `--conversion`: lime mas suave (78 80% 50%)
- `--sale`: verde lima (90 70% 45%)
- `--conditional`: gris claro (0 0% 72%)
- Metricas actualizadas con la nueva paleta

#### 2. `src/components/Sidebar.tsx` - Colores de elementos

Actualizar los colores hardcodeados de los elementos:
- Trafico Pago: `text-primary` (lime neon) en lugar de `text-red-500`
- Trafico Organico: mantener `text-green-500` o cambiar a variante lime
- Networking: `text-gray-400` en lugar de `text-blue-500`
- Prospeccion en Frio: `text-gray-500` en lugar de `text-cyan-500`
- Marketing: `text-primary` en lugar de `text-secondary`
- Ventas: `text-primary` en lugar de `text-green-500`
- Condicionales: `text-gray-400` en lugar de `text-amber-500`
- Paths: mantener `text-purple-500` o cambiar a lime tenue

Actualizar headers de secciones:
- "FUENTES DE TRAFICO": `border-primary` (lime) en lugar de `border-purple-500`
- "ELEMENTOS DE CONVERSION": `border-primary` en lugar de `border-orange-500`
- "CONDICIONALES": `border-gray-400` en lugar de `border-amber-500`

#### 3. `src/pages/Auth.tsx` - Pagina de login

- Cambiar gradiente de fondo a negro/gris oscuro
- Icono de logo con el lime neon
- Boton principal ya tomara el color primary automaticamente

#### 4. `src/pages/Dashboard.tsx` - Header y dashboard

- El header ya usa `bg-card` y `border-border`, se actualizara automaticamente
- Icono `BarChart3` ya usa `text-primary`, cambiara a lime
- Avatar fallback ya usa `bg-primary`, cambiara a lime con texto negro

#### 5. `src/components/nodes/*.tsx` - Nodos del canvas

Los nodos que usan clases como `!bg-primary`, `border-primary` se actualizaran automaticamente via CSS variables.

Para los nodos con colores hardcodeados (amber, green, etc.) en los componentes ConditionalNode, TrafficNode, FunnelNode, SaleNode:
- Evaluar si mantener colores semanticos por tipo o unificar con la nueva paleta
- Los handles de conexion usaran el lime neon

#### 6. `tailwind.config.ts` - Sin cambios necesarios

Los colores ya estan definidos via CSS variables, por lo que no se necesitan cambios en la config de Tailwind.

---

### Archivos a Modificar

| Archivo | Tipo de Cambio |
|---------|---------------|
| `src/index.css` | Variables CSS completas (light + dark) |
| `src/components/Sidebar.tsx` | Colores hardcodeados de elementos |
| `src/pages/Auth.tsx` | Gradiente de fondo |
| `src/pages/Dashboard.tsx` | Ajustes menores si necesario |
| `src/pages/SimulationEditor.tsx` | Ajustes menores si necesario |
| Nodos (`TrafficNode`, `FunnelNode`, etc.) | Colores hardcodeados |

### Resultado

La app pasara de un look azul/verde corporativo a un estilo **dark + lime neon** moderno y distintivo. El 90% del cambio ocurre en `src/index.css` gracias al sistema de CSS variables que ya esta implementado.


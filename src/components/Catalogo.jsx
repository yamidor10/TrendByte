/**
 * ══════════════════════════════════════════════════════════════════════════════
 *  TrendByte — Componente Catálogo de Productos
 *  Archivo: src/components/Catalogo.jsx
 *
 *  Vista principal del catálogo con:
 *  - Grid responsivo de tarjetas de producto
 *  - Filtros por categoría con pills animados
 *  - Barra de búsqueda por nombre/SKU
 *  - Ordenamiento por precio y nombre
 *  - Skeleton loaders durante la carga
 *  - Integración con StockPredictor y Supabase
 * ══════════════════════════════════════════════════════════════════════════════
 */

import { useState, useEffect, useMemo } from 'react'
import { Search, SlidersHorizontal, Package, RefreshCw, Cpu } from 'lucide-react'
import { supabase } from '../supabaseClient.js'
import { obtenerAlertasInventario } from '../services/stockPredictorService.js'
import ProductCard from './ProductCard.jsx'
import StockAlert from './StockAlert.jsx'

// ─── Datos de respaldo para desarrollo sin Supabase ──────────────────────────
const PRODUCTOS_DEMO = [
  {
    sku: 'TB-SPH-001',
    nombre: 'Samsung Galaxy A55 5G',
    descripcion: 'Smartphone 5G con pantalla Super AMOLED de 6.6", procesador Exynos 1480, 8GB RAM, 256GB almacenamiento, cámara triple de 50MP y batería de 5000mAh. Ideal para multimedia y trabajo remoto.',
    precio: 1349000,
    stock_disponible: 28,
    categoria: 'Smartphones',
  },
  {
    sku: 'TB-LAP-002',
    nombre: 'Lenovo IdeaPad Slim 3',
    descripcion: 'Laptop ultradelgada con procesador AMD Ryzen 5 7520U, 16GB RAM DDR5, SSD NVMe 512GB, pantalla IPS 15.6" Full HD y autonomía de hasta 10 horas. Perfecta para estudiantes y profesionales.',
    precio: 2199000,
    stock_disponible: 12,
    categoria: 'Laptops',
  },
  {
    sku: 'TB-AUD-003',
    nombre: 'Sony WH-1000XM5',
    descripcion: 'Audífonos inalámbricos premium con cancelación de ruido líder en la industria. Bluetooth 5.2, hasta 30 horas de batería, carga rápida y sonido 360 Reality Audio.',
    precio: 1089000,
    stock_disponible: 35,
    categoria: 'Audio',
  },
  {
    sku: 'TB-TAB-004',
    nombre: 'iPad 10ª Generación',
    descripcion: 'Tablet Apple con chip A14 Bionic, pantalla Liquid Retina 10.9" True Tone, cámara trasera 12MP, cámara frontal 12MP ultraancha, USB-C y WiFi 6.',
    precio: 1699000,
    stock_disponible: 8,
    categoria: 'Tablets',
  },
  {
    sku: 'TB-GAM-005',
    nombre: 'Control Xbox Series X Inalámbrico',
    descripcion: 'Control oficial Xbox con botón Compartir, vibración háptica en gatillos, textura antideslizante, batería recargable incluida y conectividad USB-C + Bluetooth 5.0.',
    precio: 289000,
    stock_disponible: 4,
    categoria: 'Gaming',
  },
]

// ─── Opciones de ordenamiento ─────────────────────────────────────────────────
const OPCIONES_ORDEN = [
  { value: 'defecto',       label: 'Destacados'     },
  { value: 'precio_asc',    label: 'Menor precio'   },
  { value: 'precio_desc',   label: 'Mayor precio'   },
  { value: 'nombre_asc',    label: 'A → Z'          },
  { value: 'stock_desc',    label: 'Más disponibles'},
]

// ─── Skeleton loader de producto ──────────────────────────────────────────────
const ProductSkeleton = () => (
  <div className="glass-card overflow-hidden animate-pulse">
    <div className="skeleton h-44 w-full" />
    <div className="p-4 space-y-3">
      <div className="skeleton h-4 w-3/4" />
      <div className="skeleton h-4 w-1/2" />
      <div className="skeleton h-6 w-2/3" />
      <div className="skeleton h-3 w-1/2" />
      <div className="skeleton h-10 w-full rounded-xl mt-2" />
    </div>
  </div>
)

/**
 * Componente Catálogo — Vista principal de productos de TrendByte.
 *
 * @param {{ municipioUsuario: string }} props
 */
export default function Catalogo({ municipioUsuario = 'Pasto' }) {
  const [productos,     setProductos]     = useState([])
  const [cargando,      setCargando]      = useState(true)
  const [error,         setError]         = useState(null)
  const [busqueda,      setBusqueda]      = useState('')
  const [categoriaFiltro, setCategoriaFiltro] = useState('Todas')
  const [orden,         setOrden]         = useState('defecto')
  const [alertasStock,  setAlertasStock]  = useState({ alertas: [], resumen: {} })
  const [cargandoStock, setCargandoStock] = useState(false)

  // Obtener categorías únicas de los productos cargados
  const categorias = useMemo(() => {
    const cats = ['Todas', ...new Set(productos.map(p => p.categoria))]
    return cats
  }, [productos])

  // ─── Cargar productos desde Supabase ────────────────────────────────────────
  const cargarProductos = async () => {
    try {
      setCargando(true)
      setError(null)

      const { data, error: sbError } = await supabase
        .from('inventario_productos')
        .select('*')
        .order('categoria')

      if (sbError) throw sbError

      // Si Supabase retorna datos, usarlos; si no, usar demo
      setProductos(data && data.length > 0 ? data : PRODUCTOS_DEMO)
    } catch {
      console.warn('[Catálogo] Usando datos de demostración.')
      setProductos(PRODUCTOS_DEMO)
    } finally {
      setCargando(false)
    }
  }

  // ─── Cargar alertas de stock ─────────────────────────────────────────────
  const cargarAlertasStock = async () => {
    setCargandoStock(true)
    const resultado = await obtenerAlertasInventario()
    setAlertasStock(resultado)
    setCargandoStock(false)
  }

  useEffect(() => {
    cargarProductos()
    cargarAlertasStock()
  }, [])

  // ─── Filtrado y ordenamiento reactivo ───────────────────────────────────────
  const productosFiltrados = useMemo(() => {
    let resultado = [...productos]

    // Filtrar por categoría
    if (categoriaFiltro !== 'Todas') {
      resultado = resultado.filter(p => p.categoria === categoriaFiltro)
    }

    // Filtrar por búsqueda
    if (busqueda.trim()) {
      const q = busqueda.toLowerCase()
      resultado = resultado.filter(p =>
        p.nombre.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.descripcion.toLowerCase().includes(q)
      )
    }

    // Ordenar
    switch (orden) {
      case 'precio_asc':  resultado.sort((a, b) => a.precio - b.precio); break
      case 'precio_desc': resultado.sort((a, b) => b.precio - a.precio); break
      case 'nombre_asc':  resultado.sort((a, b) => a.nombre.localeCompare(b.nombre)); break
      case 'stock_desc':  resultado.sort((a, b) => b.stock_disponible - a.stock_disponible); break
      default:            break
    }

    return resultado
  }, [productos, categoriaFiltro, busqueda, orden])

  // Obtener nivel de alerta de un SKU específico
  const getNivelAlerta = (sku) => {
    const alerta = alertasStock.alertas?.find(a => a.sku === sku)
    return alerta?.nivelAlerta ?? 'normal'
  }

  return (
    <section id="seccion-catalogo" className="space-y-6">

      {/* ── Cabecera del catálogo ────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Cpu className="w-4 h-4 text-tb-cyan" />
            <span className="text-xs text-tb-cyan font-medium uppercase tracking-widest">
              Catálogo Inteligente
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-tb-text">
            Productos <span className="text-gradient">Disponibles</span>
          </h2>
          <p className="text-sm text-tb-muted mt-1">
            {cargando ? 'Cargando...' : `${productosFiltrados.length} producto${productosFiltrados.length !== 1 ? 's' : ''} encontrado${productosFiltrados.length !== 1 ? 's' : ''}`}
          </p>
        </div>

        {/* Botón de refresco */}
        <button
          id="catalogo-btn-refrescar"
          onClick={() => { cargarProductos(); cargarAlertasStock() }}
          disabled={cargando}
          className="btn-secondary self-start sm:self-auto"
          aria-label="Actualizar catálogo"
        >
          <RefreshCw className={`w-4 h-4 ${cargando ? 'animate-spin' : ''}`} />
          <span>Actualizar</span>
        </button>
      </div>

      {/* ── Banner de alertas de stock ───────────────────────────────────────── */}
      <StockAlert
        alertas={alertasStock.alertas}
        resumen={alertasStock.resumen}
        cargando={cargandoStock}
        onRefrescar={cargarAlertasStock}
      />

      {/* ── Controles de filtro y búsqueda ──────────────────────────────────── */}
      <div className="flex flex-col gap-3">
        {/* Fila 1: Búsqueda + Ordenamiento */}
        <div className="flex flex-col sm:flex-row gap-3">
          {/* Input de búsqueda */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-tb-faint" />
            <input
              id="catalogo-input-busqueda"
              type="text"
              value={busqueda}
              onChange={e => setBusqueda(e.target.value)}
              placeholder="Buscar por nombre, categoría o SKU..."
              className="input-modern pl-10"
              aria-label="Buscar productos"
            />
          </div>

          {/* Selector de ordenamiento */}
          <div className="relative">
            <SlidersHorizontal className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-tb-faint pointer-events-none" />
            <select
              id="catalogo-select-orden"
              value={orden}
              onChange={e => setOrden(e.target.value)}
              className="input-modern pl-10 pr-8 cursor-pointer appearance-none bg-tb-surface"
              aria-label="Ordenar productos"
              style={{ backgroundImage: 'none' }}
            >
              {OPCIONES_ORDEN.map(op => (
                <option key={op.value} value={op.value} style={{ background: '#12121a' }}>
                  {op.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Fila 2: Filtros de categoría (pills) */}
        <div className="flex flex-wrap gap-2 sm:gap-2">
          {categorias.map(cat => (
            <button
              key={cat}
              id={`catalogo-filtro-${cat.toLowerCase().replace(/\s+/g, '-')}`}
              onClick={() => setCategoriaFiltro(cat)}
              className={`px-4 py-2.5 sm:px-3.5 sm:py-1.5 rounded-full text-sm sm:text-xs font-medium transition-all duration-200 min-h-[44px] sm:min-h-0 ${
                categoriaFiltro === cat
                  ? 'bg-gradient-to-r from-tb-cyan to-tb-purple text-white shadow-cyan'
                  : 'bg-tb-surface border border-tb-border text-tb-muted hover:border-tb-border2 hover:text-tb-text'
              }`}
              aria-pressed={categoriaFiltro === cat}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* ── Grid de productos ────────────────────────────────────────────────── */}
      {error ? (
        /* Estado de error */
        <div className="glass-card p-8 text-center">
          <Package className="w-12 h-12 text-tb-faint mx-auto mb-3" />
          <p className="text-tb-muted text-sm">{error}</p>
          <button onClick={cargarProductos} className="btn-primary mt-4 mx-auto">
            <RefreshCw className="w-4 h-4" />
            Reintentar
          </button>
        </div>
      ) : cargando ? (
        /* Skeleton loaders */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {Array.from({ length: 4 }).map((_, i) => <ProductSkeleton key={i} />)}
        </div>
      ) : productosFiltrados.length === 0 ? (
        /* Sin resultados */
        <div className="glass-card p-12 text-center animate-fade-in">
          <Search className="w-12 h-12 text-tb-faint mx-auto mb-3" />
          <p className="text-tb-text font-semibold">Sin resultados</p>
          <p className="text-tb-muted text-sm mt-1">
            No encontramos productos para &quot;{busqueda}&quot;
          </p>
          <button
            onClick={() => { setBusqueda(''); setCategoriaFiltro('Todas') }}
            className="btn-secondary mt-4 mx-auto"
          >
            Limpiar filtros
          </button>
        </div>
      ) : (
        /* Grid de productos */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {productosFiltrados.map(producto => (
            <ProductCard
              key={producto.sku}
              producto={producto}
              nivelAlerta={getNivelAlerta(producto.sku)}
              municipioUsuario={municipioUsuario}
            />
          ))}
        </div>
      )}
    </section>
  )
}

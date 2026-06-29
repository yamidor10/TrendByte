/**
 * ══════════════════════════════════════════════════════════════════════════════
 *  TrendByte — Componente AdminDashboard
 *  Archivo: src/components/AdminDashboard.jsx
 *
 *  Panel de administración para gestionar el catálogo de productos.
 *  Permite listar, crear, editar y eliminar productos.
 * ══════════════════════════════════════════════════════════════════════════════
 */

import { useState, useEffect } from 'react'
import { Plus, Edit2, Trash2, LogOut, Package, RefreshCw, X, Save } from 'lucide-react'
import { supabase } from '../supabaseClient.js'

export default function AdminDashboard({ onLogout }) {
  const [productos, setProductos] = useState([])
  const [cargando, setCargando] = useState(true)
  
  // Estado del Modal
  const [modalAbierto, setModalAbierto] = useState(false)
  const [productoEditando, setProductoEditando] = useState(null)
  
  // Formulario
  const [formData, setFormData] = useState({
    sku: '', nombre: '', descripcion: '', precio: '', stock_disponible: '', categoria: 'Smartphones'
  })
  const [guardando, setGuardando] = useState(false)

  const categorias = ['Smartphones', 'Laptops', 'Tablets', 'Audio', 'Gaming', 'Accesorios', 'Smartwatches', 'Cámaras']

  // Cargar productos
  const cargarProductos = async () => {
    setCargando(true)
    const { data, error } = await supabase.from('inventario_productos').select('*').order('categoria')
    if (!error && data) setProductos(data)
    setCargando(false)
  }

  useEffect(() => {
    cargarProductos()
  }, [])

  // Abrir modal para crear
  const handleNuevoProducto = () => {
    setProductoEditando(null)
    setFormData({ sku: '', nombre: '', descripcion: '', precio: '', stock_disponible: '', categoria: 'Smartphones' })
    setModalAbierto(true)
  }

  // Abrir modal para editar
  const handleEditar = (prod) => {
    setProductoEditando(prod.sku)
    setFormData({ ...prod })
    setModalAbierto(true)
  }

  // Eliminar producto
  const handleEliminar = async (sku) => {
    if (!window.confirm('¿Estás seguro de eliminar este producto?')) return
    
    setCargando(true)
    const { error } = await supabase.from('inventario_productos').delete().eq('sku', sku)
    if (error) alert('Error al eliminar: ' + error.message)
    else await cargarProductos()
    setCargando(false)
  }

  // Guardar producto (Crear o Actualizar)
  const handleGuardar = async (e) => {
    e.preventDefault()
    setGuardando(true)

    const payload = {
      sku: formData.sku,
      nombre: formData.nombre,
      descripcion: formData.descripcion,
      precio: parseFloat(formData.precio),
      stock_disponible: parseInt(formData.stock_disponible, 10),
      categoria: formData.categoria
    }

    let error;

    if (productoEditando) {
      // Actualizar
      const res = await supabase.from('inventario_productos').update(payload).eq('sku', productoEditando)
      error = res.error
    } else {
      // Crear
      const res = await supabase.from('inventario_productos').insert([payload])
      error = res.error
    }

    setGuardando(false)

    if (error) {
      alert('Error al guardar: ' + error.message)
    } else {
      setModalAbierto(false)
      cargarProductos()
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 animate-fade-in">
      
      {/* ── Cabecera del Dashboard ────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h2 className="text-2xl font-bold text-tb-text flex items-center gap-2">
            <Package className="w-6 h-6 text-tb-cyan" />
            Panel de <span className="text-gradient">Administración</span>
          </h2>
          <p className="text-sm text-tb-muted mt-1">Gestiona el catálogo de TrendByte</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <button onClick={handleNuevoProducto} className="btn-primary text-sm py-2 min-h-[44px]">
            <Plus className="w-4 h-4" /> Nuevo Producto
          </button>
          <button onClick={cargarProductos} className="btn-secondary text-sm py-2 px-3 min-h-[44px]" title="Actualizar">
            <RefreshCw className={`w-4 h-4 ${cargando ? 'animate-spin' : ''}`} />
          </button>
          <button onClick={onLogout} className="btn-secondary text-sm py-2 min-h-[44px] border-red-500/20 hover:border-red-500 hover:text-red-400">
            <LogOut className="w-4 h-4" /> Salir
          </button>
        </div>
      </div>

      {/* ── Lista de Productos (cards en móvil, tabla en desktop) ─────────── */}
      
      {/* Vista Móvil: Tarjetas */}
      <div className="sm:hidden space-y-3">
        {productos.length === 0 && !cargando && (
          <div className="glass-card p-8 text-center text-tb-muted">
            No hay productos registrados en la base de datos.
          </div>
        )}
        {productos.map(prod => (
          <div key={prod.sku} className="glass-card p-4 space-y-3">
            <div className="flex items-start justify-between">
              <div className="flex-1 min-w-0">
                <p className="font-medium text-tb-text text-sm truncate">{prod.nombre}</p>
                <p className="font-mono text-[10px] text-tb-faint mt-0.5">{prod.sku}</p>
              </div>
              <span className="badge-cyan ml-2 flex-shrink-0">{prod.categoria}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-lg font-bold text-tb-text">${prod.precio?.toLocaleString()}</span>
              <span className={`text-sm font-semibold ${prod.stock_disponible < 5 ? 'text-red-400' : 'text-emerald-400'}`}>
                Stock: {prod.stock_disponible}
              </span>
            </div>
            <div className="flex gap-2 pt-1">
              <button
                onClick={() => handleEditar(prod)}
                className="flex-1 flex items-center justify-center gap-2 min-h-[44px] text-sm text-tb-muted bg-tb-surface2 rounded-lg border border-tb-border active:bg-tb-cyan/10 active:text-tb-cyan transition-colors"
              >
                <Edit2 className="w-4 h-4" /> Editar
              </button>
              <button
                onClick={() => handleEliminar(prod.sku)}
                className="flex-1 flex items-center justify-center gap-2 min-h-[44px] text-sm text-tb-muted bg-tb-surface2 rounded-lg border border-red-500/20 active:bg-red-500/10 active:text-red-400 transition-colors"
              >
                <Trash2 className="w-4 h-4" /> Eliminar
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Vista Desktop: Tabla */}
      <div className="hidden sm:block glass-card overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-tb-border bg-tb-surface2/50 text-xs text-tb-muted uppercase tracking-wider">
              <th className="p-4 font-medium">SKU</th>
              <th className="p-4 font-medium">Nombre</th>
              <th className="p-4 font-medium">Categoría</th>
              <th className="p-4 font-medium">Precio</th>
              <th className="p-4 font-medium">Stock</th>
              <th className="p-4 font-medium text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="text-sm">
            {productos.length === 0 && !cargando && (
              <tr>
                <td colSpan="6" className="p-8 text-center text-tb-muted">
                  No hay productos registrados en la base de datos.
                </td>
              </tr>
            )}
            {productos.map(prod => (
              <tr key={prod.sku} className="border-b border-tb-border/50 hover:bg-white/5 transition-colors">
                <td className="p-4 font-mono text-xs text-tb-faint">{prod.sku}</td>
                <td className="p-4 font-medium text-tb-text">{prod.nombre}</td>
                <td className="p-4"><span className="badge-cyan">{prod.categoria}</span></td>
                <td className="p-4 text-tb-text">${prod.precio?.toLocaleString()}</td>
                <td className="p-4">
                  <span className={prod.stock_disponible < 5 ? 'text-red-400 font-bold' : 'text-emerald-400'}>
                    {prod.stock_disponible}
                  </span>
                </td>
                <td className="p-4 text-right flex justify-end gap-2">
                  <button onClick={() => handleEditar(prod)} className="p-2 text-tb-muted hover:text-tb-cyan bg-tb-surface2 rounded-lg transition-colors" title="Editar">
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button onClick={() => handleEliminar(prod.sku)} className="p-2 text-tb-muted hover:text-red-400 bg-tb-surface2 rounded-lg transition-colors" title="Eliminar">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* ── Modal de Creación/Edición ─────────────────────────────────────── */}
      {modalAbierto && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="glass-card w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
            <div className="flex items-center justify-between p-4 border-b border-tb-border bg-tb-surface2/50">
              <h3 className="font-bold text-lg text-tb-text">
                {productoEditando ? 'Editar Producto' : 'Nuevo Producto'}
              </h3>
              <button onClick={() => setModalAbierto(false)} className="text-tb-faint hover:text-tb-text">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-4 overflow-y-auto">
              <form id="prod-form" onSubmit={handleGuardar} className="space-y-4">
                <div>
                  <label className="block text-xs text-tb-muted mb-1">SKU</label>
                  <input required value={formData.sku} onChange={e => setFormData({...formData, sku: e.target.value})} disabled={!!productoEditando} className="input-modern bg-tb-surface2 min-h-[48px] text-base sm:text-sm" placeholder="TB-CAT-001" />
                </div>
                <div>
                  <label className="block text-xs text-tb-muted mb-1">Nombre</label>
                  <input required value={formData.nombre} onChange={e => setFormData({...formData, nombre: e.target.value})} className="input-modern bg-tb-surface2 min-h-[48px] text-base sm:text-sm" placeholder="Nombre del producto" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-tb-muted mb-1">Precio (COP)</label>
                    <input required type="number" min="0" value={formData.precio} onChange={e => setFormData({...formData, precio: e.target.value})} className="input-modern bg-tb-surface2 min-h-[48px] text-base sm:text-sm" placeholder="100000" />
                  </div>
                  <div>
                    <label className="block text-xs text-tb-muted mb-1">Stock</label>
                    <input required type="number" min="0" value={formData.stock_disponible} onChange={e => setFormData({...formData, stock_disponible: e.target.value})} className="input-modern bg-tb-surface2 min-h-[48px] text-base sm:text-sm" placeholder="10" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs text-tb-muted mb-1">Categoría</label>
                  <select required value={formData.categoria} onChange={e => setFormData({...formData, categoria: e.target.value})} className="input-modern bg-tb-surface2 cursor-pointer min-h-[48px] text-base sm:text-sm">
                    {categorias.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-tb-muted mb-1">Descripción</label>
                  <textarea required rows={3} value={formData.descripcion} onChange={e => setFormData({...formData, descripcion: e.target.value})} className="input-modern bg-tb-surface2 resize-none min-h-[80px] text-base sm:text-sm" placeholder="Descripción detallada..." />
                </div>
              </form>
            </div>
            
            <div className="p-4 border-t border-tb-border bg-tb-surface2/50 flex justify-end gap-3">
              <button type="button" onClick={() => setModalAbierto(false)} className="btn-secondary px-4 py-2 text-sm">
                Cancelar
              </button>
              <button type="submit" form="prod-form" disabled={guardando} className="btn-primary px-4 py-2 text-sm">
                {guardando ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                Guardar
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}

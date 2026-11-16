import { useEffect, useState, type FormEvent } from 'react'

const API_URL = 'http://localhost:3001/usuarios'

type Usuario = {
  id: number
  nombres: string
  apellidos: string
  dni: number
  correo: string
}

type UsuarioForm = {
  nombres: string
  apellidos: string
  dni: string
  correo: string
}

const emptyForm: UsuarioForm = {
  nombres: '',
  apellidos: '',
  dni: '',
  correo: '',
}

function App() {
  const [form, setForm] = useState<UsuarioForm>(emptyForm)
  const [usuarios, setUsuarios] = useState<Usuario[]>([])
  const [editingId, setEditingId] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const isEditing = editingId !== null

  const loadUsuarios = async () => {
    const response = await fetch(API_URL)

    if (!response.ok) {
      throw new Error('No se pudo obtener la lista de usuarios')
    }

    const data: Usuario[] = await response.json()
    setUsuarios(data)
  }

  useEffect(() => {
    loadUsuarios()
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : 'Error al cargar usuarios')
      })
      .finally(() => setLoading(false))
  }, [])

  const handleChange = (field: keyof UsuarioForm, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  const handleEdit = (usuario: Usuario) => {
    setEditingId(usuario.id)
    setForm({
      nombres: usuario.nombres,
      apellidos: usuario.apellidos,
      dni: String(usuario.dni),
      correo: usuario.correo,
    })
    setError(null)
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)
    setSaving(true)

    try {
      const response = await fetch(isEditing ? `${API_URL}/${editingId}` : API_URL, {
        method: isEditing ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          dni: Number(form.dni),
        }),
      })

      if (!response.ok) {
        throw new Error(
          isEditing ? 'No se pudo actualizar el usuario' : 'No se pudo registrar el usuario',
        )
      }

      setForm(emptyForm)
      setEditingId(null)
      await loadUsuarios()
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : isEditing
            ? 'Error al actualizar el usuario'
            : 'Error al registrar el usuario',
      )
    } finally {
      setSaving(false)
    }
  }

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-10 text-slate-800">
      <div className="mx-auto max-w-5xl space-y-8">
        <header>
          <h1 className="text-3xl font-bold text-slate-900">Registro de usuarios</h1>
          <p className="mt-2 text-slate-600">
            Completa el formulario para guardar un usuario en MySQL y ver la lista actualizada.
          </p>
        </header>

        <section className="rounded-xl bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-xl font-semibold">
            {isEditing ? 'Editar usuario' : 'Nuevo usuario'}
          </h2>
          <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-medium">
              Nombres
              <input
                required
                value={form.nombres}
                onChange={(e) => handleChange('nombres', e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
              />
            </label>
            <label className="block text-sm font-medium">
              Apellidos
              <input
                required
                value={form.apellidos}
                onChange={(e) => handleChange('apellidos', e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
              />
            </label>
            <label className="block text-sm font-medium">
              DNI
              <input
                required
                value={form.dni}
                onChange={(e) => handleChange('dni', e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
              />
            </label>
            <label className="block text-sm font-medium">
              Correo
              <input
                required
                type="email"
                value={form.correo}
                onChange={(e) => handleChange('correo', e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
              />
            </label>
            <div className="sm:col-span-2">
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-indigo-600 px-4 py-2 font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-indigo-400"
              >
                {saving
                  ? isEditing
                    ? 'Actualizando...'
                    : 'Guardando...'
                  : isEditing
                    ? 'Actualizar usuario'
                    : 'Registrar usuario'}
              </button>
            </div>
          </form>
          {error ? <p className="mt-4 text-sm text-red-600">{error}</p> : null}
        </section>

        <section className="overflow-hidden rounded-xl bg-white shadow-sm">
          <div className="border-b border-slate-200 px-6 py-4">
            <h2 className="text-xl font-semibold">Usuarios registrados</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-6 py-3 font-semibold">ID</th>
                  <th className="px-6 py-3 font-semibold">Nombres</th>
                  <th className="px-6 py-3 font-semibold">Apellidos</th>
                  <th className="px-6 py-3 font-semibold">DNI</th>
                  <th className="px-6 py-3 font-semibold">Correo</th>
                  <th className="px-6 py-3 font-semibold">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-8 text-center text-slate-500">
                      Cargando usuarios...
                    </td>
                  </tr>
                ) : usuarios.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-8 text-center text-slate-500">
                      No hay usuarios registrados.
                    </td>
                  </tr>
                ) : (
                  usuarios.map((usuario) => (
                    <tr key={usuario.id} className="border-t border-slate-100 hover:bg-slate-50">
                      <td className="px-6 py-3">{usuario.id}</td>
                      <td className="px-6 py-3">{usuario.nombres}</td>
                      <td className="px-6 py-3">{usuario.apellidos}</td>
                      <td className="px-6 py-3">{usuario.dni}</td>
                      <td className="px-6 py-3">{usuario.correo}</td>
                      <td className="px-6 py-3">
                        <button
                          type="button"
                          onClick={() => handleEdit(usuario)}
                          className="rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 font-medium text-indigo-700 hover:bg-indigo-100"
                        >
                          Editar
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  )
}

export default App

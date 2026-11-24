import { useEffect, useState } from 'preact/hooks'
import type { Item } from '../shared/schemas'
import { api } from './api'

function getErrorMessage(error: unknown) {
  if (error instanceof TypeError) {
    return 'Die Verbindung zur API ist fehlgeschlagen. Prüfe, ob das Backend läuft.'
  }
  if (error instanceof Error) return error.message
  return 'Ein unbekannter Fehler ist aufgetreten.'
}

export function App() {
  const [items, setItems] = useState<Item[]>([])
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('Allgemein')
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    let active = true

    api
      .list()
      .then((loadedItems) => {
        if (active) setItems(loadedItems)
      })
      .catch((err: unknown) => {
        if (active) setError(getErrorMessage(err))
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  async function reloadItems() {
    setItems(await api.list())
  }

  async function add(event: Event) {
    event.preventDefault()
    setError('')
    setIsSaving(true)

    try {
      await api.create({ title, category, note: '' })
      setTitle('')
      await reloadItems()
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setIsSaving(false)
    }
  }

  async function toggle(item: Item) {
    setError('')
    try {
      await api.update(item.id, { done: !item.done })
      await reloadItems()
    } catch (err) {
      setError(getErrorMessage(err))
    }
  }

  async function remove(item: Item) {
    setError('')
    try {
      await api.remove(item.id)
      await reloadItems()
    } catch (err) {
      setError(getErrorMessage(err))
    }
  }

  return (
    <main class="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 sm:py-12">
      <div class="mx-auto max-w-2xl">
        <header class="mb-8 rounded-2xl bg-gradient-to-br from-brand to-brand-dark p-6 text-white shadow-lg sm:p-8">
          <p class="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-violet-200">♫ Meine Playlist</p>
          <h1 class="text-3xl font-bold sm:text-4xl">Meine Musikwelt</h1>
          <p class="mt-3 max-w-lg text-violet-100">
            Sammle Songs und Sounds, die gute Laune machen. Deine nächste Lieblingsmusik ist nur einen Eintrag entfernt.
          </p>
        </header>

        {error && (
          <p class="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800" role="alert">
            <span class="font-semibold">Das hat nicht geklappt: </span>
            {error}
          </p>
        )}

        <section class="mb-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <h2 class="mb-4 text-xl font-bold text-slate-900">Song hinzufügen</h2>
          <form onSubmit={add} class="grid gap-3 sm:grid-cols-[minmax(0,1fr)_10rem_auto]">
            <label class="sr-only" for="song-title">Songtitel</label>
            <input
              id="song-title"
              class="min-w-0 rounded-lg border border-slate-300 px-3 py-2.5 text-slate-900 outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20"
              placeholder="Songtitel"
              value={title}
              onInput={(event) => setTitle((event.currentTarget as HTMLInputElement).value)}
              maxLength={80}
              required
            />
            <label class="sr-only" for="song-category">Kategorie</label>
            <input
              id="song-category"
              class="min-w-0 rounded-lg border border-slate-300 px-3 py-2.5 text-slate-900 outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20"
              placeholder="Kategorie"
              value={category}
              onInput={(event) => setCategory((event.currentTarget as HTMLInputElement).value)}
              maxLength={40}
              required
            />
            <button
              class="rounded-lg bg-brand px-5 py-2.5 font-semibold text-white transition hover:bg-brand-dark focus:outline-none focus:ring-2 focus:ring-brand focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
              type="submit"
              disabled={isSaving}
            >
              {isSaving ? 'Wird gespeichert …' : 'Hinzufügen'}
            </button>
          </form>
        </section>

        <section aria-labelledby="playlist-heading">
          <div class="mb-4 flex items-baseline justify-between gap-3">
            <h2 id="playlist-heading" class="text-xl font-bold text-slate-900">Deine Songs</h2>
            {!isLoading && <span class="text-sm text-slate-500">{items.length} Einträge</span>}
          </div>

          {isLoading ? (
            <p class="rounded-xl border border-slate-200 bg-white p-6 text-center text-slate-600">Playlist wird geladen …</p>
          ) : items.length === 0 ? (
            <p class="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-600">
              Deine Playlist ist noch leer. Füge oben deinen ersten Song hinzu!
            </p>
          ) : (
            <ul class="space-y-3">
              {items.map((item) => (
                <li key={item.id} class="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:gap-4">
                  <input
                    class="size-5 shrink-0 accent-brand"
                    type="checkbox"
                    checked={item.done}
                    onChange={() => toggle(item)}
                    aria-label={`${item.done ? 'Als offen markieren' : 'Als erledigt markieren'}: ${item.title}`}
                  />
                  <div class="min-w-0 flex-1">
                    <span class="inline-block rounded-full bg-violet-50 px-2.5 py-1 text-xs font-semibold text-brand">
                      {item.category}
                    </span>
                    <h3 class={item.done ? 'mt-1 break-words font-semibold text-slate-500 line-through' : 'mt-1 break-words font-semibold text-slate-900'}>
                      {item.title}
                    </h3>
                    {item.note && <p class="mt-1 text-sm text-slate-600">{item.note}</p>}
                  </div>
                  <button
                    class="shrink-0 rounded-lg px-2 py-1.5 text-sm font-medium text-red-700 transition hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-300"
                    type="button"
                    onClick={() => remove(item)}
                    aria-label={`Löschen: ${item.title}`}
                  >
                    Löschen
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  )
}

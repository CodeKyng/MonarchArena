import {ArenaDialog} from "@/components/ArenaDialog"
import { NamedActivity } from "@/components/TournamentLink"
import {
  useState,
  type FormEvent,
  type ReactNode,
} from "react"
export function Badge({ v }: { v: string }) {
  return (
    <span
      className="ad-badge"
      data-tone={
        /Ban|Suspend|Reject|Cancel/.test(v)
          ? "bad"
          : /Pending|Open/.test(v)
            ? "wait"
            : /Paid|Approved|Active|Live|Resolved/.test(v)
              ? "ok"
              : "neutral"
      }
    >
      {v}
    </span>
  )
}
export function Grid({ items }: { items: [string, ReactNode][] }) {
  return (
    <div className="ad-stats">
      {items.map(([k, v]) => (
        <article key={k}>
          <small>{k}</small>
          <strong>{v}</strong>
        </article>
      ))}
    </div>
  )
}
export function Table({
  heads,
  rows,
}: {
  heads: string[]
  rows: ReactNode[][]
}) {
  return (
    <div className="ad-table">
      <table>
        <thead>
          <tr>
            {heads.map((h) => (
              <th key={h}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {r.map((c, j) => (
                <td key={j}>{c}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {!rows.length && <p>No records match this view.</p>}
    </div>
  )
}
export function Filter({
  options,
  value,
  set,
}: {
  options: string[]
  value: string
  set: (v: string) => void
}) {
  return (
    <div className="ad-tabs">
      {options.map((o) => (
        <button key={o} aria-pressed={value === o} onClick={() => set(o)}>
          {o}
        </button>
      ))}
    </div>
  )
}
export function Select({
  label,
  options,
  value,
  set,
}: {
  label: string
  options: string[]
  value: string
  set: (v: string) => void
}) {
  return (
    <select
      aria-label={label}
      value={value}
      onChange={(e) => set(e.target.value)}
    >
      {options.map((o) => (
        <option key={o}>{o}</option>
      ))}
    </select>
  )
}
export type Field = {
  name: string
  label: string
  type?: string
  placeholder?: string
  options?: string[]
  value?: string | number
  min?: number
  max?: number
}
export type Prompt = {
  title: string
  body?: ReactNode
  fields?: Field[]
  button?: string
  danger?: boolean
  submit?: (v: Record<string, string>) => string | void
}
export type Ask = (p: Prompt) => void
export function Dialog({
  prompt,
  close,
}: {
  prompt: Prompt
  close: () => void
}) {
  const [error, setError] = useState("")
function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const values = Object.fromEntries(new FormData(e.currentTarget)) as Record<
      string,
      string
    >
    for (const k in values) {
      values[k] = values[k].trim()
      if (!values[k]) {
        setError("Complete each field.")
        return
      }
    }
    const err = prompt.submit?.(values)
    if (err) setError(err)
    else close()
  }
  return (
    <ArenaDialog title={<NamedActivity text={prompt.title}/>} close={close}><form onSubmit={submit}>
        {prompt.body}
        {prompt.fields?.map((f) => (
          <label key={f.name}>
            {f.label}
            {f.options ? (
              <select name={f.name} defaultValue={f.value ?? (f.placeholder ? "" : undefined)} required>
                {f.placeholder && <option value="" disabled>{f.placeholder}</option>}
                {f.options.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            ) : f.type === "textarea" ? (
              <textarea name={f.name} defaultValue={f.value} required />
            ) : (
              <input
                name={f.name}
                defaultValue={f.value}
                type={f.type || "text"}
                min={f.min}
                max={f.max}
                required
              />
            )}
          </label>
        ))}
        {error && <p role="alert">{error}</p>}
        <div className="ad-actions">
          <button type="button" onClick={close}>
            {prompt.submit ? "Cancel" : "Close"}
          </button>
          {prompt.submit && (
            <button className={prompt.danger ? "danger" : "primary"}>
              {prompt.button || "Confirm"}
            </button>
          )}
        </div>
      </form>
    </ArenaDialog>
  )
}


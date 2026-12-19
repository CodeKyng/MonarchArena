import { useSession } from "@/lib/session"
import { useDocument } from "@/lib/firestore"
import { useState, type FormEvent } from "react"
import { Award, Banknote, Clock3, Landmark, Wallet } from "lucide-react"
import { ArenaDialog } from "@/components/ArenaDialog"
import { TournamentLink } from "@/components/TournamentLink"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import type { Props } from "./dashboard-parts"
import { money, type Tx } from "./data"
import "./wallet.css"

type Action = "Add Bank" | "Add USDT Wallet"

export function WalletPage({ p, edit, notify }: Props) {
  const [action, setAction] = useState<Action | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const [network, setNetwork] = useState("TRON")
  const wallet = useDocument<{ balance: number; tx: Tx[] }>(
    "arenaWallets/" + useSession()!.uid
  )
  const transactions = wallet.value?.tx ?? []
  const earnings = transactions.reduce(
    (sum, t) => sum + (t.type === "Win" && t.status === "Paid" ? t.amount : 0),
    0
  )
  const pending = transactions.reduce(
    (sum, t) =>
      sum - (t.type === "Withdrawal" && t.status === "Pending" ? t.amount : 0),
    0
  )
  const metrics = [
    { label: "Recorded earnings", amount: earnings, icon: Award },
    {
      label: "Entry fees spent",
      amount: transactions
        .filter((t) => t.type === "Entry Fee")
        .reduce((n, t) => n + Math.abs(t.amount), 0),
      icon: Banknote,
    },
    { label: "Pending payouts", amount: pending, icon: Clock3 },
  ]
  function open(next: Action) {
    setError("")
    setNetwork("TRON")
    setAction(next)
  }
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (busy || !action) return
    setError("")
    const fields = new FormData(e.currentTarget)
    const field = (name: string) => String(fields.get(name) ?? "").trim()
    const method =
      action === "Add Bank"
        ? `Bank Transfer · ${field("bank")} · •••• ${field("last4")}`
        : `USDT Wallet · ${network} · ${field("address")}`
    if (p.methods.includes(method))
      return setError("This payout method is already saved.")
    const changes = { methods: [...p.methods, method] }
    setBusy(true)
    try {
      if (await edit(changes)) {
        setAction(null)
        notify("Payout method saved.")
      } else setError("Could not save. Review your wallet and try again.")
    } finally {
      setBusy(false)
    }
  }
  return (
    <section className="arena-wallet">
      <h1>Wallet &amp; Payouts</h1>
      <div className="wallet-board">
        <Card className="wallet-balance">
          <CardHeader>
            <CardTitle>
              <Wallet /> Available balance
            </CardTitle>
          </CardHeader>
          <CardContent>
            <strong>
              {wallet.loading
                ? "Loading…"
                : wallet.error
                  ? "Unavailable"
                  : money(wallet.value?.balance ?? 0)}
            </strong>
            <div className="wallet-actions">
              <p>
                Deposits and withdrawals are unavailable until a payment
                provider is connected.
              </p>
            </div>
          </CardContent>
        </Card>
        <div className="wallet-metrics">
          {metrics.map(({ label, amount, icon: Icon }) => (
            <Card key={label}>
              <CardContent>
                <Icon aria-hidden="true" />
                <div>
                  <span>{label}</span>
                  <b>{money(amount)}</b>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>
            <Landmark /> Payout methods
          </CardTitle>
        </CardHeader>
        <CardContent>
          {p.methods.length ? (
            <ul className="wallet-methods">
              {p.methods.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          ) : (
            <p>No payout methods saved.</p>
          )}
          <div className="wallet-actions">
            <Button variant="outline" onClick={() => open("Add Bank")}>
              Add Bank
            </Button>
            <Button variant="outline" onClick={() => open("Add USDT Wallet")}>
              Add USDT Wallet
            </Button>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Transaction history</CardTitle>
        </CardHeader>
        <CardContent>
          {transactions.length ? (
            <Table aria-label="Transaction history">
              <TableHeader>
                <TableRow>
                  {[
                    "Date",
                    "Type",
                    "Tournament or method",
                    "Amount",
                    "Status",
                  ].map((label) => (
                    <TableHead scope="col" key={label}>
                      {label}
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {transactions.map((t, i) => (
                  <TableRow key={i}>
                    <TableCell>{t.date}</TableCell>
                    <TableCell>{t.type}</TableCell>
                    <TableCell className="wallet-reference">
                      {["Win", "Entry Fee", "Refund"].includes(t.type) ? (
                        <TournamentLink name={t.event} />
                      ) : (
                        t.event
                      )}
                    </TableCell>
                    <TableCell className="wallet-amount">
                      {t.amount < 0 ? "−" : "+"}
                      {money(Math.abs(t.amount))}
                    </TableCell>
                    <TableCell>
                      <span className="wallet-status" data-status={t.status}>
                        {t.status}
                      </span>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <p>No transactions yet.</p>
          )}
        </CardContent>
      </Card>
      {action && (
        <ArenaDialog
          title={action}
          close={() => {
            if (!busy) setAction(null)
          }}
        >
          <form key={action} onSubmit={submit}>
            {action === "Add Bank" ? (
              <>
                <label>
                  Bank name
                  <Input name="bank" required maxLength={60} />
                </label>
                <label>
                  Account ending in
                  <Input
                    name="last4"
                    inputMode="numeric"
                    pattern="[0-9]{4}"
                    maxLength={4}
                    placeholder="Last four digits"
                    required
                  />
                </label>
              </>
            ) : (
              <>
                <label>
                  Network
                  <select
                    value={network}
                    onChange={(e) => setNetwork(e.target.value)}
                  >
                    <option>TRON</option>
                    <option>Ethereum</option>
                  </select>
                </label>
                <label>
                  Wallet address
                  <Input
                    name="address"
                    required
                    pattern={
                      network === "TRON"
                        ? "T[1-9A-HJ-NP-Za-km-z]{33}"
                        : "0x[0-9A-Fa-f]{40}"
                    }
                    title={`Enter a ${network} wallet address`}
                  />
                </label>
              </>
            )}
            {error && <p role="alert">{error}</p>}
            <div className="db-line">
              <Button type="submit" disabled={busy}>
                {busy ? "Saving…" : "Save method"}
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={busy}
                onClick={() => setAction(null)}
              >
                Cancel
              </Button>
            </div>
          </form>
        </ArenaDialog>
      )}
    </section>
  )
}

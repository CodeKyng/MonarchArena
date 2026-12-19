import { useState, type FormEvent } from "react"
import { useNavigate } from "react-router"
import { sendPasswordResetEmail, signOut } from "@firebase/auth"
import { Bell, CircleHelp, KeyRound, LogOut, MessageSquare } from "lucide-react"
import { auth } from "@/lib/firebase"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import type { Props } from "./dashboard-parts"
import { initial } from "./data"
import "./support.css"

const questions = [
  [
    "How do I join a tournament?",
    "Open Browse Tournaments, check the entry fee and available slots, then select Register. Your registered events appear in My Matches.",
  ],
  [
    "How do I get paid?",
    "Open Wallet & Payouts to view recorded winnings, add a payout method, and request a withdrawal. The current wallet records preview transactions.",
  ],
  [
    "How do I report cheating?",
    "Include the tournament, opponent’s gamer tag, match time, and a link to any evidence in your ticket.",
  ],
  [
    "Can I host my own tournament?",
    "Open Host Center and select Create Tournament. Choose a game and prize format, set the player limit and start time, and publish your rules.",
  ],
  [
    "Do I need a wallet?",
    "Check the tournament’s entry requirements. A USDT wallet is one of the payout methods available in Wallet & Payouts.",
  ],
]
const preferences = ["Match reminders", "Payout alerts", "New tournaments"]

export function SupportPage({ p, edit, notify }: Props) {
  const nav = useNavigate()
  const [savingTicket, setSavingTicket] = useState(false)
  const [ticketMessage, setTicketMessage] = useState("")
  const [savingPrefs, setSavingPrefs] = useState(false)
  const [accountAction, setAccountAction] = useState<"reset" | "logout" | null>(
    null
  )

  async function submitTicket(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (savingTicket) return
    const form = e.currentTarget
    const fields = new FormData(form)
    const subject = String(fields.get("subject") ?? "").trim()
    const message = String(fields.get("message") ?? "").trim()
    if (!subject || !message) {
      setTicketMessage("Enter a subject and a message.")
      return
    }
    setSavingTicket(true)
    setTicketMessage("")
    try {
      if (await edit({ tickets: [...p.tickets, subject + " — " + message] })) {
        form.reset()
        setTicketMessage("Ticket saved to your workspace.")
      } else
        setTicketMessage(
          "Could not save this ticket. Your draft is still here."
        )
    } finally {
      setSavingTicket(false)
    }
  }

  async function updatePreference(index: number, checked: boolean) {
    if (savingPrefs) return
    setSavingPrefs(true)
    try {
      const prefs = preferences.map((_, i) =>
        i === index ? checked : (p.prefs[i] ?? initial.prefs[i])
      )
      if (await edit({ prefs })) notify("Notification preference saved.")
    } finally {
      setSavingPrefs(false)
    }
  }

  async function account(action: "reset" | "logout") {
    if (!auth?.currentUser || accountAction) return
    setAccountAction(action)
    try {
      if (action === "reset") {
        if (!auth.currentUser.email) {
          notify("This account has no email address for password reset.")
          return
        }
        await sendPasswordResetEmail(auth, auth.currentUser.email)
        notify("Password reset email sent. Check your inbox.")
      } else {
        await signOut(auth)
        nav("/", { replace: true })
      }
    } catch {
      notify(
        action === "reset"
          ? "Could not send the password reset email. Please try again."
          : "Could not log out. Please try again."
      )
    } finally {
      setAccountAction(null)
    }
  }

  return (
    <section className="arena-support">
      <h1>Support &amp; Settings</h1>
      <div className="support-grid">
        <Card>
          <CardHeader>
            <CardTitle>
              <CircleHelp aria-hidden="true" />
              Frequently asked questions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Accordion>
              {questions.map(([question, answer]) => (
                <AccordionItem key={question} value={question}>
                  <AccordionTrigger>{question}</AccordionTrigger>
                  <AccordionContent>{answer}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>
              <MessageSquare aria-hidden="true" />
              Support ticket
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={submitTicket} className="support-form">
              <label>
                Subject
                <Input
                  name="subject"
                  required
                  maxLength={120}
                  placeholder="What do you need help with?"
                  readOnly={savingTicket}
                />
              </label>
              <label>
                Message
                <Textarea
                  name="message"
                  required
                  maxLength={4000}
                  rows={4}
                  placeholder="Describe what happened"
                  readOnly={savingTicket}
                />
              </label>
              <small>Preview tickets are saved in your player workspace.</small>
              <Button disabled={savingTicket} type="submit">
                {savingTicket ? "Saving…" : "Submit ticket"}
              </Button>
              <span role="status">
                {ticketMessage ||
                  `${p.tickets.length} saved ticket${p.tickets.length === 1 ? "" : "s"}`}
              </span>
            </form>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>
              <Bell aria-hidden="true" />
              Notification preferences
            </CardTitle>
          </CardHeader>
          <CardContent>
            {preferences.map((name, i) => (
              <div className="support-pref" key={name}>
                <label htmlFor={"support-pref-" + i}>{name}</label>
                <Switch
                  id={"support-pref-" + i}
                  checked={p.prefs[i] ?? initial.prefs[i]}
                  disabled={savingPrefs}
                  onCheckedChange={(checked) =>
                    void updatePreference(i, checked)
                  }
                />
              </div>
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>
              <KeyRound aria-hidden="true" />
              Account
            </CardTitle>
          </CardHeader>
          <CardContent className="support-account">
            <p>
              Change your password using a reset link sent to your account
              email.
            </p>
            <div>
              <Button
                variant="outline"
                disabled={!!accountAction}
                onClick={() => account("reset")}
              >
                {accountAction === "reset"
                  ? "Sending email…"
                  : "Change Password"}
              </Button>
              <Button
                variant="outline"
                disabled={!!accountAction}
                onClick={() => account("logout")}
              >
                <LogOut />
                {accountAction === "logout" ? "Logging out…" : "Log Out"}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  )
}

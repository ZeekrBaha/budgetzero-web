import { PageHeader } from "@/shared/ui/PageHeader";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import { Label } from "@/shared/ui/label";
import { Textarea } from "@/shared/ui/Textarea";
import { Badge } from "@/shared/ui/Badge";
import { AmountDisplay } from "@/shared/ui/AmountDisplay";
import { Spinner } from "@/shared/ui/Spinner";
import { EmptyState } from "@/shared/ui/EmptyState";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/ui/card";
import { Skeleton } from "@/shared/ui/skeleton";
import { CreditCard } from "lucide-react";

// ── Section wrapper ────────────────────────────────────────────────────────────
function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mb-10">
      <h2 className="mb-4 border-b border-border pb-2 text-lg font-semibold text-foreground">
        {title}
      </h2>
      {children}
    </section>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="mb-3 flex flex-wrap items-center gap-3">
      <span className="w-32 shrink-0 text-xs text-muted-foreground">{label}</span>
      {children}
    </div>
  );
}

// ── Color swatch ───────────────────────────────────────────────────────────────
function Swatch({ token, bg, text }: { token: string; bg: string; text?: string }) {
  return (
    <div className="flex flex-col gap-1">
      <div
        className={`h-12 w-24 rounded-lg border border-border ${bg}`}
        style={bg.startsWith("bg-[") ? undefined : undefined}
      />
      <span className="text-xs text-muted-foreground">{token}</span>
      {text && <span className="text-xs text-muted-foreground">{text}</span>}
    </div>
  );
}

// ── Semantic color swatches ────────────────────────────────────────────────────
const COLOR_TOKENS = [
  { token: "background", css: "bg-background" },
  { token: "card", css: "bg-card" },
  { token: "muted", css: "bg-muted" },
  { token: "primary", css: "bg-primary" },
  { token: "destructive", css: "bg-destructive" },
  { token: "border", css: "bg-border" },
  { token: "input", css: "bg-input" },
  { token: "green-600", css: "bg-green-600" },
  { token: "yellow-500", css: "bg-yellow-500" },
];

export function DesignSystemPage() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-6">
      <PageHeader
        title="Design System"
        description="Reference for all BudgetZero UI components. Add new components here before using them in pages."
      />

      {/* ── Colors ─────────────────────────────────────────────────────────── */}
      <Section title="Colors & Tokens">
        <div className="flex flex-wrap gap-4">
          {COLOR_TOKENS.map(({ token, css }) => (
            <Swatch key={token} token={token} bg={css} />
          ))}
        </div>
        <p className="mt-3 text-xs text-muted-foreground">
          All tokens defined in <code>src/index.css</code> as CSS custom properties (–background,
          –primary, etc.) and consumed by Tailwind utilities.
        </p>
      </Section>

      {/* ── Typography ─────────────────────────────────────────────────────── */}
      <Section title="Typography">
        <div className="space-y-2">
          <p className="text-2xl font-bold tracking-tight">Heading 1 — 2xl bold</p>
          <p className="text-xl font-semibold">Heading 2 — xl semibold</p>
          <p className="text-lg font-semibold">Heading 3 — lg semibold</p>
          <p className="text-base font-medium">Body — base medium</p>
          <p className="text-sm text-muted-foreground">Caption — sm muted</p>
          <p className="text-xs uppercase tracking-wide text-muted-foreground">
            Label — xs uppercase
          </p>
          <p className="font-mono text-sm">Monospace — tabular-nums for amounts</p>
        </div>
      </Section>

      {/* ── Buttons ─────────────────────────────────────────────────────────── */}
      <Section title="Buttons">
        <Row label="default">
          <Button>Save</Button>
          <Button disabled>Disabled</Button>
        </Row>
        <Row label="secondary">
          <Button variant="secondary">Cancel</Button>
        </Row>
        <Row label="outline">
          <Button variant="outline">Add Category</Button>
        </Row>
        <Row label="ghost">
          <Button variant="ghost">Close</Button>
        </Row>
        <Row label="destructive">
          <Button variant="destructive">Delete</Button>
        </Row>
        <Row label="sizes">
          <Button size="sm">Small</Button>
          <Button size="default">Default</Button>
          <Button size="lg">Large</Button>
        </Row>
      </Section>

      {/* ── Forms ───────────────────────────────────────────────────────────── */}
      <Section title="Input Fields & Forms">
        <Row label="text input">
          <div className="flex w-64 flex-col gap-1.5">
            <Label htmlFor="ds-input">Category name</Label>
            <Input id="ds-input" placeholder="e.g. Groceries" />
          </div>
        </Row>
        <Row label="number input">
          <div className="flex w-48 flex-col gap-1.5">
            <Label htmlFor="ds-amount">Amount</Label>
            <Input id="ds-amount" type="number" placeholder="0.00" step="0.01" />
          </div>
        </Row>
        <Row label="textarea">
          <div className="flex w-64 flex-col gap-1.5">
            <Label htmlFor="ds-notes">Notes</Label>
            <Textarea id="ds-notes" placeholder="Optional notes…" rows={3} />
          </div>
        </Row>
        <Row label="disabled">
          <Input placeholder="Read only" disabled />
        </Row>
      </Section>

      {/* ── Cards ───────────────────────────────────────────────────────────── */}
      <Section title="Cards & Containers">
        <div className="grid gap-4 sm:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Ready to Assign</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">$1,250.00</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Net Income</CardTitle>
            </CardHeader>
            <CardContent>
              <AmountDisplay amount={-320} />
            </CardContent>
          </Card>
        </div>
      </Section>

      {/* ── Badges ─────────────────────────────────────────────────────────── */}
      <Section title="Badges">
        <Row label="variants">
          <Badge variant="default">Default</Badge>
          <Badge variant="success">Met</Badge>
          <Badge variant="warning">Underfunded</Badge>
          <Badge variant="destructive">Overspent</Badge>
          <Badge variant="muted">No target</Badge>
        </Row>
        <Row label="use case">
          <Badge variant="success">Target met</Badge>
          <Badge variant="warning">$50 needed</Badge>
          <Badge variant="muted">No target set</Badge>
        </Row>
      </Section>

      {/* ── AmountDisplay ──────────────────────────────────────────────────── */}
      <Section title="Amount Display">
        <Row label="positive">
          <AmountDisplay amount={1500} />
        </Row>
        <Row label="negative">
          <AmountDisplay amount={-320.5} />
        </Row>
        <Row label="zero">
          <AmountDisplay amount={0} />
        </Row>
        <Row label="uncolored">
          <AmountDisplay amount={-100} colored={false} />
        </Row>
        <Row label="with prefix">
          <AmountDisplay amount={2800} prefix="Ready: " />
        </Row>
      </Section>

      {/* ── Loading states ─────────────────────────────────────────────────── */}
      <Section title="Loading & Skeleton States">
        <Row label="spinner">
          <Spinner size="sm" />
          <Spinner size="md" />
          <Spinner size="lg" />
        </Row>
        <Row label="skeleton">
          <div className="space-y-2">
            <Skeleton className="h-4 w-48" />
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-4 w-40" />
          </div>
        </Row>
      </Section>

      {/* ── Empty states ───────────────────────────────────────────────────── */}
      <Section title="Empty States">
        <div className="rounded-lg ring-1 ring-border">
          <EmptyState
            icon={<CreditCard size={32} />}
            title="No accounts connected"
            description="Connect a bank account to auto-import transactions."
            action={<Button variant="outline">Connect Account</Button>}
          />
        </div>
      </Section>
    </div>
  );
}

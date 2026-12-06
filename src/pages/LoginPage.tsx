import { useState, type FormEvent } from "react";
import { LockKeyhole, Mail } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { getErrorMessage } from "@/lib/errors";
import { supabase } from "@/lib/supabase";

function friendlyAuthError(message: string): string {
  const normalized = message.toLowerCase();

  if (normalized.includes("invalid login credentials")) {
    return "Incorrect email or password. Please try again.";
  }
  if (normalized.includes("email not confirmed")) {
    return "This account has not been confirmed yet. Ask your manager to confirm it in Supabase.";
  }
  if (
    normalized.includes("too many requests") ||
    normalized.includes("rate limit")
  ) {
    return "Too many sign-in attempts. Please wait a moment and try again.";
  }

  return message || "We could not sign you in. Please try again.";
}

export function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;

    setError(null);

    if (!email.trim() || !password) {
      setError("Enter your email and password to continue.");
      return;
    }

    setSubmitting(true);

    try {
      const { error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (authError) {
        setError(friendlyAuthError(authError.message));
      }
    } catch (error) {
      setError(getErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-cream-50 px-4 py-10 sm:px-6">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -left-28 -top-28 h-80 w-80 rounded-full bg-caramel-100/70 blur-3xl" />
        <div className="absolute -bottom-36 -right-24 h-96 w-96 rounded-full bg-espresso-100/60 blur-3xl" />
        <div className="absolute left-1/2 top-0 h-px w-2/3 -translate-x-1/2 bg-gradient-to-r from-transparent via-caramel-300/60 to-transparent" />
      </div>

      <main className="relative w-full max-w-md animate-slide-up">
        <div className="rounded-3xl border border-espresso-100 bg-white/95 p-6 shadow-lift backdrop-blur sm:p-8">
          <div className="flex items-center gap-3">
            <img
              src="/logo.png"
              alt="J.Crescent Cafe & Eatery"
              className="h-12 w-12 shrink-0 rounded-2xl bg-espresso-900 object-contain p-1"
            />
            <div>
              <p className="font-display text-xl leading-none text-espresso-900">
                J.CRESCENT
              </p>
              <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-espresso-300">
                Cafe &amp; Eatery
              </p>
            </div>
          </div>

          <div className="mt-7">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-caramel-600">
              J.CRESCENT DASHBOARD
            </p>
            <h1 className="mt-2 font-display text-3xl leading-tight text-espresso-900">
              Sign in to Inventory
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-espresso-500">
              Use the account provided by your manager to open the shop
              workspace.
            </p>
          </div>

          <form className="mt-7 space-y-5" onSubmit={handleSubmit} noValidate>
            <div className="space-y-1.5">
              <label
                htmlFor="email"
                className="block text-xs font-semibold text-espresso-700"
              >
                Email address
              </label>
              <div className="relative">
                <Mail
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-espresso-300"
                  aria-hidden="true"
                />
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  autoFocus
                  placeholder="you@jcrescent.cafe"
                  className="pl-10"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  disabled={submitting}
                  invalid={Boolean(error)}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="password"
                className="block text-xs font-semibold text-espresso-700"
              >
                Password
              </label>
              <div className="relative">
                <LockKeyhole
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-espresso-300"
                  aria-hidden="true"
                />
                <Input
                  id="password"
                  type="password"
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  className="pl-10"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  disabled={submitting}
                  invalid={Boolean(error)}
                />
              </div>
            </div>

            {error ? (
              <div
                role="alert"
                aria-live="polite"
                className="rounded-xl border border-berry-300 bg-berry-50 px-3.5 py-2.5 text-xs font-medium leading-relaxed text-berry-700"
              >
                {error}
              </div>
            ) : null}

            <Button
              type="submit"
              size="lg"
              className="w-full"
              loading={submitting}
            >
              {submitting ? "Signing in…" : "Sign In"}
            </Button>
          </form>

          <div className="mt-6 border-t border-espresso-100 pt-5">
            <p className="text-center text-[11px] leading-relaxed text-espresso-300">
              Accounts are managed by the shop owner. Contact your manager if
              you need access.
            </p>
          </div>
        </div>

        <p className="mt-5 text-center text-[10px] font-semibold uppercase tracking-[0.16em] text-espresso-300">
          J.Crescent Cafe &amp; Eatery · Internal inventory
        </p>
      </main>
    </div>
  );
}

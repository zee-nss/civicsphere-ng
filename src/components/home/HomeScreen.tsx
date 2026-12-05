import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  ExternalLink,
  Languages,
  MapPin,
  Megaphone,
  MessageCircleQuestion,
  Receipt,
  SearchCheck,
  Settings,
  ShieldCheck,
  WifiOff,
} from "lucide-react";
import { useAppSettings } from "@/lib/app-settings";
import type { MessageKey } from "@/lib/i18n";
import teamLogo from "@/assets/nexus-safesphere-team-logo.png.asset.json";

const ACTIONS = [
  { to: "/ask", title: "askTitle", description: "homeAskDesc", icon: MessageCircleQuestion },
  { to: "/unit", title: "unitTitle", description: "homeUnitDesc", icon: MapPin },
  { to: "/report", title: "reportTitle", description: "homeReportDesc", icon: Megaphone },
  { to: "/rumours", title: "rumoursTitle", description: "homeRumoursDesc", icon: SearchCheck },
] as const satisfies readonly { to: string; title: MessageKey; description: MessageKey; icon: typeof MapPin }[];

export function HomeScreen() {
  const { t } = useAppSettings();

  return (
    <div className="space-y-8 pb-4 sm:space-y-10">
      <section aria-labelledby="home-title" className="relative isolate overflow-hidden rounded-3xl bg-primary text-primary-foreground">
        <div aria-hidden className="absolute -right-20 -top-24 -z-10 size-72 rounded-full border-[36px] border-primary-foreground/10" />
        <div aria-hidden className="absolute -bottom-28 left-1/3 -z-10 size-64 rounded-full border-[28px] border-primary-foreground/5" />
        <div className="grid gap-8 p-4 min-[380px]:p-6 sm:p-8 md:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)] md:items-center">
          <div>
            <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-primary-foreground/30 bg-primary-foreground/10 px-3 py-1.5 text-sm font-bold">
              <ShieldCheck aria-hidden className="size-4" />
              {t("homeEyebrow")}
            </p>
            <h1 id="home-title" className="wrap-anywhere font-display text-2xl font-extrabold leading-[1.08] tracking-tight min-[380px]:text-3xl sm:text-5xl">
              {t("homeTitle")}
              <span className="mt-1 block text-accent">{t("homeTitleAccent")}</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-primary-foreground/90">{t("homeIntro")}</p>
            <div className="mt-7 grid gap-3 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2">
              <Link to="/ask" className="flex min-h-14 items-center justify-center gap-2 rounded-xl bg-accent px-5 text-center text-lg font-bold text-accent-foreground transition-transform hover:-translate-y-0.5">
                <MessageCircleQuestion aria-hidden className="size-6 shrink-0" />
                {t("homePrimaryCta")}
              </Link>
              <Link to="/unit" className="flex min-h-14 items-center justify-center gap-2 rounded-xl border-2 border-primary-foreground/50 px-5 text-center text-lg font-bold text-primary-foreground transition-colors hover:bg-primary-foreground/10">
                <MapPin aria-hidden className="size-6 shrink-0" />
                {t("homeSecondaryCta")}
              </Link>
            </div>
          </div>

          <div className="rounded-2xl bg-background p-5 text-foreground shadow-xl">
            <div className="flex items-center gap-3">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground">
                <Languages aria-hidden className="size-6" />
              </span>
              <h2 className="text-xl font-bold">{t("homeStartTitle")}</h2>
            </div>
            <ol className="mt-5 space-y-4">
              {(["homeStepOne", "homeStepTwo", "homeStepThree"] as const).map((key, index) => (
                <li key={key} className="flex items-start gap-3">
                  <span aria-hidden className="flex size-7 shrink-0 items-center justify-center rounded-full bg-secondary text-sm font-bold text-secondary-foreground">{index + 1}</span>
                  <span className="pt-0.5 font-medium">{t(key)}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <ul aria-label={t("homeTrustTitle")} className="grid gap-3 sm:grid-cols-3">
        {([
          { key: "homeTrustNonpartisan", icon: CheckCircle2 },
          { key: "homeTrustOffline", icon: WifiOff },
          { key: "homeTrustAccessible", icon: Languages },
        ] satisfies readonly { key: MessageKey; icon: typeof CheckCircle2 }[]).map(({ key, icon: Icon }) => (
          <li key={key} className="flex min-h-14 items-center gap-3 rounded-xl bg-secondary px-4 py-3 font-semibold text-secondary-foreground">
            <Icon aria-hidden className="size-5 shrink-0" />
            {t(key)}
          </li>
        ))}
      </ul>

      <section aria-labelledby="explore-title">
        <div className="mb-5">
          <p className="text-sm font-bold uppercase tracking-widest text-primary">{t("appName")}</p>
          <h2 id="explore-title" className="mt-1 font-display text-3xl font-bold tracking-tight">{t("homeExploreTitle")}</h2>
          <p className="mt-2 text-lg text-muted-foreground">{t("homeExploreIntro")}</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {ACTIONS.map(({ to, title, description, icon: Icon }) => (
            <Link key={to} to={to} className="group flex min-h-44 flex-col rounded-2xl border-2 border-border bg-card p-5 transition-colors hover:border-primary hover:bg-secondary/40">
              <div className="flex items-start justify-between gap-4">
                <span className="flex size-12 items-center justify-center rounded-xl bg-secondary text-secondary-foreground">
                  <Icon aria-hidden className="size-6" />
                </span>
                <ArrowRight aria-hidden className="size-6 text-primary transition-transform group-hover:translate-x-1" />
              </div>
              <h3 className="mt-4 text-xl font-bold">{t(title)}</h3>
              <p className="mt-1 text-muted-foreground">{t(description)}</p>
            </Link>
          ))}
        </div>
        <Link to="/reviewer" className="group mt-4 flex min-h-20 items-center gap-4 rounded-2xl border-2 border-border bg-muted p-5 transition-colors hover:border-primary">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-background text-primary">
            <ClipboardCheck aria-hidden className="size-6" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-xl font-bold">{t("reviewerTitle")}</span>
            <span className="mt-1 block text-muted-foreground">{t("homeReviewerDesc")}</span>
          </span>
          <ArrowRight aria-hidden className="size-6 shrink-0 text-primary transition-transform group-hover:translate-x-1" />
        </Link>
      </section>

      <nav aria-label={t("homeMoreNav")} className="grid gap-3 sm:grid-cols-2">
        <Link to="/receipts" className="flex min-h-14 items-center gap-3 rounded-xl border-2 border-border bg-card px-4 font-semibold transition-colors hover:border-primary">
          <Receipt aria-hidden className="size-6 text-primary" />
          <span className="flex-1">{t("viewReceipts")}</span>
          <ArrowRight aria-hidden className="size-5 text-primary" />
        </Link>
        <Link to="/settings" className="flex min-h-14 items-center gap-3 rounded-xl border-2 border-border bg-card px-4 font-semibold transition-colors hover:border-primary">
          <Settings aria-hidden className="size-6 text-primary" />
          <span className="flex-1">{t("homeSettingsCta")}</span>
          <ArrowRight aria-hidden className="size-5 text-primary" />
        </Link>
      </nav>

      <section aria-labelledby="official-title" className="rounded-2xl border-2 border-border bg-muted p-5 sm:p-6">
        <h2 id="official-title" className="text-xl font-bold">{t("homeOfficialTitle")}</h2>
        <p className="mt-2 text-muted-foreground">{t("homeOfficialText")}</p>
        <a href="https://cvr.inecnigeria.org" target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex min-h-12 items-center gap-2 rounded-xl border-2 border-primary px-4 font-bold text-primary">
          {t("homeOfficialCta")}<ExternalLink aria-hidden className="size-5" />
        </a>
      </section>

      <section aria-labelledby="team-title" className="flex flex-col items-center gap-5 rounded-3xl border-2 border-border bg-card p-6 text-center sm:flex-row sm:text-left">
        <img src={teamLogo.url} alt={t("teamLogoAlt")} width={1032} height={378} className="w-56 max-w-full shrink-0" loading="lazy" />
        <div>
          <p className="text-sm font-bold uppercase tracking-widest text-primary">{t("homeTeamKicker")}</p>
          <h2 id="team-title" className="mt-1 font-display text-2xl font-bold">{t("teamName")}</h2>
          <p className="mt-2 text-muted-foreground">{t("homeTeamDescription")}</p>
        </div>
      </section>
    </div>
  );
}

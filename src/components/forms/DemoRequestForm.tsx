"use client";

import { useState, useRef, useEffect } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Loader2, AlertCircle, X } from "lucide-react";
import { ANALYTICS_EVENTS, trackEvent } from "@/lib/analytics";
import {
  isCompanyNameTooShort,
  isPersonNameTooShort,
} from "@/lib/form-field-limits";

interface FormErrors {
  name?: string;
  email?: string;
  company?: string;
  role?: string;
}

interface DemoRequestFormProps {
  onClose?: () => void;
  isModal?: boolean;
}

export function DemoRequestForm({ onClose, isModal }: DemoRequestFormProps) {
  const t = useTranslations("demoForm");
  const locale = useLocale();
  const [status, setStatus] = useState<
    "idle" | "submitting" | "success" | "error"
  >("idle");
  const [acknowledged, setAcknowledged] = useState(true);
  const [errors, setErrors] = useState<FormErrors>({});
  const [errorMessage, setErrorMessage] = useState("");
  const formRef = useRef<HTMLFormElement>(null);
  const successCloseRef = useRef<HTMLButtonElement>(null);

  // Modal success view replaces the form — put focus on Close so Tab stays inside.
  useEffect(() => {
    if (status === "success") {
      successCloseRef.current?.focus();
    }
  }, [status]);

  // Stable keys as values so the CRM/email payload is locale-independent;
  // labels come from messages/en.json + messages/fr.json (ICP roles).
  const roles = Object.entries(t.raw("roles") as Record<string, string>);

  function validateField(
    field: keyof FormErrors,
    value: string
  ): string | undefined {
    const trimmed = value.trim();
    switch (field) {
      case "name":
        if (!trimmed) return t("errors.nameRequired");
        // LNAW-158 follow-up — reject single-character / tiny names.
        if (isPersonNameTooShort(trimmed)) return t("errors.nameTooShort");
        return undefined;
      case "email":
        if (!trimmed) return t("errors.emailRequired");
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
          return t("errors.emailInvalid");
        }
        return undefined;
      case "company":
        if (!trimmed) return t("errors.companyRequired");
        if (isCompanyNameTooShort(trimmed)) return t("errors.companyTooShort");
        return undefined;
      case "role":
        return trimmed ? undefined : t("errors.roleRequired");
      default:
        return undefined;
    }
  }

  function validate(form: FormData): FormErrors {
    const errs: FormErrors = {};
    const nameErr = validateField("name", String(form.get("name") ?? ""));
    if (nameErr) errs.name = nameErr;
    const emailErr = validateField("email", String(form.get("email") ?? ""));
    if (emailErr) errs.email = emailErr;
    const companyErr = validateField(
      "company",
      String(form.get("company") ?? "")
    );
    if (companyErr) errs.company = companyErr;
    const roleErr = validateField("role", String(form.get("role") ?? ""));
    if (roleErr) errs.role = roleErr;
    return errs;
  }

  /** LNAW-158 — clear a field error as soon as its value becomes valid. */
  function handleFieldChange(field: keyof FormErrors, value: string) {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      const message = validateField(field, value);
      if (message) next[field] = message;
      else delete next[field];
      return next;
    });
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);

    // Honeypot check — bots fill this in
    if (formData.get("website")) return;

    const errs = validate(formData);
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setStatus("submitting");
    setErrorMessage("");

    try {
      const res = await fetch("/api/demo-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.get("name"),
          email: formData.get("email"),
          company: formData.get("company"),
          role: formData.get("role"),
          message: formData.get("message"),
          locale,
        }),
      });

      if (!res.ok) {
        // Never surface raw API English strings in the UI — keep locale copy.
        // 429 (our own rate limit) gets an explicit "too many requests" line.
        throw new Error(
          res.status === 429 ? t("errors.rateLimited") : t("errors.generic")
        );
      }

      const data = (await res.json().catch(() => ({}))) as {
        acknowledged?: boolean;
      };
      // Soft-fail ack still counts as success (lead already in inbox).
      setAcknowledged(data.acknowledged !== false);
      setStatus("success");
      trackEvent(ANALYTICS_EVENTS.demoRequest, {
        role: String(formData.get("role") || ""),
      });
    } catch (err) {
      setStatus("error");
      setErrorMessage(err instanceof Error ? err.message : t("errors.generic"));
    }
  }

  if (status === "success") {
    return (
      <div className="flex flex-col items-center px-6 py-12 text-center">
        {isModal && onClose && (
          <button
            type="button"
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground absolute top-4 right-4 cursor-pointer p-1"
            aria-label={t("success.close")}
          >
            <X className="size-5" />
          </button>
        )}
        <div className="relative">
          <CheckCircle2 className="text-primary size-16" />
          <span className="absolute -top-1 -right-1 text-2xl">🎉</span>
        </div>
        <h3 className="text-h3 text-foreground mt-4">{t("success.heading")}</h3>
        <p className="text-muted-foreground mt-2 max-w-sm">
          {acknowledged
            ? t("success.descriptionWithEmail")
            : t("success.description")}
        </p>
        {onClose && (
          <Button
            ref={successCloseRef}
            onClick={onClose}
            className="mt-6"
            data-demo-success-close
          >
            {t("success.close")}
          </Button>
        )}
      </div>
    );
  }

  const inputClassName =
    "border-border bg-background ring-ring/10 focus:ring-primary/30 w-full rounded-none border px-3 py-2 text-sm shadow-none outline-none transition-colors focus:ring-2";

  return (
    <div className="relative">
      {isModal && onClose && (
        <button
          type="button"
          onClick={onClose}
          className="text-muted-foreground hover:text-foreground absolute top-0 right-0 cursor-pointer p-1"
          aria-label={t("success.close")}
        >
          <X className="size-5" />
        </button>
      )}
      <div className="mb-6">
        <h3 className="text-tile text-foreground">{t("heading")}</h3>
        <p className="text-muted-foreground mt-1 text-sm">{t("description")}</p>
      </div>

      {status === "error" && (
        <div className="border-destructive/30 bg-gray-10 text-destructive mb-4 flex items-center gap-2 rounded-none border px-4 py-3 text-sm">
          <AlertCircle className="size-4 shrink-0" />
          <span>{errorMessage || t("errors.generic")}</span>
        </div>
      )}

      <form
        ref={formRef}
        onSubmit={handleSubmit}
        className="space-y-4"
        noValidate
      >
        {/* Honeypot — hidden from real users */}
        <div className="absolute -left-[9999px]" aria-hidden="true">
          <label htmlFor="website">Website</label>
          <input
            type="text"
            id="website"
            name="website"
            tabIndex={-1}
            autoComplete="off"
          />
        </div>

        <div>
          <label
            htmlFor="demo-name"
            className="mb-1.5 block text-sm font-medium"
          >
            {t("nameLabel")}{" "}
            <span className="text-destructive">{t("required")}</span>
          </label>
          <input
            id="demo-name"
            name="name"
            type="text"
            placeholder={t("namePlaceholder")}
            className={inputClassName}
            aria-invalid={Boolean(errors.name)}
            onChange={(e) => handleFieldChange("name", e.target.value)}
          />
          {errors.name && (
            <p className="text-destructive mt-1 text-xs" role="alert">
              {errors.name}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="demo-email"
            className="mb-1.5 block text-sm font-medium"
          >
            {t("emailLabel")}{" "}
            <span className="text-destructive">{t("required")}</span>
          </label>
          <input
            id="demo-email"
            name="email"
            type="email"
            placeholder={t("emailPlaceholder")}
            className={inputClassName}
            aria-invalid={Boolean(errors.email)}
            onChange={(e) => handleFieldChange("email", e.target.value)}
          />
          {errors.email && (
            <p className="text-destructive mt-1 text-xs" role="alert">
              {errors.email}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="demo-company"
            className="mb-1.5 block text-sm font-medium"
          >
            {t("companyLabel")}{" "}
            <span className="text-destructive">{t("required")}</span>
          </label>
          <input
            id="demo-company"
            name="company"
            type="text"
            placeholder={t("companyPlaceholder")}
            className={inputClassName}
            aria-invalid={Boolean(errors.company)}
            onChange={(e) => handleFieldChange("company", e.target.value)}
          />
          {errors.company && (
            <p className="text-destructive mt-1 text-xs" role="alert">
              {errors.company}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="demo-role"
            className="mb-1.5 block text-sm font-medium"
          >
            {t("roleLabel")}{" "}
            <span className="text-destructive">{t("required")}</span>
          </label>
          <select
            id="demo-role"
            name="role"
            defaultValue=""
            className={inputClassName}
            aria-invalid={Boolean(errors.role)}
            onChange={(e) => handleFieldChange("role", e.target.value)}
          >
            <option value="" disabled>
              {t("rolePlaceholder")}
            </option>
            {roles.map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
          {errors.role && (
            <p className="text-destructive mt-1 text-xs" role="alert">
              {errors.role}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="demo-message"
            className="mb-1.5 block text-sm font-medium"
          >
            {t("messageLabel")}{" "}
            <span className="text-muted-foreground">
              {t("messageOptional")}
            </span>
          </label>
          <textarea
            id="demo-message"
            name="message"
            rows={3}
            placeholder={t("messagePlaceholder")}
            className={inputClassName}
          />
        </div>

        <Button
          type="submit"
          className="w-full"
          disabled={status === "submitting"}
        >
          {status === "submitting" ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              {t("submitting")}
            </>
          ) : status === "error" ? (
            t("tryAgain")
          ) : (
            t("submit")
          )}
        </Button>
      </form>
    </div>
  );
}

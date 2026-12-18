"use client";

import {
  useActionState,
  useEffect,
  useState
} from "react";

import {
  LoaderCircle,
  ShieldCheck,
  Smartphone,
  CreditCard
} from "lucide-react";

import {
  initiateDepositAction,
  type DepositState
} from "@/app/(player)/wallet/deposit/actions";

import styles from "./DepositClient.module.css";

const QUICK_AMOUNTS = [
  1_000,
  2_000,
  5_000,
  10_000
];

const INITIAL_STATE: DepositState = {
  success: false,
  message: "",
  checkoutUrl: null
};

function formatAmount(value: number): string {
  return new Intl.NumberFormat(
    "fr-FR"
  ).format(value);
}

const PAYMENT_METHODS = [
  { code: "wave", label: "Wave" },
  { code: "orange_money", label: "Orange Money" },
  { code: "mtn", label: "MTN MoMo" },
  { code: "moov", label: "Moov Money" },
  { code: "djamo", label: "Djamo" }
];

export default function DepositClient() {
  const [selectedAmount, setSelectedAmount] =
    useState<number>(QUICK_AMOUNTS[0]);
  const [customAmount, setCustomAmount] =
    useState<string>("");
  const [method, setMethod] =
    useState<string>("wave");

  const [state, formAction, isPending] =
    useActionState(
      initiateDepositAction,
      INITIAL_STATE
    );

  // Redirection vers la page de paiement Jèko.
  useEffect(() => {
    if (state.success && state.checkoutUrl) {
      window.location.href =
        state.checkoutUrl;
    }
  }, [state.success, state.checkoutUrl]);

  const effectiveAmount =
    customAmount.trim() !== ""
      ? Number(customAmount)
      : selectedAmount;

  function handleQuickAmount(
    amount: number
  ) {
    setSelectedAmount(amount);
    setCustomAmount("");
  }

  return (
    <form
      action={formAction}
      className={styles.form}
    >
      <fieldset className={styles.amounts}>
        <legend>
          Choisis un montant rapide
        </legend>

        <div className={styles.quickGrid}>
          {QUICK_AMOUNTS.map((amount) => {
            const isActive =
              customAmount.trim() === "" &&
              selectedAmount === amount;

            return (
              <button
                key={amount}
                type="button"
                className={
                  isActive
                    ? `${styles.quickButton} ${styles.quickButtonActive}`
                    : styles.quickButton
                }
                onClick={() =>
                  handleQuickAmount(amount)
                }
                disabled={isPending}
              >
                <strong>
                  {formatAmount(amount)}
                </strong>
                <span>FCFA</span>
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className={styles.customField}>
        <label htmlFor="custom-amount">
          Ou montant personnalisé
        </label>

        <div className={styles.customInputWrap}>
          <input
            id="custom-amount"
            type="number"
            min={500}
            max={500_000}
            step={500}
            inputMode="numeric"
            placeholder="Ex : 3 000"
            value={customAmount}
            onChange={(event) =>
              setCustomAmount(event.target.value)
            }
            disabled={isPending}
          />
          <span>FCFA</span>
        </div>

        <small>
          Montant multiple de 500 FCFA (minimum 500).
        </small>
      </div>

      {/* Choix du moyen de paiement (requis par Jèko). */}
      <div className={styles.field}>
        <label className={styles.label}>
          Moyen de paiement
        </label>
        <div className={styles.methodGrid}>
          {PAYMENT_METHODS.map((m) => (
            <button
              key={m.code}
              type="button"
              className={`${styles.methodChip} ${
                method === m.code
                  ? styles.methodChipActive
                  : ""
              }`}
              onClick={() => setMethod(m.code)}
            >
              {m.label}
            </button>
          ))}
        </div>
        <input
          type="hidden"
          name="method"
          value={method}
        />
      </div>

      {/* Montant réellement envoyé au serveur. */}
      <input
        type="hidden"
        name="amount"
        value={
          Number.isFinite(effectiveAmount)
            ? effectiveAmount
            : ""
        }
      />

      {state.message && (
        <div
          className={
            state.success
              ? "form-message form-message--success"
              : "form-message form-message--error"
          }
          role="alert"
        >
          {state.message}
        </div>
      )}

      <button
        type="submit"
        className="button"
        disabled={isPending}
      >
        {isPending ? (
          <>
            <LoaderCircle
              className={styles.spinner}
            />
            Redirection…
          </>
        ) : (
          <>
            Recharger
            {Number.isFinite(effectiveAmount) &&
            effectiveAmount > 0
              ? ` ${formatAmount(effectiveAmount)} FCFA`
              : ""}
          </>
        )}
      </button>

      <div className={styles.paymentInfo}>
        <ShieldCheck />
        <p>
          Paiement sécurisé via{" "}
          <strong>Jèko</strong>. Tu seras
          redirigé vers une page de paiement pour
          choisir ton moyen de paiement.
        </p>
      </div>

      <div className={styles.methods}>
        <span style={{ background: "#1DC3FF", color: "#041B29", borderColor: "rgba(255,255,255,0.3)" }}>
          <Smartphone /> Wave
        </span>
        <span style={{ background: "#FF6600", color: "#fff", borderColor: "rgba(255,255,255,0.25)" }}>
          Orange Money
        </span>
        <span style={{ background: "#FFCC00", color: "#0B1420", borderColor: "rgba(255,242,166,0.5)" }}>
          MTN MoMo
        </span>
        <span style={{ background: "#0099CC", color: "#fff", borderColor: "rgba(255,255,255,0.25)" }}>
          Moov Money
        </span>
        <span style={{ background: "#3d6bff", color: "#fff", borderColor: "rgba(255,255,255,0.25)" }}>
          <CreditCard /> Carte
        </span>
      </div>
    </form>
  );
}

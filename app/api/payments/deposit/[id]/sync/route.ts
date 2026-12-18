import { NextResponse } from "next/server";

import { getPaymentRequest } from "@/lib/payments/jeko-client";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

// Filet de sécurité : quand le joueur revient sur la page de retour après
// paiement, le client interroge cette route. Si le dépôt est encore
// PENDING/PROCESSING (webhook Jèko en retard), on interroge Jèko pour
// vérifier que le paiement a RÉELLEMENT abouti — et on ne crédite que
// sur confirmation du prestataire. Le webhook signé reste la source
// principale.
// 🔒 SÉCURITÉ : ne JAMAIS créditer sans preuve de paiement chez Jèko
// (l'ancienne version créditait sans vérifier = faille d'argent gratuit).

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: depositId } = await params;

  if (!depositId || !UUID_REGEX.test(depositId)) {
    return NextResponse.json(
      { success: false, deposit: null },
      { status: 400 }
    );
  }

  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      { success: false, message: "Non authentifié." },
      { status: 401 }
    );
  }

  const { data: deposit } = await supabase
    .from("deposits")
    .select("id, status, amount")
    .eq("id", depositId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (!deposit) {
    return NextResponse.json(
      { success: false, deposit: null },
      { status: 404 }
    );
  }

  if (
    deposit.status === "PENDING" ||
    deposit.status === "PROCESSING"
  ) {
    const admin = createAdminClient();

    // 🔒 On demande à Jèko si le paiement a abouti.
    // Aucune confirmation → aucun crédit (fail-safe).
    const { data: fullDeposit } = await admin
      .from("deposits")
      .select(
        "id, status, amount, geniuspay_reference"
      )
      .eq("id", depositId)
      .maybeSingle();

    let paid = false;

    if (fullDeposit?.geniuspay_reference) {
      try {
        const payment = await getPaymentRequest(
          fullDeposit.geniuspay_reference
        );

        const paymentStatus = String(
          payment?.status ?? ""
        ).toLowerCase();

        paid =
          paymentStatus === "success" ||
          paymentStatus === "completed";
      } catch (error) {
        // Jèko injoignable ou endpoint inconnu :
        // on ne crédite PAS et on trace pour corriger.
        console.error(
          "GOALX_SYNC_JEKO_CHECK_FAILED",
          error
        );
      }
    }

    if (!paid) {
      return NextResponse.json({
        success: true,
        deposit: {
          id: deposit.id,
          status: deposit.status,
          amount: Number(deposit.amount)
        },
        message:
          "Paiement en cours de vérification auprès de Jèko. Si tu as payé, ton compte sera crédité dans quelques instants."
      });
    }

    await admin.rpc("confirm_deposit_by_id", {
      requested_deposit_id: depositId
    });

    // On relit l'état après confirmation.
    const { data: after } = await admin
      .from("deposits")
      .select("id, status, amount")
      .eq("id", depositId)
      .maybeSingle();

    return NextResponse.json({
      success: true,
      deposit: {
        id: after?.id ?? deposit.id,
        status: after?.status ?? deposit.status,
        amount: Number(after?.amount ?? deposit.amount)
      }
    });
  }

  return NextResponse.json({
    success: true,
    deposit: {
      id: deposit.id,
      status: deposit.status,
      amount: Number(deposit.amount)
    }
  });
}

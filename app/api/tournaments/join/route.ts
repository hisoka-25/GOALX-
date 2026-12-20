import { NextResponse } from "next/server";

import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const body = await request.json();
  const { code } = body;

  if (!code || code.trim().length < 4) {
    return NextResponse.json({ message: "Code invalide" }, { status: 400 });
  }

  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) {
    return NextResponse.json({ message: "Non authentifié" }, { status: 401 });
  }

  // Trouver le tournoi par son code
  const { data: tournament } = await supabase
    .from("tournaments")
    .select("id")
    .eq("code", code.trim().toUpperCase())
    .maybeSingle();

  if (!tournament) {
    return NextResponse.json({ message: "Tournoi introuvable" }, { status: 404 });
  }

  // Inscription ATOMIQUE via SQL (verrou + débit + insert en 1 transaction)
  const { data: result, error: rpcError } = await supabase.rpc("join_tournament", {
    p_tournament_id: tournament.id,
    p_user_id: user.id
  });

  if (rpcError) {
    return NextResponse.json({ message: "Erreur lors de l'inscription" }, { status: 500 });
  }

  const res = result as { success?: boolean; message?: string; started?: boolean };

  if (!res?.success) {
    return NextResponse.json({ message: res?.message || "Erreur" }, { status: 400 });
  }

  return NextResponse.json({
    success: true,
    tournament_id: tournament.id
  });
}

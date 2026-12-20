import { NextResponse } from "next/server";

import { createClient } from "@/lib/supabase/server";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: tournamentId } = await params;
  const supabase = await createClient();

  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) {
    return NextResponse.json({ message: "Non authentifié" }, { status: 401 });
  }

  const { data: result, error: rpcError } = await supabase.rpc("cancel_tournament", {
    p_tournament_id: tournamentId,
    p_user_id: user.id
  });

  if (rpcError) {
    return NextResponse.json(
      { message: rpcError.message || "Erreur lors de l'annulation" },
      { status: 500 }
    );
  }

  const res = result as { success?: boolean; message?: string };

  if (!res?.success) {
    return NextResponse.json(
      { message: res?.message || "Erreur" },
      { status: 400 }
    );
  }

  return NextResponse.json({ success: true });
}

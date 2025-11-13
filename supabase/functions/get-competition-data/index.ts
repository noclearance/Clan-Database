import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { getCompetitionData } from "../_shared/womService.ts";

serve(async (req) => {
  const { compId } = await req.json();

  try {
    const data = await getCompetitionData(compId);
    return new Response(
      JSON.stringify(data),
      { headers: { "Content-Type": "application/json" } },
    )
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { "Content-Type": "application/json" } },
    )
  }
});

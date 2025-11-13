import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { WOM_CLAN_ID } from "../_shared/constants.ts";
import { getClanMembers } from "../_shared/womService.ts";

serve(async (req) => {
  try {
    const data = await getClanMembers(WOM_CLAN_ID);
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

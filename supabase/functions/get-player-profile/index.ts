import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { getPlayerProfile } from "../_shared/womService.ts";

serve(async (req) => {
  const { username } = await req.json();

  try {
    const data = await getPlayerProfile(username);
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

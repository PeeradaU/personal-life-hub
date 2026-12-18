import { createClient } from "@supabase/supabase-js";
import { HubData } from "@/types/hub";
import { loadHubData, saveHubData } from "./storage";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

const ROW_ID = "default";

export async function syncLoadHubData(): Promise<{
  data: HubData;
  source: "cloud" | "local";
}> {
  const local = loadHubData();
  if (!supabase) {
    return { data: local, source: "local" };
  }

  try {
    const { data: row, error } = await supabase
      .from("hub_state")
      .select("data")
      .eq("id", ROW_ID)
      .maybeSingle();

    if (error || !row?.data) {
      return { data: local, source: "cloud" };
    }

    const cloudData = row.data as HubData;
    saveHubData(cloudData);
    return { data: cloudData, source: "cloud" };
  } catch {
    return { data: local, source: "local" };
  }
}

export async function syncSaveHubData(data: HubData): Promise<void> {
  saveHubData(data);
  if (!supabase) return;

  try {
    await supabase.from("hub_state").upsert({
      id: ROW_ID,
      data,
      updated_at: new Date().toISOString(),
    });
  } catch {
    // keep local copy if offline
  }
}

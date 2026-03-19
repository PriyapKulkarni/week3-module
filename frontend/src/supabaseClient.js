import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://ikttxdjdftidetbqmedw.supabase.co";
const supabaseKey = "sb_publishable_rqTzouKVFcdNpTVoCz3_yg_cFMgHiec";

export const supabase = createClient(supabaseUrl, supabaseKey);
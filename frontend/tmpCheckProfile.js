const { createClient } = require('@supabase/supabase-js');
const supabase = createClient('https://ikttxdjdftidetbqmedw.supabase.co', 'sb_publishable_rqTzouKVFcdNpTVoCz3_yg_cFMgHiec');

(async () => {
  const { data, error } = await supabase.from('profiles').select('*').eq('id', '14f0edf9-7c68-48d6-b7f5-7a82f85e38d7').single();
  console.log('data:', data);
  console.log('error:', error);
})();
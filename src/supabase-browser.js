import { createClient } from '@supabase/supabase-js';

const api = Object.freeze({ createClient });

window.GALRUSH_SUPABASE_API = api;
window.supabase = Object.assign(window.supabase || {}, api);
window.GALRUSH_SUPABASE_READY = Promise.resolve(api);
window.dispatchEvent(new Event('galrush:supabase-ready'));

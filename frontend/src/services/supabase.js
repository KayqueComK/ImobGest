import { createClient } from '@supabase/supabase-js'

// Lemos apenas variáveis públicas (prefixo VITE_).
// REGRA DE SEGURANÇA: nunca coloque a chave service_role no frontend!
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabasePublishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

if (!supabaseUrl || !supabasePublishableKey) {
  throw new Error(
    'Variáveis VITE_SUPABASE_URL e VITE_SUPABASE_PUBLISHABLE_KEY não configuradas no arquivo frontend/.env.'
  )
}

// Cliente único do Supabase encapsulado na pasta services/.
// Os componentes React não importam este cliente diretamente; eles chamam funções de serviço.
export const supabase = createClient(supabaseUrl, supabasePublishableKey)

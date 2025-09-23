// Declaração mínima para o import URL do Deno std http server
declare module "https://deno.land/std@0.190.0/http/server.ts" {
  export function serve(
    handler: (req: Request) => Response | Promise<Response>
  ): any;
}

// Declaração mínima para o createClient via esm.sh
declare module "https://esm.sh/@supabase/supabase-js@2.50.0" {
  export const createClient: any;
}

// Declaração do global Deno para acesso a variáveis de ambiente
declare const Deno: {
  env: {
    get(key: string): string | undefined;
  };
};
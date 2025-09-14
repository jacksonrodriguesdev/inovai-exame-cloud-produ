export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: "13.0.5";
  };
  public: {
    Tables: {
      clinicas: {
        Row: {
          cnpj: string | null;
          created_at: string;
          email: string | null;
          endereco: string | null;
          id: string;
          nome: string;
          telefone: string | null;
          updated_at: string;
        };
        Insert: Partial<Omit<Database["public"]["Tables"]["clinicas"]["Row"], "id">> & {
          nome: string;
        };
        Update: Partial<Database["public"]["Tables"]["clinicas"]["Row"]>;
        Relationships: [];
      };
      pacientes: {
        Row: {
          id: string;
          clinica_id: string;
          nome: string;
          cpf: string | null;
          rg: string | null;
          data_nascimento: string | null;
          genero: string | null;
          telefone: string | null;
          telefone_urgencia: string | null;
          email: string | null;
          endereco_completo: string | null;
          numero: string | null;
          complemento: string | null;
          bairro: string | null;
          cidade: string | null;
          estado: string | null;
          cep: string | null;
          peso: number | null;
          altura: number | null;
          observacoes: string | null;
          senha_hash: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Omit<Database["public"]["Tables"]["pacientes"]["Row"], "id">> & {
          clinica_id: string;
          nome: string;
        };
        Update: Partial<Database["public"]["Tables"]["pacientes"]["Row"]>;
        Relationships: [
          {
            foreignKeyName: "pacientes_clinica_id_fkey";
            columns: ["clinica_id"];
            isOneToOne: false;
            referencedRelation: "clinicas";
            referencedColumns: ["id"];
          }
        ];
      };
      exames: {
        Row: {
          arquivo_nome: string | null;
          arquivo_url: string | null;
          clinica_id: string;
          comentarios: string | null;
          created_at: string;
          data_exame: string;
          id: string;
          laudo_nome: string | null;
          laudo_url: string | null;
          medico_responsavel: string | null;
          paciente_id: string;
          status: string | null;
          tipo: string;
          updated_at: string;
        };
        Insert: Partial<Omit<Database["public"]["Tables"]["exames"]["Row"], "id">> & {
          clinica_id: string;
          data_exame: string;
          paciente_id: string;
          tipo: string;
        };


        
        Update: Partial<Database["public"]["Tables"]["exames"]["Row"]>;
        Relationships: [
          {
            foreignKeyName: "exames_clinica_id_fkey";
            columns: ["clinica_id"];
            isOneToOne: false;
            referencedRelation: "clinicas";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "exames_paciente_id_fkey";
            columns: ["paciente_id"];
            isOneToOne: false;
            referencedRelation: "pacientes";
            referencedColumns: ["id"];
          }
        ];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;
type DefaultSchema = DatabaseWithoutInternals["public"];

// Generic Types
export type Tables<
  TableName extends keyof DefaultSchema["Tables"] = keyof DefaultSchema["Tables"]
> = DefaultSchema["Tables"][TableName]["Row"];

export type TablesInsert<
  TableName extends keyof DefaultSchema["Tables"] = keyof DefaultSchema["Tables"]
> = DefaultSchema["Tables"][TableName]["Insert"];

export type TablesUpdate<
  TableName extends keyof DefaultSchema["Tables"] = keyof DefaultSchema["Tables"]
> = DefaultSchema["Tables"][TableName]["Update"];

export type Enums<EnumName extends keyof DefaultSchema["Enums"] = keyof DefaultSchema["Enums"]> =
  DefaultSchema["Enums"][EnumName];

export type CompositeTypes<
  CompositeName extends keyof DefaultSchema["CompositeTypes"] = keyof DefaultSchema["CompositeTypes"]
> = DefaultSchema["CompositeTypes"][CompositeName];

// Constants
export const Constants = {
  public: {
    Enums: {},
  },

  
} as const;
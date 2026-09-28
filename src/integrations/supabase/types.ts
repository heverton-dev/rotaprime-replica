export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5";
  };
  public: {
    Tables: {
      checklist_templates: {
        Row: {
          ambito: string;
          ativo: boolean;
          campos: Json;
          created_at: string;
          estafeta_id: string | null;
          id: string;
          nome: string;
          tipo: string;
          updated_at: string;
        };
        Insert: {
          ambito?: string;
          ativo?: boolean;
          campos?: Json;
          created_at?: string;
          estafeta_id?: string | null;
          id?: string;
          nome: string;
          tipo?: string;
          updated_at?: string;
        };
        Update: {
          ambito?: string;
          ativo?: boolean;
          campos?: Json;
          created_at?: string;
          estafeta_id?: string | null;
          id?: string;
          nome?: string;
          tipo?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "checklist_templates_estafeta_id_fkey";
            columns: ["estafeta_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      company_settings: {
        Row: {
          created_at: string;
          custos_reembolsaveis: Json;
          email: string | null;
          id: number;
          morada: string | null;
          nif: string | null;
          nome_empresa: string;
          otimizacao_por_estafeta: boolean;
          periodicidade_pagamento: string;
          telefone: string | null;
          updated_at: string;
          valor_entrega: number;
          valor_recolha: number;
        };
        Insert: {
          created_at?: string;
          custos_reembolsaveis?: Json;
          email?: string | null;
          id?: number;
          morada?: string | null;
          nif?: string | null;
          nome_empresa?: string;
          otimizacao_por_estafeta?: boolean;
          periodicidade_pagamento?: string;
          telefone?: string | null;
          updated_at?: string;
          valor_entrega?: number;
          valor_recolha?: number;
        };
        Update: {
          created_at?: string;
          custos_reembolsaveis?: Json;
          email?: string | null;
          id?: number;
          morada?: string | null;
          nif?: string | null;
          nome_empresa?: string;
          otimizacao_por_estafeta?: boolean;
          periodicidade_pagamento?: string;
          telefone?: string | null;
          updated_at?: string;
          valor_entrega?: number;
          valor_recolha?: number;
        };
        Relationships: [];
      };
      courier_alerts: {
        Row: {
          created_at: string;
          estado: string;
          id: string;
          lat: number | null;
          lng: number | null;
          mensagem: string | null;
          motivo: string;
          resolvido_em: string | null;
          resolvido_por: string | null;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          estado?: string;
          id?: string;
          lat?: number | null;
          lng?: number | null;
          mensagem?: string | null;
          motivo?: string;
          resolvido_em?: string | null;
          resolvido_por?: string | null;
          user_id: string;
        };
        Update: {
          created_at?: string;
          estado?: string;
          id?: string;
          lat?: number | null;
          lng?: number | null;
          mensagem?: string | null;
          motivo?: string;
          resolvido_em?: string | null;
          resolvido_por?: string | null;
          user_id?: string;
        };
        Relationships: [];
      };
      courier_locations: {
        Row: {
          lat: number;
          lng: number;
          precisao: number | null;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          lat: number;
          lng: number;
          precisao?: number | null;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          lat?: number;
          lng?: number;
          precisao?: number | null;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      courier_payments: {
        Row: {
          ajustes: number;
          comprovativo_img: string | null;
          created_at: string;
          criado_por: string | null;
          data_pagamento: string | null;
          estado: string;
          id: string;
          metodo: string | null;
          notas: string | null;
          paradas_pagas: number;
          periodicidade: string;
          periodo_fim: string;
          periodo_inicio: string;
          referencia: string | null;
          updated_at: string;
          user_id: string;
          valor_paradas: number;
          valor_reembolsos: number;
          valor_total: number;
        };
        Insert: {
          ajustes?: number;
          comprovativo_img?: string | null;
          created_at?: string;
          criado_por?: string | null;
          data_pagamento?: string | null;
          estado?: string;
          id?: string;
          metodo?: string | null;
          notas?: string | null;
          paradas_pagas?: number;
          periodicidade?: string;
          periodo_fim: string;
          periodo_inicio: string;
          referencia?: string | null;
          updated_at?: string;
          user_id: string;
          valor_paradas?: number;
          valor_reembolsos?: number;
          valor_total?: number;
        };
        Update: {
          ajustes?: number;
          comprovativo_img?: string | null;
          created_at?: string;
          criado_por?: string | null;
          data_pagamento?: string | null;
          estado?: string;
          id?: string;
          metodo?: string | null;
          notas?: string | null;
          paradas_pagas?: number;
          periodicidade?: string;
          periodo_fim?: string;
          periodo_inicio?: string;
          referencia?: string | null;
          updated_at?: string;
          user_id?: string;
          valor_paradas?: number;
          valor_reembolsos?: number;
          valor_total?: number;
        };
        Relationships: [
          {
            foreignKeyName: "courier_payments_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      delivery_routes: {
        Row: {
          concluida_em: string | null;
          created_at: string;
          criada_por: string | null;
          data: string;
          estado: string;
          estafeta_id: string | null;
          id: string;
          iniciada_em: string | null;
          nome: string;
          notas: string | null;
          origem: string;
          valor_por_parada: number;
          vehicle_id: string | null;
          zone_id: string | null;
        };
        Insert: {
          concluida_em?: string | null;
          created_at?: string;
          criada_por?: string | null;
          data?: string;
          estado?: string;
          estafeta_id?: string | null;
          id?: string;
          iniciada_em?: string | null;
          nome: string;
          notas?: string | null;
          origem?: string;
          valor_por_parada?: number;
          vehicle_id?: string | null;
          zone_id?: string | null;
        };
        Update: {
          concluida_em?: string | null;
          created_at?: string;
          criada_por?: string | null;
          data?: string;
          estado?: string;
          estafeta_id?: string | null;
          id?: string;
          iniciada_em?: string | null;
          nome?: string;
          notas?: string | null;
          origem?: string;
          valor_por_parada?: number;
          vehicle_id?: string | null;
          zone_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "delivery_routes_vehicle_id_fkey";
            columns: ["vehicle_id"];
            isOneToOne: false;
            referencedRelation: "vehicles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "delivery_routes_zone_id_fkey";
            columns: ["zone_id"];
            isOneToOne: false;
            referencedRelation: "zones";
            referencedColumns: ["id"];
          },
        ];
      };
      expenses: {
        Row: {
          comprovativo_img: string | null;
          created_at: string;
          data: string;
          descricao: string | null;
          estado: string;
          id: string;
          km: number | null;
          payment_id: string | null;
          reembolsavel: boolean;
          route_id: string | null;
          tipo: string;
          user_id: string;
          valor: number;
        };
        Insert: {
          comprovativo_img?: string | null;
          created_at?: string;
          data?: string;
          descricao?: string | null;
          estado?: string;
          id?: string;
          km?: number | null;
          payment_id?: string | null;
          reembolsavel?: boolean;
          route_id?: string | null;
          tipo?: string;
          user_id: string;
          valor?: number;
        };
        Update: {
          comprovativo_img?: string | null;
          created_at?: string;
          data?: string;
          descricao?: string | null;
          estado?: string;
          id?: string;
          km?: number | null;
          payment_id?: string | null;
          reembolsavel?: boolean;
          route_id?: string | null;
          tipo?: string;
          user_id?: string;
          valor?: number;
        };
        Relationships: [
          {
            foreignKeyName: "expenses_payment_id_fkey";
            columns: ["payment_id"];
            isOneToOne: false;
            referencedRelation: "courier_payments";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "expenses_route_id_fkey";
            columns: ["route_id"];
            isOneToOne: false;
            referencedRelation: "delivery_routes";
            referencedColumns: ["id"];
          },
        ];
      };
      incidents: {
        Row: {
          categoria: string | null;
          created_at: string;
          created_by: string;
          descricao: string;
          estado: string;
          gravidade: string | null;
          id: string;
          proximos_passos: Json;
          resumo: string | null;
          stop_id: string | null;
        };
        Insert: {
          categoria?: string | null;
          created_at?: string;
          created_by?: string;
          descricao: string;
          estado?: string;
          gravidade?: string | null;
          id?: string;
          proximos_passos?: Json;
          resumo?: string | null;
          stop_id?: string | null;
        };
        Update: {
          categoria?: string | null;
          created_at?: string;
          created_by?: string;
          descricao?: string;
          estado?: string;
          gravidade?: string | null;
          id?: string;
          proximos_passos?: Json;
          resumo?: string | null;
          stop_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "incidents_stop_id_fkey";
            columns: ["stop_id"];
            isOneToOne: false;
            referencedRelation: "stops";
            referencedColumns: ["id"];
          },
        ];
      };
      maintenance_requests: {
        Row: {
          created_at: string;
          criado_por: string | null;
          descricao: string;
          estado: string;
          id: string;
          vehicle_id: string;
        };
        Insert: {
          created_at?: string;
          criado_por?: string | null;
          descricao: string;
          estado?: string;
          id?: string;
          vehicle_id: string;
        };
        Update: {
          created_at?: string;
          criado_por?: string | null;
          descricao?: string;
          estado?: string;
          id?: string;
          vehicle_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "maintenance_requests_vehicle_id_fkey";
            columns: ["vehicle_id"];
            isOneToOne: false;
            referencedRelation: "vehicles";
            referencedColumns: ["id"];
          },
        ];
      };
      profiles: {
        Row: {
          ativo: boolean;
          avatar_url: string | null;
          base: string | null;
          carta_conducao: string | null;
          created_at: string;
          custos_reembolsaveis: Json | null;
          iban: string | null;
          id: string;
          nif: string | null;
          nome: string;
          periodicidade_pagamento: string | null;
          pode_criar_carga: boolean;
          pode_inserir_em_rota_iniciada: boolean;
          pode_otimizar: boolean;
          telefone: string | null;
          updated_at: string;
          valor_entrega: number | null;
          valor_recolha: number | null;
        };
        Insert: {
          ativo?: boolean;
          avatar_url?: string | null;
          base?: string | null;
          carta_conducao?: string | null;
          created_at?: string;
          custos_reembolsaveis?: Json | null;
          iban?: string | null;
          id: string;
          nif?: string | null;
          nome?: string;
          periodicidade_pagamento?: string | null;
          pode_criar_carga?: boolean;
          pode_inserir_em_rota_iniciada?: boolean;
          pode_otimizar?: boolean;
          telefone?: string | null;
          updated_at?: string;
          valor_entrega?: number | null;
          valor_recolha?: number | null;
        };
        Update: {
          ativo?: boolean;
          avatar_url?: string | null;
          base?: string | null;
          carta_conducao?: string | null;
          created_at?: string;
          custos_reembolsaveis?: Json | null;
          iban?: string | null;
          id?: string;
          nif?: string | null;
          nome?: string;
          periodicidade_pagamento?: string | null;
          pode_criar_carga?: boolean;
          pode_inserir_em_rota_iniciada?: boolean;
          pode_otimizar?: boolean;
          telefone?: string | null;
          updated_at?: string;
          valor_entrega?: number | null;
          valor_recolha?: number | null;
        };
        Relationships: [];
      };
      stops: {
        Row: {
          assinatura_img: string | null;
          assinatura_nome: string | null;
          checklist: Json;
          checklist_template_id: string | null;
          cliente: string;
          codigo_barras: string | null;
          codigo_postal: string | null;
          concluida_em: string | null;
          created_at: string;
          criada_por: string | null;
          estado: string;
          foto_url: string | null;
          fotos: Json;
          id: string;
          iniciada_em: string | null;
          lat: number | null;
          lng: number | null;
          morada: string;
          motivo_insucesso: string | null;
          notas: string | null;
          objetos: number;
          ordem: number;
          origem: string;
          prova_em: string | null;
          prova_lat: number | null;
          prova_lng: number | null;
          route_id: string;
          telefone: string | null;
          tipo: string;
          transferida_de: string | null;
          transferida_em: string | null;
          valor_pago: number | null;
        };
        Insert: {
          assinatura_img?: string | null;
          assinatura_nome?: string | null;
          checklist?: Json;
          checklist_template_id?: string | null;
          cliente?: string;
          codigo_barras?: string | null;
          codigo_postal?: string | null;
          concluida_em?: string | null;
          created_at?: string;
          criada_por?: string | null;
          estado?: string;
          foto_url?: string | null;
          fotos?: Json;
          id?: string;
          iniciada_em?: string | null;
          lat?: number | null;
          lng?: number | null;
          morada: string;
          motivo_insucesso?: string | null;
          notas?: string | null;
          objetos?: number;
          ordem?: number;
          origem?: string;
          prova_em?: string | null;
          prova_lat?: number | null;
          prova_lng?: number | null;
          route_id: string;
          telefone?: string | null;
          tipo?: string;
          transferida_de?: string | null;
          transferida_em?: string | null;
          valor_pago?: number | null;
        };
        Update: {
          assinatura_img?: string | null;
          assinatura_nome?: string | null;
          checklist?: Json;
          checklist_template_id?: string | null;
          cliente?: string;
          codigo_barras?: string | null;
          codigo_postal?: string | null;
          concluida_em?: string | null;
          created_at?: string;
          criada_por?: string | null;
          estado?: string;
          foto_url?: string | null;
          fotos?: Json;
          id?: string;
          iniciada_em?: string | null;
          lat?: number | null;
          lng?: number | null;
          morada?: string;
          motivo_insucesso?: string | null;
          notas?: string | null;
          objetos?: number;
          ordem?: number;
          origem?: string;
          prova_em?: string | null;
          prova_lat?: number | null;
          prova_lng?: number | null;
          route_id?: string;
          telefone?: string | null;
          tipo?: string;
          transferida_de?: string | null;
          transferida_em?: string | null;
          valor_pago?: number | null;
        };
        Relationships: [
          {
            foreignKeyName: "stops_checklist_template_id_fkey";
            columns: ["checklist_template_id"];
            isOneToOne: false;
            referencedRelation: "checklist_templates";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "stops_route_id_fkey";
            columns: ["route_id"];
            isOneToOne: false;
            referencedRelation: "delivery_routes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "stops_transferida_de_fkey";
            columns: ["transferida_de"];
            isOneToOne: false;
            referencedRelation: "delivery_routes";
            referencedColumns: ["id"];
          },
        ];
      };
      time_entries: {
        Row: {
          created_at: string;
          id: string;
          lat: number | null;
          lng: number | null;
          tipo: string;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          lat?: number | null;
          lng?: number | null;
          tipo: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          lat?: number | null;
          lng?: number | null;
          tipo?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      user_roles: {
        Row: {
          created_at: string;
          id: string;
          role: Database["public"]["Enums"]["app_role"];
          user_id: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          role: Database["public"]["Enums"]["app_role"];
          user_id: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          role?: Database["public"]["Enums"]["app_role"];
          user_id?: string;
        };
        Relationships: [];
      };
      vehicles: {
        Row: {
          created_at: string;
          estado: string;
          estafeta_id: string | null;
          id: string;
          km: number;
          matricula: string;
          modelo: string;
          proxima_manutencao: string | null;
        };
        Insert: {
          created_at?: string;
          estado?: string;
          estafeta_id?: string | null;
          id?: string;
          km?: number;
          matricula: string;
          modelo?: string;
          proxima_manutencao?: string | null;
        };
        Update: {
          created_at?: string;
          estado?: string;
          estafeta_id?: string | null;
          id?: string;
          km?: number;
          matricula?: string;
          modelo?: string;
          proxima_manutencao?: string | null;
        };
        Relationships: [];
      };
      zones: {
        Row: {
          ativa: boolean;
          atribuicao: string;
          centro_lat: number | null;
          centro_lng: number | null;
          codigos_postais: string[];
          cor: string;
          created_at: string;
          descricao: string | null;
          estafeta_id: string | null;
          id: string;
          nome: string;
          poligono: Json;
          updated_at: string;
          vehicle_id: string | null;
        };
        Insert: {
          ativa?: boolean;
          atribuicao?: string;
          centro_lat?: number | null;
          centro_lng?: number | null;
          codigos_postais?: string[];
          cor?: string;
          created_at?: string;
          descricao?: string | null;
          estafeta_id?: string | null;
          id?: string;
          nome: string;
          poligono?: Json;
          updated_at?: string;
          vehicle_id?: string | null;
        };
        Update: {
          ativa?: boolean;
          atribuicao?: string;
          centro_lat?: number | null;
          centro_lng?: number | null;
          codigos_postais?: string[];
          cor?: string;
          created_at?: string;
          descricao?: string | null;
          estafeta_id?: string | null;
          id?: string;
          nome?: string;
          poligono?: Json;
          updated_at?: string;
          vehicle_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "zones_estafeta_id_fkey";
            columns: ["estafeta_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "zones_vehicle_id_fkey";
            columns: ["vehicle_id"];
            isOneToOne: false;
            referencedRelation: "vehicles";
            referencedColumns: ["id"];
          },
        ];
      };
      shift_audit_events: {
        Row: {
          id: string;
          user_id: string;
          tenant_id: string | null;
          tipo_evento: string;
          route_id: string | null;
          stop_id: string | null;
          timestamp_dispositivo: string;
          created_at: string;
          divergencia_tempo_segundos: number | null;
          lat: number | null;
          lng: number | null;
          precisao_m: number | null;
          altitude: number | null;
          velocidade_kmh: number | null;
          is_mock_location: boolean;
          distancia_parada_m: number | null;
          flag_anomalia: Json;
          ip_origem: string | null;
          user_agent: string | null;
          dispositivo_hash: string | null;
          is_god_bypass: boolean;
          metadados: Json;
        };
        Insert: {
          id?: string;
          user_id: string;
          tenant_id?: string | null;
          tipo_evento: string;
          route_id?: string | null;
          stop_id?: string | null;
          timestamp_dispositivo: string;
          created_at?: string;
          divergencia_tempo_segundos?: number | null;
          lat?: number | null;
          lng?: number | null;
          precisao_m?: number | null;
          altitude?: number | null;
          velocidade_kmh?: number | null;
          is_mock_location?: boolean;
          distancia_parada_m?: number | null;
          flag_anomalia?: Json;
          ip_origem?: string | null;
          user_agent?: string | null;
          dispositivo_hash?: string | null;
          is_god_bypass?: boolean;
          metadados?: Json;
        };
        Update: {
          id?: string;
          user_id?: string;
          tenant_id?: string | null;
          tipo_evento?: string;
          route_id?: string | null;
          stop_id?: string | null;
          timestamp_dispositivo?: string;
          created_at?: string;
          divergencia_tempo_segundos?: number | null;
          lat?: number | null;
          lng?: number | null;
          precisao_m?: number | null;
          altitude?: number | null;
          velocidade_kmh?: number | null;
          is_mock_location?: boolean;
          distancia_parada_m?: number | null;
          flag_anomalia?: Json;
          ip_origem?: string | null;
          user_agent?: string | null;
          dispositivo_hash?: string | null;
          is_god_bypass?: boolean;
          metadados?: Json;
        };
        Relationships: [
          {
            foreignKeyName: "shift_audit_events_route_id_fkey";
            columns: ["route_id"];
            isOneToOne: false;
            referencedRelation: "delivery_routes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "shift_audit_events_stop_id_fkey";
            columns: ["stop_id"];
            isOneToOne: false;
            referencedRelation: "stops";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"];
          _user_id: string;
        };
        Returns: boolean;
      };
      is_gestor: { Args: { _user_id: string }; Returns: boolean };
      valor_parada: {
        Args: { _estafeta: string; _route_id: string; _tipo: string };
        Returns: number;
      };
    };
    Enums: {
      app_role: "god" | "super_admin" | "admin" | "colaborador" | "estafeta";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema["Enums"] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    keyof DefaultSchema["CompositeTypes"] | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {
      app_role: ["god", "super_admin", "admin", "colaborador", "estafeta"],
    },
  },
} as const;

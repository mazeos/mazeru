export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      clients: {
        Row: {
          created_at: string | null
          description: string | null
          id: string
          industry: string | null
          name: string
          updated_at: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          id?: string
          industry?: string | null
          name: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          description?: string | null
          id?: string
          industry?: string | null
          name?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      fixed_expenses: {
        Row: {
          amount: number
          category: Database["public"]["Enums"]["expense_category"]
          client_id: string
          created_at: string
          expense_type: Database["public"]["Enums"]["expense_type"]
          id: string
          name: string
          product_ids: string[] | null
          recurrence_frequency:
            | Database["public"]["Enums"]["recurrence_frequency"]
            | null
          updated_at: string
          user_id: string
        }
        Insert: {
          amount?: number
          category: Database["public"]["Enums"]["expense_category"]
          client_id: string
          created_at?: string
          expense_type: Database["public"]["Enums"]["expense_type"]
          id?: string
          name: string
          product_ids?: string[] | null
          recurrence_frequency?:
            | Database["public"]["Enums"]["recurrence_frequency"]
            | null
          updated_at?: string
          user_id: string
        }
        Update: {
          amount?: number
          category?: Database["public"]["Enums"]["expense_category"]
          client_id?: string
          created_at?: string
          expense_type?: Database["public"]["Enums"]["expense_type"]
          id?: string
          name?: string
          product_ids?: string[] | null
          recurrence_frequency?:
            | Database["public"]["Enums"]["recurrence_frequency"]
            | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      goals: {
        Row: {
          cac_ltv_ratio: number | null
          calculated_cac: number | null
          calculated_ltv: number | null
          client_id: string
          created_at: string
          id: string
          name: string
          product_id: string
          projection_months: number
          target_acquisition_cost: number
          target_clients: number
          target_service_cost: number
          updated_at: string
          upsell_conversion_rate: number | null
          upsell_product_id: string | null
          user_id: string
        }
        Insert: {
          cac_ltv_ratio?: number | null
          calculated_cac?: number | null
          calculated_ltv?: number | null
          client_id: string
          created_at?: string
          id?: string
          name: string
          product_id: string
          projection_months?: number
          target_acquisition_cost?: number
          target_clients?: number
          target_service_cost?: number
          updated_at?: string
          upsell_conversion_rate?: number | null
          upsell_product_id?: string | null
          user_id: string
        }
        Update: {
          cac_ltv_ratio?: number | null
          calculated_cac?: number | null
          calculated_ltv?: number | null
          client_id?: string
          created_at?: string
          id?: string
          name?: string
          product_id?: string
          projection_months?: number
          target_acquisition_cost?: number
          target_clients?: number
          target_service_cost?: number
          updated_at?: string
          upsell_conversion_rate?: number | null
          upsell_product_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "goals_upsell_product_id_fkey"
            columns: ["upsell_product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      node_tasks: {
        Row: {
          created_at: string
          description: string | null
          id: string
          node_id: string
          order_index: number
          priority: Database["public"]["Enums"]["task_priority"]
          simulation_id: string
          status: Database["public"]["Enums"]["task_status"]
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          node_id: string
          order_index?: number
          priority?: Database["public"]["Enums"]["task_priority"]
          simulation_id: string
          status?: Database["public"]["Enums"]["task_status"]
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          node_id?: string
          order_index?: number
          priority?: Database["public"]["Enums"]["task_priority"]
          simulation_id?: string
          status?: Database["public"]["Enums"]["task_status"]
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "node_tasks_simulation_id_fkey"
            columns: ["simulation_id"]
            isOneToOne: false
            referencedRelation: "simulations"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          acquisition_cost: number | null
          churn_rate: number | null
          client_id: string
          cost: number | null
          created_at: string | null
          duration_months: number | null
          has_recurring: boolean | null
          id: string
          implementation_fee: number | null
          implementation_months: number | null
          installments: number | null
          is_service: boolean | null
          name: string
          price: number
          price_type: string
          recurring_amount: number | null
          recurring_months: number | null
          target_clients: number | null
          target_months: number | null
          user_id: string
        }
        Insert: {
          acquisition_cost?: number | null
          churn_rate?: number | null
          client_id: string
          cost?: number | null
          created_at?: string | null
          duration_months?: number | null
          has_recurring?: boolean | null
          id?: string
          implementation_fee?: number | null
          implementation_months?: number | null
          installments?: number | null
          is_service?: boolean | null
          name: string
          price: number
          price_type: string
          recurring_amount?: number | null
          recurring_months?: number | null
          target_clients?: number | null
          target_months?: number | null
          user_id: string
        }
        Update: {
          acquisition_cost?: number | null
          churn_rate?: number | null
          client_id?: string
          cost?: number | null
          created_at?: string | null
          duration_months?: number | null
          has_recurring?: boolean | null
          id?: string
          implementation_fee?: number | null
          implementation_months?: number | null
          installments?: number | null
          is_service?: boolean | null
          name?: string
          price?: number
          price_type?: string
          recurring_amount?: number | null
          recurring_months?: number | null
          target_clients?: number | null
          target_months?: number | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "products_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string | null
          email: string | null
          full_name: string | null
          id: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string | null
          email?: string | null
          full_name?: string | null
          id: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string | null
          email?: string | null
          full_name?: string | null
          id?: string
        }
        Relationships: []
      }
      simulations: {
        Row: {
          additional_expenses: Json | null
          client_id: string
          created_at: string | null
          description: string | null
          flow_data: Json | null
          id: string
          last_simulated_at: string | null
          name: string
          updated_at: string | null
          user_id: string
        }
        Insert: {
          additional_expenses?: Json | null
          client_id: string
          created_at?: string | null
          description?: string | null
          flow_data?: Json | null
          id?: string
          last_simulated_at?: string | null
          name: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          additional_expenses?: Json | null
          client_id?: string
          created_at?: string | null
          description?: string | null
          flow_data?: Json | null
          id?: string
          last_simulated_at?: string | null
          name?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "simulations_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
        ]
      }
      task_templates: {
        Row: {
          created_at: string
          description: string | null
          element_type: string
          id: string
          is_default: boolean
          order_index: number
          priority: Database["public"]["Enums"]["task_priority"]
          title: string
          updated_at: string
          user_id: string | null
        }
        Insert: {
          created_at?: string
          description?: string | null
          element_type: string
          id?: string
          is_default?: boolean
          order_index?: number
          priority?: Database["public"]["Enums"]["task_priority"]
          title: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          description?: string | null
          element_type?: string
          id?: string
          is_default?: boolean
          order_index?: number
          priority?: Database["public"]["Enums"]["task_priority"]
          title?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      expense_category:
        | "marketing_team"
        | "sales_team"
        | "operations_team"
        | "software"
        | "tools"
        | "suppliers"
      expense_type: "recurring" | "one_time"
      recurrence_frequency: "monthly" | "quarterly" | "semi_annual" | "annual"
      task_priority: "low" | "medium" | "high"
      task_status: "todo" | "in_progress" | "done"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      expense_category: [
        "marketing_team",
        "sales_team",
        "operations_team",
        "software",
        "tools",
        "suppliers",
      ],
      expense_type: ["recurring", "one_time"],
      recurrence_frequency: ["monthly", "quarterly", "semi_annual", "annual"],
      task_priority: ["low", "medium", "high"],
      task_status: ["todo", "in_progress", "done"],
    },
  },
} as const

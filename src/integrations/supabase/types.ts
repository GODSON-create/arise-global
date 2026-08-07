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
    PostgrestVersion: "14.15"
  }
  public: {
    Tables: {
      articles: {
        Row: {
          author_name: string
          author_role: string | null
          category_id: string | null
          company_id: string | null
          content: string
          cover_url: string | null
          created_at: string
          excerpt: string | null
          featured: boolean
          founder_id: string | null
          id: string
          published_at: string | null
          read_minutes: number
          slug: string
          status: string
          subtitle: string | null
          tags: string[]
          title: string
          trending: boolean
          updated_at: string
        }
        Insert: {
          author_name?: string
          author_role?: string | null
          category_id?: string | null
          company_id?: string | null
          content?: string
          cover_url?: string | null
          created_at?: string
          excerpt?: string | null
          featured?: boolean
          founder_id?: string | null
          id?: string
          published_at?: string | null
          read_minutes?: number
          slug: string
          status?: string
          subtitle?: string | null
          tags?: string[]
          title: string
          trending?: boolean
          updated_at?: string
        }
        Update: {
          author_name?: string
          author_role?: string | null
          category_id?: string | null
          company_id?: string | null
          content?: string
          cover_url?: string | null
          created_at?: string
          excerpt?: string | null
          featured?: boolean
          founder_id?: string | null
          id?: string
          published_at?: string | null
          read_minutes?: number
          slug?: string
          status?: string
          subtitle?: string | null
          tags?: string[]
          title?: string
          trending?: boolean
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "articles_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "articles_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "articles_founder_id_fkey"
            columns: ["founder_id"]
            isOneToOne: false
            referencedRelation: "founders"
            referencedColumns: ["id"]
          },
        ]
      }
      builder_shoutouts: {
        Row: {
          blurb: string | null
          category: string | null
          company: string | null
          created_at: string
          featured: boolean
          founder_id: string | null
          id: string
          image_url: string | null
          link: string | null
          location: string | null
          name: string
          published: boolean
          shoutout_date: string
          updated_at: string
        }
        Insert: {
          blurb?: string | null
          category?: string | null
          company?: string | null
          created_at?: string
          featured?: boolean
          founder_id?: string | null
          id?: string
          image_url?: string | null
          link?: string | null
          location?: string | null
          name: string
          published?: boolean
          shoutout_date?: string
          updated_at?: string
        }
        Update: {
          blurb?: string | null
          category?: string | null
          company?: string | null
          created_at?: string
          featured?: boolean
          founder_id?: string | null
          id?: string
          image_url?: string | null
          link?: string | null
          location?: string | null
          name?: string
          published?: boolean
          shoutout_date?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "builder_shoutouts_founder_id_fkey"
            columns: ["founder_id"]
            isOneToOne: false
            referencedRelation: "founders"
            referencedColumns: ["id"]
          },
        ]
      }
      categories: {
        Row: {
          accent: string
          created_at: string
          description: string | null
          id: string
          name: string
          slug: string
          sort_order: number
          updated_at: string
        }
        Insert: {
          accent?: string
          created_at?: string
          description?: string | null
          id?: string
          name: string
          slug: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          accent?: string
          created_at?: string
          description?: string | null
          id?: string
          name?: string
          slug?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      companies: {
        Row: {
          cover_url: string | null
          created_at: string
          description: string | null
          featured: boolean
          founded_year: number | null
          headquarters: string | null
          id: string
          industry: string | null
          logo_url: string | null
          name: string
          slug: string
          tagline: string | null
          updated_at: string
          website: string | null
        }
        Insert: {
          cover_url?: string | null
          created_at?: string
          description?: string | null
          featured?: boolean
          founded_year?: number | null
          headquarters?: string | null
          id?: string
          industry?: string | null
          logo_url?: string | null
          name: string
          slug: string
          tagline?: string | null
          updated_at?: string
          website?: string | null
        }
        Update: {
          cover_url?: string | null
          created_at?: string
          description?: string | null
          featured?: boolean
          founded_year?: number | null
          headquarters?: string | null
          id?: string
          industry?: string | null
          logo_url?: string | null
          name?: string
          slug?: string
          tagline?: string | null
          updated_at?: string
          website?: string | null
        }
        Relationships: []
      }
      contact_messages: {
        Row: {
          created_at: string
          email: string
          handled: boolean
          id: string
          message: string
          name: string
          subject: string | null
        }
        Insert: {
          created_at?: string
          email: string
          handled?: boolean
          id?: string
          message: string
          name: string
          subject?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          handled?: boolean
          id?: string
          message?: string
          name?: string
          subject?: string | null
        }
        Relationships: []
      }
      founders: {
        Row: {
          achievements: string[]
          biography: string | null
          company_id: string | null
          company_name: string | null
          country: string | null
          created_at: string
          featured: boolean
          id: string
          name: string
          photo_url: string | null
          position: string | null
          short_bio: string | null
          slug: string
          socials: Json
          updated_at: string
          website: string | null
        }
        Insert: {
          achievements?: string[]
          biography?: string | null
          company_id?: string | null
          company_name?: string | null
          country?: string | null
          created_at?: string
          featured?: boolean
          id?: string
          name: string
          photo_url?: string | null
          position?: string | null
          short_bio?: string | null
          slug: string
          socials?: Json
          updated_at?: string
          website?: string | null
        }
        Update: {
          achievements?: string[]
          biography?: string | null
          company_id?: string | null
          company_name?: string | null
          country?: string | null
          created_at?: string
          featured?: boolean
          id?: string
          name?: string
          photo_url?: string | null
          position?: string | null
          short_bio?: string | null
          slug?: string
          socials?: Json
          updated_at?: string
          website?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "founders_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      newsletter_subscribers: {
        Row: {
          created_at: string
          email: string
          id: string
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
        }
        Relationships: []
      }
      nominations: {
        Row: {
          admin_note: string | null
          category: string
          created_at: string
          description: string
          id: string
          link: string | null
          location: string | null
          nominator_email: string | null
          nominator_name: string | null
          nominator_user_id: string | null
          nominee_name: string
          organization: string | null
          photo_url: string | null
          status: string
          updated_at: string
        }
        Insert: {
          admin_note?: string | null
          category: string
          created_at?: string
          description: string
          id?: string
          link?: string | null
          location?: string | null
          nominator_email?: string | null
          nominator_name?: string | null
          nominator_user_id?: string | null
          nominee_name: string
          organization?: string | null
          photo_url?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          admin_note?: string | null
          category?: string
          created_at?: string
          description?: string
          id?: string
          link?: string | null
          location?: string | null
          nominator_email?: string | null
          nominator_name?: string | null
          nominator_user_id?: string | null
          nominee_name?: string
          organization?: string | null
          photo_url?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          display_name: string | null
          id: string
          updated_at: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          id: string
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          id?: string
          updated_at?: string
        }
        Relationships: []
      }
      ranking_entries: {
        Row: {
          blurb: string | null
          company_id: string | null
          created_at: string
          founder_id: string | null
          headline: string | null
          id: string
          image_url: string | null
          position: number
          ranking_id: string
        }
        Insert: {
          blurb?: string | null
          company_id?: string | null
          created_at?: string
          founder_id?: string | null
          headline?: string | null
          id?: string
          image_url?: string | null
          position?: number
          ranking_id: string
        }
        Update: {
          blurb?: string | null
          company_id?: string | null
          created_at?: string
          founder_id?: string | null
          headline?: string | null
          id?: string
          image_url?: string | null
          position?: number
          ranking_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ranking_entries_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ranking_entries_founder_id_fkey"
            columns: ["founder_id"]
            isOneToOne: false
            referencedRelation: "founders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ranking_entries_ranking_id_fkey"
            columns: ["ranking_id"]
            isOneToOne: false
            referencedRelation: "rankings"
            referencedColumns: ["id"]
          },
        ]
      }
      rankings: {
        Row: {
          body: string | null
          cover_url: string | null
          created_at: string
          description: string | null
          id: string
          kind: string
          period_label: string | null
          published: boolean
          slug: string
          sort_order: number
          title: string
          updated_at: string
        }
        Insert: {
          body?: string | null
          cover_url?: string | null
          created_at?: string
          description?: string | null
          id?: string
          kind?: string
          period_label?: string | null
          published?: boolean
          slug: string
          sort_order?: number
          title: string
          updated_at?: string
        }
        Update: {
          body?: string | null
          cover_url?: string | null
          created_at?: string
          description?: string | null
          id?: string
          kind?: string
          period_label?: string | null
          published?: boolean
          slug?: string
          sort_order?: number
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      votes: {
        Row: {
          created_at: string
          id: string
          nominee_id: string
          round_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          nominee_id: string
          round_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          nominee_id?: string
          round_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "votes_nominee_id_fkey"
            columns: ["nominee_id"]
            isOneToOne: false
            referencedRelation: "voting_nominees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "votes_round_id_fkey"
            columns: ["round_id"]
            isOneToOne: false
            referencedRelation: "voting_rounds"
            referencedColumns: ["id"]
          },
        ]
      }
      voting_nominees: {
        Row: {
          blurb: string | null
          company_id: string | null
          created_at: string
          founder_id: string | null
          id: string
          image_url: string | null
          name: string
          nomination_id: string | null
          organization: string | null
          position: number
          round_id: string
        }
        Insert: {
          blurb?: string | null
          company_id?: string | null
          created_at?: string
          founder_id?: string | null
          id?: string
          image_url?: string | null
          name: string
          nomination_id?: string | null
          organization?: string | null
          position?: number
          round_id: string
        }
        Update: {
          blurb?: string | null
          company_id?: string | null
          created_at?: string
          founder_id?: string | null
          id?: string
          image_url?: string | null
          name?: string
          nomination_id?: string | null
          organization?: string | null
          position?: number
          round_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "voting_nominees_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "voting_nominees_founder_id_fkey"
            columns: ["founder_id"]
            isOneToOne: false
            referencedRelation: "founders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "voting_nominees_nomination_id_fkey"
            columns: ["nomination_id"]
            isOneToOne: false
            referencedRelation: "nominations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "voting_nominees_round_id_fkey"
            columns: ["round_id"]
            isOneToOne: false
            referencedRelation: "voting_rounds"
            referencedColumns: ["id"]
          },
        ]
      }
      voting_rounds: {
        Row: {
          category: string | null
          cover_url: string | null
          created_at: string
          description: string | null
          ends_at: string
          id: string
          slug: string
          starts_at: string
          status: string
          title: string
          updated_at: string
        }
        Insert: {
          category?: string | null
          cover_url?: string | null
          created_at?: string
          description?: string | null
          ends_at?: string
          id?: string
          slug: string
          starts_at?: string
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          category?: string | null
          cover_url?: string | null
          created_at?: string
          description?: string | null
          ends_at?: string
          id?: string
          slug?: string
          starts_at?: string
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      claim_first_admin: { Args: never; Returns: boolean }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_admin: { Args: never; Returns: boolean }
      is_editor: { Args: never; Returns: boolean }
      is_moderator: { Args: never; Returns: boolean }
      vote_tallies: {
        Args: { _round_id: string }
        Returns: {
          nominee_id: string
          vote_count: number
        }[]
      }
    }
    Enums: {
      app_role: "admin" | "editor" | "user" | "moderator"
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
      app_role: ["admin", "editor", "user", "moderator"],
    },
  },
} as const

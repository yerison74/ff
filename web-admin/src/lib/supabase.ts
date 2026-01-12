import { createClient } from '@supabase/supabase-js';

// Get Supabase URL and Anon Key from environment variables
const supabaseUrl = process.env.REACT_APP_SUPABASE_URL;
const supabaseAnonKey = process.env.REACT_APP_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    'Missing Supabase environment variables. Please check your .env file.\n' +
    'Required: REACT_APP_SUPABASE_URL and REACT_APP_SUPABASE_ANON_KEY'
  );
}

// Create Supabase client
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
});

// Export types for TypeScript
// Los tipos completos están definidos en src/types/database.ts
export type Database = {
  public: {
    Tables: {
      obras: {
        Row: {
          id: number;
          codigo: string;
          nombre: string;
          estado: string;
          fecha_inicio: string | null;
          fecha_fin_estimada: string | null;
          responsable: string | null;
          descripcion: string | null;
          provincia: string | null;
          municipio: string | null;
          nivel: string | null;
          no_aula: number | null;
          observacion_legal: string | null;
          observacion_financiero: string | null;
          latitud: string | null;
          longitud: string | null;
          distrito_minerd_sigede: string | null;
          fecha_inauguracion: string | null;
          created_at: string | null;
          updated_at: string | null;
        };
      };
      tramites: {
        Row: {
          id: string;
          titulo: string;
          nombre_destinatario: string;
          area_destinatario: string;
          area_destino_final: string;
          estado: string;
          codigo_barras: string | null;
          archivo_pdf: string | null;
          nombre_archivo: string | null;
          fecha_creacion: string | null;
          created_at: string | null;
          updated_at: string | null;
        };
      };
      movimientos_tramites: {
        Row: {
          id: number;
          tramite_id: string;
          area_origen: string;
          area_destino: string;
          fecha_movimiento: string | null;
          observaciones: string | null;
          usuario: string | null;
        };
      };
      historial_estados: {
        Row: {
          id: number;
          obra_id: number;
          estado_anterior: string | null;
          estado_nuevo: string;
          fecha_cambio: string | null;
          usuario: string | null;
          observaciones: string | null;
        };
      };
      historial_uploads: {
        Row: {
          id: number;
          nombre_archivo: string;
          tipo_archivo: string;
          fecha_subida: string | null;
          registros_procesados: number | null;
          registros_exitosos: number | null;
          registros_fallidos: number | null;
          usuario: string | null;
          observaciones: string | null;
        };
      };
    };
  };
};

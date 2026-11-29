export type AppSource = 'logmemo' | 'fieldnote' | 'drawing_ledger' | 'mamezu_studio' | 'detail_memo';
export type SpaceCategory = 'private' | 'common' | 'site' | 'deleted';

export interface DrawingPin {
  pin_id: string;
  x_ratio: number; // 0.0 ~ 1.0 相対座標
  y_ratio: number;
  status: 'unprocessed' | 'in_progress' | 'done';
  pin_number: string;
  comment: string;
}

export interface UnifiedFieldPackage {
  schema_version: '1.0.0';
  package_type: 'field_record_bundle';
  exported_at: string;
  source_app: AppSource;
  space: {
    site_key: string;
    site_name: string;
    category: SpaceCategory;
  };
  records: Array<{
    record_id: string;
    created_at: string;
    updated_at: string;
    created_by_app: AppSource;
    core: {
      title: string;
      content: string;
      tags: string[];
      station?: string;
    };
    media: Array<{
      media_id: string;
      high_res_url?: string;
      lite_url?: string;
      annotations: unknown[];
    }>;
    extensions: {
      drawing_ledger?: {
        drawing_id: string;
        page_index: number;
        pins: DrawingPin[];
      };
      fieldnote?: Record<string, unknown>;
      mamezu_studio?: Record<string, unknown>;
      [key: string]: unknown;
    };
  }>;
}
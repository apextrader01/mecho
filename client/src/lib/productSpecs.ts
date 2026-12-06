export interface SpecRow {
  label: string;
  value: string;
}

export interface ProductSpecs {
  productType: 'food' | 'general';
  brand?: string;
  mrp?: number;
  highlights?: string;
  ingredients?: string[];
  nutrition?: SpecRow[];
  storage?: string[];
  specs?: SpecRow[];
  description: string;
}

const SPECS_PREFIX = '<!--SE_SPECS:';
const SPECS_SUFFIX = '-->';

export function parseProductSpecs(raw?: string | null): ProductSpecs {
  const text = (raw || '').trim();
  if (text.startsWith(SPECS_PREFIX)) {
    const endIdx = text.indexOf(SPECS_SUFFIX);
    if (endIdx > SPECS_PREFIX.length) {
      try {
        const jsonPart = text.slice(SPECS_PREFIX.length, endIdx);
        const parsed = JSON.parse(jsonPart);
        const desc = text.slice(endIdx + SPECS_SUFFIX.length).trim();
        return {
          productType: parsed.productType === 'general' ? 'general' : 'food',
          brand: parsed.brand || undefined,
          mrp: typeof parsed.mrp === 'number' && parsed.mrp > 0 ? parsed.mrp : undefined,
          highlights: parsed.highlights || undefined,
          ingredients: Array.isArray(parsed.ingredients) ? parsed.ingredients : undefined,
          nutrition: Array.isArray(parsed.nutrition) ? parsed.nutrition : undefined,
          storage: Array.isArray(parsed.storage) ? parsed.storage : undefined,
          specs: Array.isArray(parsed.specs) ? parsed.specs : undefined,
          description: desc
        };
      } catch {
        // Fallback to plain description
      }
    }
  }
  return {
    productType: 'food',
    description: text
  };
}

export function serializeProductSpecs(specs: ProductSpecs): string {
  const cleanMeta: Record<string, any> = {
    productType: specs.productType
  };
  if (specs.brand?.trim()) cleanMeta.brand = specs.brand.trim();
  if (specs.mrp && specs.mrp > 0) cleanMeta.mrp = Number(specs.mrp);
  if (specs.highlights?.trim()) cleanMeta.highlights = specs.highlights.trim();
  if (specs.ingredients?.length) cleanMeta.ingredients = specs.ingredients;
  if (specs.nutrition?.length) cleanMeta.nutrition = specs.nutrition;
  if (specs.storage?.length) cleanMeta.storage = specs.storage;
  if (specs.specs?.length) cleanMeta.specs = specs.specs;

  const hasRichFields = Object.keys(cleanMeta).length > 1;
  const desc = (specs.description || '').trim();
  if (!hasRichFields) return desc;
  return `${SPECS_PREFIX}${JSON.stringify(cleanMeta)}${SPECS_SUFFIX}${desc ? `\n${desc}` : ''}`;
}

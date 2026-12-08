import { EXPENSE_CATEGORIES } from '../constants/categories';
import type { ExpenseCategory, ReceiptExtractionResult } from '../types/finance';

const GEMINI_MODELS = ['gemini-2.5-flash', 'gemini-2.0-flash'];

export class MissingGeminiKeyError extends Error {
  constructor() {
    super('A chave da API do Gemini (VITE_GEMINI_API_KEY) não está configurada.');
    this.name = 'MissingGeminiKeyError';
  }
}

export function getGeminiApiKey(): string {
  const key = import.meta.env.VITE_GEMINI_API_KEY?.trim() ?? '';
  if (!key || key === 'SUA_CHAVE_AQUI' || key === 'your_api_key_here') {
    return '';
  }
  return key;
}

export function isGeminiConfigured(): boolean {
  return Boolean(getGeminiApiKey());
}

interface EncodedImage {
  base64: string;
  mimeType: string;
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Não foi possível ler o arquivo de imagem.'));
    reader.readAsDataURL(file);
  });
}

async function prepareImageForGemini(file: File): Promise<EncodedImage> {
  const dataUrl = await readFileAsDataUrl(file);

  // Tenta redimensionar no canvas para acelerar upload em dispositivos móveis
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('Falha ao decodificar imagem.'));
      image.src = dataUrl;
    });

    const maxSide = 1600;
    let { width, height } = img;
    if (width > maxSide || height > maxSide) {
      if (width > height) {
        height = Math.round((height * maxSide) / width);
        width = maxSide;
      } else {
        width = Math.round((width * maxSide) / height);
        height = maxSide;
      }
    }

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(img, 0, 0, width, height);
      const compressed = canvas.toDataURL('image/jpeg', 0.85);
      const base64 = compressed.split(',')[1];
      if (base64) {
        return { base64, mimeType: 'image/jpeg' };
      }
    }
  } catch {
    // Fallback para o arquivo original
  }

  const [header, base64] = dataUrl.split(',');
  const mimeMatch = /data:(.*?);base64/.exec(header ?? '');
  return {
    base64: base64 ?? '',
    mimeType: mimeMatch?.[1] || file.type || 'image/jpeg',
  };
}

function normalizeCategory(raw: unknown): ExpenseCategory {
  if (typeof raw !== 'string') return 'Outros';
  const normalized = raw
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  const match = EXPENSE_CATEGORIES.find(
    (cat) =>
      cat
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '') === normalized
  );
  if (match) return match;

  if (normalized.includes('restaur') || normalized.includes('lanche') || normalized.includes('comida')) {
    return 'Alimentação';
  }
  if (normalized.includes('supermerc') || normalized.includes('mercado')) {
    return 'Mercado';
  }
  if (normalized.includes('uber') || normalized.includes('combust') || normalized.includes('posto')) {
    return 'Transporte';
  }
  if (normalized.includes('farmac') || normalized.includes('medic') || normalized.includes('saude')) {
    return 'Saúde';
  }
  if (normalized.includes('casa') || normalized.includes('energia') || normalized.includes('agua')) {
    return 'Casa';
  }
  if (normalized.includes('cinema') || normalized.includes('lazer') || normalized.includes('viagem')) {
    return 'Lazer';
  }
  return 'Outros';
}

function normalizeAmount(raw: unknown): number | null {
  if (typeof raw === 'number' && Number.isFinite(raw) && raw > 0) {
    return Math.round(raw * 100) / 100;
  }
  if (typeof raw === 'string') {
    const cleaned = raw.replace(/[^\d.,]/g, '');
    if (!cleaned) return null;
    const normalized =
      cleaned.includes(',') && cleaned.includes('.')
        ? cleaned.replace(/\./g, '').replace(',', '.')
        : cleaned.replace(',', '.');
    const parsed = Number(normalized);
    if (Number.isFinite(parsed) && parsed > 0) {
      return Math.round(parsed * 100) / 100;
    }
  }
  return null;
}

function normalizeDate(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();

  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    return trimmed;
  }

  const brMatch = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(trimmed);
  if (brMatch) {
    return `${brMatch[3]}-${brMatch[2]}-${brMatch[1]}`;
  }

  return null;
}

export async function extractReceiptData(file: File): Promise<ReceiptExtractionResult> {
  const apiKey = getGeminiApiKey();
  if (!apiKey) {
    throw new MissingGeminiKeyError();
  }

  const encoded = await prepareImageForGemini(file);

  const prompt = `Analise esta imagem de nota fiscal, cupom fiscal ou recibo brasileiro e extraia as informações principais.
Retorne APENAS um objeto JSON válido com exatamente as chaves:
- "valor_total": número decimal com o valor total pago (ex: 84.90). Use null se não for possível identificar.
- "estabelecimento": nome limpo e legível do estabelecimento ou loja (ex: "Supermercado Extra"). Use string vazia se não identificar.
- "data": data da compra no formato ISO "YYYY-MM-DD" (ex: "2025-03-14"). Use null se não identificar.
- "categoria_sugerida": escolha EXATAMENTE UMA das opções: "Alimentação", "Mercado", "Transporte", "Casa", "Lazer", "Saúde" ou "Outros".`;

  const requestBody = {
    contents: [
      {
        parts: [
          { text: prompt },
          {
            inline_data: {
              mime_type: encoded.mimeType,
              data: encoded.base64,
            },
          },
        ],
      },
    ],
    generationConfig: {
      temperature: 0.1,
      responseMimeType: 'application/json',
      responseSchema: {
        type: 'OBJECT',
        properties: {
          valor_total: { type: 'NUMBER', nullable: true },
          estabelecimento: { type: 'STRING' },
          data: { type: 'STRING', nullable: true },
          categoria_sugerida: {
            type: 'STRING',
            enum: EXPENSE_CATEGORIES,
          },
        },
        required: ['valor_total', 'estabelecimento', 'data', 'categoria_sugerida'],
      },
    },
  };

  let lastErrorMessage = 'Não foi possível comunicar com a API do Gemini.';

  for (const model of GEMINI_MODELS) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(requestBody),
    });

    if (response.status === 404) {
      lastErrorMessage = `Modelo ${model} indisponível; tentando alternativa.`;
      continue;
    }

    if (!response.ok) {
      let apiMsg = '';
      try {
        const errJson = (await response.json()) as { error?: { message?: string } };
        apiMsg = errJson.error?.message ?? '';
      } catch {
        // Ignora erro ao parsear corpo
      }

      if (response.status === 400 || response.status === 403) {
        throw new Error(
          apiMsg
            ? `Erro na API do Gemini: ${apiMsg}`
            : 'Chave da API do Gemini inválida ou sem permissão. Verifique o arquivo .env.'
        );
      }

      if (response.status === 429) {
        throw new Error('Limite de requisições do Gemini atingido. Aguarde alguns instantes e tente novamente.');
      }

      throw new Error(apiMsg || `Erro HTTP ${response.status} ao analisar a nota fiscal.`);
    }

    const payload = (await response.json()) as {
      candidates?: Array<{
        content?: {
          parts?: Array<{ text?: string }>;
        };
      }>;
    };

    const rawText = payload.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) {
      throw new Error('A IA não conseguiu extrair texto dessa imagem. Tente uma foto mais nítida.');
    }

    const cleanJson = rawText
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/\s*```$/i, '')
      .trim();

    let parsed: Record<string, unknown>;
    try {
      parsed = JSON.parse(cleanJson) as Record<string, unknown>;
    } catch {
      throw new Error('Resposta inesperada ao ler a nota. Tente tirar a foto em um local bem iluminado.');
    }

    return {
      valor_total: normalizeAmount(parsed.valor_total),
      estabelecimento:
        typeof parsed.estabelecimento === 'string' ? parsed.estabelecimento.trim() : '',
      data: normalizeDate(parsed.data),
      categoria_sugerida: normalizeCategory(parsed.categoria_sugerida),
    };
  }

  throw new Error(lastErrorMessage);
}

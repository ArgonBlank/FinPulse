import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  ImagePlus,
  Loader2,
  RefreshCw,
  ScanLine,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  extractReceiptData,
  isGeminiConfigured,
  MissingGeminiKeyError,
} from '../services/geminiReceiptService';
import type { ReceiptExtractionResult } from '../types/finance';
import { formatCurrency, formatDateBR } from '../utils/formatters';

interface ReceiptScannerProps {
  onExtracted: (result: ReceiptExtractionResult) => void;
}

export function ReceiptScanner({ onExtracted }: ReceiptScannerProps) {
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [missingKeyWarning, setMissingKeyWarning] = useState(!isGeminiConfigured());
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [lastResult, setLastResult] = useState<ReceiptExtractionResult | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const runExtraction = async (file: File) => {
    setErrorMessage(null);
    setLastResult(null);

    if (!isGeminiConfigured()) {
      setMissingKeyWarning(true);
      return;
    }

    setMissingKeyWarning(false);
    setIsAnalyzing(true);

    try {
      const result = await extractReceiptData(file);
      setLastResult(result);
      onExtracted(result);
    } catch (err) {
      if (err instanceof MissingGeminiKeyError) {
        setMissingKeyWarning(true);
      } else {
        setErrorMessage(
          err instanceof Error
            ? err.message
            : 'Não foi possível ler a nota fiscal. Preencha os dados manualmente.'
        );
      }
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    const nextUrl = URL.createObjectURL(file);
    setSelectedFile(file);
    setPreviewUrl(nextUrl);

    void runExtraction(file);
  };

  const handleClear = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(null);
    setPreviewUrl(null);
    setErrorMessage(null);
    setLastResult(null);
  };

  return (
    <section className="glass-card rounded-2xl p-5 border-cyan-500/25 relative overflow-hidden">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-400/60 to-transparent" />

      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center shrink-0">
            <ScanLine className="h-4 w-4 text-cyan-400" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-zinc-100 flex items-center gap-1.5">
              Leitor de Nota Fiscal com IA
              <Sparkles className="h-3.5 w-3.5 text-cyan-400" />
            </h3>
            <p className="text-xs text-zinc-400 mt-0.5">
              Tire foto do cupom ou envie uma imagem para preencher o formulário automaticamente.
            </p>
          </div>
        </div>
      </div>

      {/* Inputs de arquivo ocultos: câmera traseira e galeria */}
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFileChange}
        className="hidden"
      />
      <input
        ref={galleryInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />

      {/* Aviso amigável caso VITE_GEMINI_API_KEY não esteja configurada */}
      {missingKeyWarning && (
        <div className="mt-4 rounded-xl bg-amber-500/10 border border-amber-500/30 p-3.5 text-xs text-amber-200/95 space-y-1.5">
          <div className="flex items-center gap-2 font-semibold text-amber-300">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>Chave da API do Gemini não configurada</span>
          </div>
          <p className="leading-relaxed text-amber-100/80">
            Para ativar a leitura automática da nota, crie um arquivo{' '}
            <code className="px-1.5 py-0.5 rounded bg-zinc-950/80 text-cyan-300 font-mono">
              .env
            </code>{' '}
            na raiz do projeto (baseado no{' '}
            <code className="px-1.5 py-0.5 rounded bg-zinc-950/80 text-cyan-300 font-mono">
              .env.example
            </code>
            ) e defina{' '}
            <code className="px-1.5 py-0.5 rounded bg-zinc-950/80 text-cyan-300 font-mono">
              VITE_GEMINI_API_KEY=sua_chave
            </code>
            , reiniciando o servidor em seguida. Você pode enviar a foto para consulta e preencher os campos manualmente normalmente.
          </p>
        </div>
      )}

      {/* Botões de ação */}
      <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => cameraInputRef.current?.click()}
          disabled={isAnalyzing}
          className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 disabled:opacity-60 text-zinc-950 font-bold text-sm py-3 px-4 shadow-glow transition active:scale-[0.98]"
        >
          <Camera className="h-4 w-4" />
          Tirar Foto da Nota
        </button>

        <button
          type="button"
          onClick={() => galleryInputRef.current?.click()}
          disabled={isAnalyzing}
          className="flex items-center justify-center gap-2 rounded-xl bg-zinc-950/90 hover:bg-zinc-800/90 border border-zinc-700/90 disabled:opacity-60 text-zinc-100 font-semibold text-sm py-3 px-4 transition active:scale-[0.98]"
        >
          <ImagePlus className="h-4 w-4 text-cyan-400" />
          Enviar da Galeria
        </button>
      </div>

      {/* Preview da nota e status da leitura */}
      {previewUrl && (
        <div className="mt-4 rounded-xl bg-zinc-950/90 border border-zinc-800 p-3 space-y-3">
          <div className="flex flex-col sm:flex-row gap-3.5 items-start">
            <div className="relative w-full sm:w-32 h-44 sm:h-36 rounded-lg overflow-hidden bg-zinc-900 border border-zinc-800 shrink-0">
              <img
                src={previewUrl}
                alt="Preview da nota fiscal"
                className="w-full h-full object-cover"
              />
              {isAnalyzing && (
                <div className="absolute inset-0 bg-zinc-950/75 backdrop-blur-sm flex flex-col items-center justify-center gap-2 text-cyan-300">
                  <Loader2 className="h-6 w-6 animate-spin" />
                  <span className="text-[11px] font-semibold">Lendo nota...</span>
                </div>
              )}
            </div>

            <div className="flex-1 w-full space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-zinc-300 truncate">
                  {selectedFile?.name || 'Foto da nota fiscal'}
                </span>
                <div className="flex items-center gap-1.5 shrink-0">
                  {selectedFile && !isAnalyzing && !missingKeyWarning && (
                    <button
                      type="button"
                      onClick={() => void runExtraction(selectedFile)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium bg-zinc-900 border border-zinc-700 text-cyan-300 hover:bg-zinc-800 transition"
                    >
                      <RefreshCw className="h-3 w-3" />
                      Reanalisar
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleClear}
                    aria-label="Remover foto"
                    className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10 transition"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {isAnalyzing && (
                <p className="text-xs text-cyan-300 flex items-center gap-2">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Extraindo valor, estabelecimento, data e categoria com Gemini...
                </p>
              )}

              {lastResult && !isAnalyzing && (
                <div className="rounded-lg bg-emerald-500/10 border border-emerald-500/25 p-2.5 space-y-1.5">
                  <p className="text-xs font-semibold text-emerald-300 flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Nota lida com sucesso! Revise os campos abaixo.
                  </p>
                  <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[11px] text-zinc-300">
                    <span>
                      Valor:{' '}
                      <strong className="text-zinc-100 tabular-nums">
                        {lastResult.valor_total !== null
                          ? formatCurrency(lastResult.valor_total)
                          : 'Não identificado'}
                      </strong>
                    </span>
                    <span>
                      Data:{' '}
                      <strong className="text-zinc-100 tabular-nums">
                        {lastResult.data ? formatDateBR(lastResult.data) : 'Hoje'}
                      </strong>
                    </span>
                    <span className="col-span-2 truncate">
                      Local:{' '}
                      <strong className="text-zinc-100">
                        {lastResult.estabelecimento || 'Não identificado'}
                      </strong>
                    </span>
                    <span className="col-span-2">
                      Categoria sugerida:{' '}
                      <strong className="text-cyan-300">
                        {lastResult.categoria_sugerida}
                      </strong>
                    </span>
                  </div>
                </div>
              )}

              {errorMessage && !isAnalyzing && (
                <p className="text-xs text-rose-300 bg-rose-500/10 border border-rose-500/25 rounded-lg px-3 py-2">
                  {errorMessage}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

import "server-only";

/**
 * Client du LLM du SSP Cloud (Open WebUI, format OpenAI ; voir D-REC-01 et T-REC-02).
 * Appel HTTP direct (`fetch`), côté serveur uniquement : la clé ne quitte jamais le serveur.
 * Toute panne (variable manquante, délai, réponse invalide) renvoie `null` : l'appelant se replie.
 */

interface LlmConfig {
  baseUrl: string;
  apiKey: string;
  model: string;
}

/** Configuration lue dans `web/.env.local` ; `null` si une variable manque (le LLM est alors ignoré). */
export function llmConfig(): LlmConfig | null {
  const baseUrl = process.env.LLM_BASE_URL?.replace(/\/+$/, "");
  const apiKey = process.env.LLM_API_KEY;
  const model = process.env.LLM_MODEL;
  return baseUrl && apiKey && model ? { baseUrl, apiKey, model } : null;
}

interface JsonChatRequest {
  system: string;
  user: string;
  /** Schéma JSON imposé à la réponse (`response_format` strict) */
  schema: Record<string, unknown>;
  schemaName: string;
  timeoutMs: number;
}

/** Envoie une conversation et renvoie la réponse JSON analysée, ou `null` en cas de problème. */
export async function chatJson(request: JsonChatRequest): Promise<{ data: unknown; model: string } | null> {
  const config = llmConfig();
  if (config === null) return null;
  try {
    const response = await fetch(`${config.baseUrl}/chat/completions`, {
      method: "POST",
      headers: { Authorization: `Bearer ${config.apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: config.model,
        temperature: 0,
        messages: [
          { role: "system", content: request.system },
          { role: "user", content: request.user },
        ],
        response_format: { type: "json_schema", json_schema: { name: request.schemaName, schema: request.schema, strict: true } },
        // Qwen : sans raisonnement, la réponse arrive en moins d'une seconde (T-REC-02)
        chat_template_kwargs: { enable_thinking: false },
      }),
      signal: AbortSignal.timeout(request.timeoutMs),
      cache: "no-store",
    });
    if (!response.ok) {
      console.error(`[reco/llm] réponse HTTP ${response.status}`);
      return null;
    }
    const body: unknown = await response.json();
    const content = (body as { choices?: { message?: { content?: unknown } }[] }).choices?.[0]?.message?.content;
    if (typeof content !== "string") return null;
    return { data: JSON.parse(content), model: config.model };
  } catch (error: unknown) {
    // Délai dépassé, réseau de l'école injoignable ou JSON invalide : l'appelant se replie sur les mots-clés.
    console.error("[reco/llm] appel impossible :", error instanceof Error ? error.message : error);
    return null;
  }
}

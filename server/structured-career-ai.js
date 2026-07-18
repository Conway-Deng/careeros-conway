const SILICONFLOW_TIMEOUT_MS = 45000;

class ProviderError extends Error {
  constructor(category, status = null) {
    super(category);
    this.category = category;
    this.status = status;
  }
}

function parseModelJson(content) {
  const text = typeof content === "string" ? content.trim().slice(0, 30000) : "";
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start < 0 || end < start) throw new ProviderError("provider_json_parse_failed");
  try {
    return JSON.parse(text.slice(start, end + 1));
  } catch {
    throw new ProviderError("provider_json_parse_failed");
  }
}

function categoryForStatus(status) {
  if (status === 401) return "provider_auth_failed";
  if (status === 403) return "provider_forbidden";
  if (status === 429) return "provider_rate_limited";
  if (status === 408) return "provider_timeout";
  if (status >= 400 && status < 500) return "provider_bad_request";
  return "provider_overloaded";
}

function logDiagnostic(scope, model, startedAt, values = {}) {
  console.log(JSON.stringify({
    event: "siliconflow_diagnostic",
    scope,
    model,
    upstreamStatus: values.upstreamStatus ?? null,
    safeMessage: values.category || "provider_network_error",
    elapsedMs: Math.max(0, Date.now() - startedAt),
    choicesCount: Math.max(0, values.choicesCount || 0),
    contentLength: Math.max(0, values.contentLength || 0),
    reasoningLength: Math.max(0, values.reasoningLength || 0),
    category: values.category || "provider_network_error",
  }));
}

async function requestStructuredCareerAnalysis({ config, scope, prompt, normalize }) {
  const model = config.model || "Qwen/Qwen3-8B";
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), SILICONFLOW_TIMEOUT_MS);
  const startedAt = Date.now();
  try {
    const response = await fetch(`${config.baseUrl.replace(/\/+$/, "")}/chat/completions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${config.apiKey}` },
      body: JSON.stringify({
        model,
        messages: [{ role: "user", content: prompt }],
        temperature: 0.2,
        max_tokens: 1600,
        stream: false,
        enable_thinking: false,
      }),
      signal: controller.signal,
    });
    if (!response.ok) throw new ProviderError(categoryForStatus(response.status), response.status);
    let payload;
    try { payload = await response.json(); } catch { throw new ProviderError("provider_json_parse_failed", response.status); }
    const choicesCount = Array.isArray(payload?.choices) ? payload.choices.length : 0;
    const content = payload?.choices?.[0]?.message?.content;
    const reasoning = payload?.choices?.[0]?.message?.reasoning_content || payload?.choices?.[0]?.message?.reasoning || "";
    const contentLength = typeof content === "string" ? content.length : 0;
    const reasoningLength = typeof reasoning === "string" ? reasoning.length : 0;
    if (!contentLength) throw new ProviderError("provider_empty_content", response.status);
    const result = normalize(parseModelJson(content), model);
    logDiagnostic(scope, model, startedAt, { upstreamStatus: response.status, choicesCount, contentLength, reasoningLength, category: "provider_success" });
    return result;
  } catch (error) {
    const category = controller.signal.aborted || error?.name === "AbortError" ? "provider_timeout" : error?.category || "provider_network_error";
    logDiagnostic(scope, model, startedAt, { upstreamStatus: error?.status, category });
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

module.exports = { SILICONFLOW_TIMEOUT_MS, parseModelJson, requestStructuredCareerAnalysis };

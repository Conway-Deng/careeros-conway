const SILICONFLOW_TIMEOUT_MS = 45000;
const SILICONFLOW_MAX_ATTEMPTS = 2;
const SILICONFLOW_RETRY_BACKOFF_MS = 500;

class ProviderError extends Error {
  constructor(category, status = null, options = {}) {
    super(category);
    this.name = "ProviderError";
    this.category = category;
    this.status = status;
    this.code = options.code || "";
    this.retryable = options.retryable === true;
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

function safeCode(value) {
  const code = typeof value === "string" ? value.toUpperCase().replace(/[^A-Z0-9_-]/g, "").slice(0, 80) : "";
  return code;
}

function networkDetails(error, controller) {
  const cause = error?.cause && typeof error.cause === "object" ? error.cause : {};
  const errorCode = safeCode(error?.code || cause?.code);
  const aborted = controller.signal.aborted || error?.name === "AbortError";
  const timedOut = controller.signal.aborted;
  if (error instanceof ProviderError) {
    return {
      category:error.category,
      upstreamStatus:error.status,
      errorName:error.name,
      errorCode:safeCode(error.code) || (error.status ? `HTTP_${error.status}` : ""),
      timedOut,
      aborted,
      retryable:error.retryable || error.status === 408 || error.status === 429 || error.status >= 500
    };
  }
  const fetchFailed = error instanceof TypeError || /fetch failed|network|socket/i.test(String(error?.message || ""));
  const transientCode = /^(?:ECONNRESET|ETIMEDOUT|ENOTFOUND|EAI_AGAIN|UND_ERR_CONNECT_TIMEOUT|UND_ERR_SOCKET|UND_ERR_HEADERS_TIMEOUT)$/i.test(errorCode);
  return {
    category:timedOut || aborted ? "provider_timeout" : "provider_network_error",
    upstreamStatus:null,
    errorName:typeof error?.name === "string" ? error.name.slice(0, 80) : "Error",
    errorCode,
    timedOut,
    aborted,
    retryable:timedOut || aborted || transientCode || fetchFailed
  };
}

function logDiagnostic(scope, model, attempt, startedAt, values = {}) {
  console.log(JSON.stringify({
    event: "siliconflow_diagnostic",
    scope,
    model,
    attempt,
    elapsedMs: Math.max(0, Date.now() - startedAt),
    upstreamStatus: values.upstreamStatus ?? null,
    errorName: values.errorName || "",
    errorCode: values.errorCode || "",
    safeMessage: values.category || "provider_network_error",
    category: values.category || "provider_network_error",
    timedOut: values.timedOut === true,
    aborted: values.aborted === true,
  }));
}

async function requestStructuredCareerAnalysis({
  config,
  scope,
  prompt,
  normalize,
  fetchImpl = globalThis.fetch,
  sleepImpl = (duration) => new Promise((resolve) => setTimeout(resolve, duration)),
  timeoutMs = SILICONFLOW_TIMEOUT_MS,
}) {
  const model = config.model || "Qwen/Qwen3-8B";
  for (let attempt = 1; attempt <= SILICONFLOW_MAX_ATTEMPTS; attempt += 1) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), timeoutMs);
    const startedAt = Date.now();
    try {
      const response = await fetchImpl(`${config.baseUrl.replace(/\/+$/, "")}/chat/completions`, {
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
      if (!response.ok) {
        const retryable = response.status === 408 || response.status === 429 || response.status >= 500;
        throw new ProviderError(categoryForStatus(response.status), response.status, { code:`HTTP_${response.status}`, retryable });
      }
      let payload;
      try { payload = await response.json(); } catch { throw new ProviderError("provider_json_parse_failed", response.status); }
      const content = payload?.choices?.[0]?.message?.content;
      if (typeof content !== "string" || !content.trim()) throw new ProviderError("provider_empty_content", response.status);
      let result;
      try { result = normalize(parseModelJson(content), model); }
      catch (error) {
        if (error instanceof ProviderError) throw error;
        throw new ProviderError("provider_invalid_schema", response.status);
      }
      logDiagnostic(scope, model, attempt, startedAt, { upstreamStatus:response.status, category:"provider_success" });
      return result;
    } catch (error) {
      const details = networkDetails(error, controller);
      logDiagnostic(scope, model, attempt, startedAt, details);
      if (attempt >= SILICONFLOW_MAX_ATTEMPTS || !details.retryable) {
        if (error instanceof ProviderError) throw error;
        throw new ProviderError(details.category, details.upstreamStatus, { code:details.errorCode });
      }
    } finally {
      clearTimeout(timeout);
    }
    await sleepImpl(SILICONFLOW_RETRY_BACKOFF_MS);
  }
  throw new ProviderError("provider_network_error");
}

module.exports = {
  ProviderError,
  SILICONFLOW_MAX_ATTEMPTS,
  SILICONFLOW_RETRY_BACKOFF_MS,
  SILICONFLOW_TIMEOUT_MS,
  networkDetails,
  parseModelJson,
  requestStructuredCareerAnalysis,
};

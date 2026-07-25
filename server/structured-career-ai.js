const SILICONFLOW_TIMEOUT_MS = 45000;
const SILICONFLOW_MAX_ATTEMPTS = 2;
const SILICONFLOW_RETRY_BACKOFF_MS = 500;
const SILICONFLOW_STRUCTURED_MAX_TOKENS = 3200;
const STRUCTURED_SYSTEM_PROMPT = "Return exactly one valid JSON object matching the requested schema. Output JSON only, with no Markdown, commentary, or text before or after the object.";

class ProviderError extends Error {
  constructor(category, status = null, options = {}) {
    super(category);
    this.name = "ProviderError";
    this.category = category;
    this.status = status;
    this.code = options.code || "";
    this.retryable = options.retryable === true;
    this.attemptCount = Number.isInteger(options.attemptCount) ? options.attemptCount : 0;
  }
}

function valueType(value) {
  if (value === null) return "null";
  if (Array.isArray(value)) return "array";
  return typeof value;
}

function textFromParts(value) {
  if (typeof value === "string") return value;
  if (!Array.isArray(value)) return "";
  return value.map((part) => {
    if (typeof part === "string") return part;
    if (!part || typeof part !== "object") return "";
    if (typeof part.text === "string") return part.text;
    if (typeof part.text?.value === "string") return part.text.value;
    if (typeof part.content === "string") return part.content;
    return "";
  }).join("");
}

function parseJsonCandidate(candidate) {
  let parsed = candidate;
  for (let depth = 0; depth < 3; depth += 1) {
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) return parsed;
    if (typeof parsed !== "string") return null;
    try {
      parsed = JSON.parse(parsed.trim());
    } catch {
      return null;
    }
  }
  return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : null;
}

function objectCandidates(text) {
  const candidates = [];
  let start = -1;
  let depth = 0;
  let quoted = false;
  let escaped = false;
  for (let index = 0; index < text.length; index += 1) {
    const character = text[index];
    if (quoted) {
      if (escaped) escaped = false;
      else if (character === "\\") escaped = true;
      else if (character === "\"") quoted = false;
      continue;
    }
    if (character === "\"") {
      quoted = true;
      continue;
    }
    if (character === "{") {
      if (depth === 0) start = index;
      depth += 1;
    } else if (character === "}" && depth > 0) {
      depth -= 1;
      if (depth === 0 && start >= 0) candidates.push(text.slice(start, index + 1));
    }
  }
  return candidates;
}

function parseStructuredModelContent(content, options = {}) {
  if (typeof content !== "string") throw new ProviderError("provider_empty_content");
  const maxLength = Number.isInteger(options.maxLength) && options.maxLength > 0 ? options.maxLength : 50000;
  const text = content.replace(/^\uFEFF/, "").trim();
  if (!text) throw new ProviderError("provider_empty_content");
  if (text.length > maxLength) throw new ProviderError("provider_json_parse_failed");

  const direct = parseJsonCandidate(text);
  if (direct) return direct;

  const fenced = text.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  if (fenced) {
    const parsed = parseJsonCandidate(fenced[1]);
    if (parsed) return parsed;
  }

  const candidates = objectCandidates(text);
  if (candidates.length === 1) {
    const parsed = parseJsonCandidate(candidates[0]);
    if (parsed) return parsed;
  }
  throw new ProviderError("provider_json_parse_failed");
}

const parseModelJson = parseStructuredModelContent;

function safeKeys(value) {
  return value && typeof value === "object"
    ? Object.keys(value).filter((key) => /^[A-Za-z0-9_-]{1,60}$/.test(key)).slice(0, 30)
    : [];
}

function responseShape(payload) {
  const choices = Array.isArray(payload?.choices) ? payload.choices : [];
  const choice = choices[0];
  const message = choice?.message;
  const content = message?.content;
  const reasoning = message?.reasoning_content;
  const contentText = textFromParts(content);
  const reasoningText = textFromParts(reasoning);
  return {
    topLevelKeys:safeKeys(payload),
    choicesPresent:Array.isArray(payload?.choices),
    choicesCount:choices.length,
    choiceKeys:safeKeys(choice),
    messageKeys:safeKeys(message),
    finishReason:typeof choice?.finish_reason === "string" ? choice.finish_reason.slice(0, 60) : "",
    contentType:valueType(content),
    contentLength:contentText.length,
    contentNull:content === null,
    contentEmpty:contentText.trim().length === 0,
    reasoningType:valueType(reasoning),
    reasoningLength:reasoningText.length,
    reasoningNull:reasoning === null,
    reasoningEmpty:reasoningText.trim().length === 0,
    toolCallsPresent:Array.isArray(message?.tool_calls) && message.tool_calls.length > 0,
  };
}

function logResponseShape(scope, model, attempt, status, payload) {
  console.log(JSON.stringify({
    event:"siliconflow_response_shape",
    scope,
    model,
    attempt,
    upstreamStatus:status,
    ...responseShape(payload),
  }));
}

function modelOutput(payload) {
  const message = payload?.choices?.[0]?.message;
  if (!message || typeof message !== "object") throw new ProviderError("provider_empty_content");
  const content = textFromParts(message.content);
  if (content.trim()) return content;
  const reasoning = textFromParts(message.reasoning_content);
  if (reasoning.trim()) return reasoning;
  throw new ProviderError("provider_empty_content");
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
  const diagnostic = {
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
  };
  console.log(JSON.stringify(diagnostic));
  return diagnostic;
}

async function requestStructuredCareerAnalysis({
  config,
  scope,
  prompt,
  normalize,
  fetchImpl = globalThis.fetch,
  sleepImpl = (duration) => new Promise((resolve) => setTimeout(resolve, duration)),
  timeoutMs = SILICONFLOW_TIMEOUT_MS,
  maxTokens = SILICONFLOW_STRUCTURED_MAX_TOKENS,
  maxAttempts = SILICONFLOW_MAX_ATTEMPTS,
  retryOnTimeout = true,
  onDiagnostic = null,
}) {
  const model = config.model || "Qwen/Qwen3-8B";
  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), timeoutMs);
    const startedAt = Date.now();
    try {
      const response = await fetchImpl(`${config.baseUrl.replace(/\/+$/, "")}/chat/completions`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${config.apiKey}` },
        body: JSON.stringify({
          model,
          messages: [
            { role: "system", content:STRUCTURED_SYSTEM_PROMPT },
            { role: "user", content:prompt },
          ],
          response_format: { type:"json_object" },
          temperature: 0,
          max_tokens: maxTokens,
          stream: false,
          enable_thinking: false,
          n: 1,
        }),
        signal: controller.signal,
      });
      if (!response.ok) {
        const retryable = response.status === 408 || response.status === 429 || response.status >= 500;
        throw new ProviderError(categoryForStatus(response.status), response.status, { code:`HTTP_${response.status}`, retryable });
      }
      let payload;
      try { payload = await response.json(); } catch { throw new ProviderError("provider_json_parse_failed", response.status); }
      logResponseShape(scope, model, attempt, response.status, payload);
      let result;
      try { result = normalize(parseModelJson(modelOutput(payload)), model); }
      catch (error) {
        if (error instanceof ProviderError) throw error;
        throw new ProviderError("provider_invalid_schema", response.status);
      }
      const diagnostic = logDiagnostic(scope, model, attempt, startedAt, { upstreamStatus:response.status, category:"provider_success" });
      if (typeof onDiagnostic === "function") onDiagnostic(diagnostic);
      return result;
    } catch (error) {
      const details = networkDetails(error, controller);
      const diagnostic = logDiagnostic(scope, model, attempt, startedAt, details);
      if (typeof onDiagnostic === "function") onDiagnostic(diagnostic);
      const retryable = details.retryable && (retryOnTimeout || !details.timedOut);
      if (attempt >= maxAttempts || !retryable) {
        if (error instanceof ProviderError) {
          error.attemptCount = attempt;
          throw error;
        }
        throw new ProviderError(details.category, details.upstreamStatus, { code:details.errorCode, attemptCount:attempt });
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
  SILICONFLOW_STRUCTURED_MAX_TOKENS,
  SILICONFLOW_TIMEOUT_MS,
  networkDetails,
  modelOutput,
  parseModelJson,
  parseStructuredModelContent,
  responseShape,
  requestStructuredCareerAnalysis,
};

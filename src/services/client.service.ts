import axios, {
  type AxiosRequestConfig,
  type AxiosResponse,
} from "axios";

export interface HttpStreamCallbacks<T> {
  onData?: (data: T) => void;
  onError?: (error: unknown) => void;
  onStop?: () => void;
}

export interface HttpStreamRequest {
  url: string;
  method?: string;
  headers?: Record<string, string>;
  params?: Record<string, unknown>;
  data?: unknown;
}

export class HttpStream<T = unknown> {
  private controller: AbortController | null = null;
  private running = false;

  constructor(
    private callbacks: HttpStreamCallbacks<T> = {}
  ) { }

  async start(config: HttpStreamRequest): Promise<void> {
    this.stop();

    const controller = new AbortController();
    this.controller = controller;
    this.running = true;

    try {
      const url = new URL(config.url);

      if (config.params) {
        for (const [key, value] of Object.entries(config.params)) {
          if (value != null) {
            url.searchParams.append(key, String(value));
          }
        }
      }

      const method = (config.method ?? "GET").toUpperCase();

      const response = await fetch(url.toString(), {
        method,
        headers: config.headers,
        body: method === "GET" || method === "HEAD"
          ? undefined
          : typeof config.data === "string"
            ? config.data
            : JSON.stringify(config.data),
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error(
          `HTTP ${response.status}: ${response.statusText}`
        );
      }

      if (!response.body) {
        throw new Error("Response body is empty");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      let buffer = "";
      let eventData: string[] = [];

      const dispatchEvent = () => {
        if (eventData.length === 0) return;

        const data = eventData.join("\n");
        eventData = [];

        if (data === "[DONE]") return;

        try {
          const parsed = JSON.parse(data) as T;
          this.callbacks.onData?.(parsed);
        } catch (error) {
          this.callbacks.onError?.(
            new Error(`Invalid SSE JSON: ${data}`)
          );
        }
      };

      const processLine = (line: string) => {
        // SSE event delimiter
        if (line === "") {
          dispatchEvent();
          return;
        }

        // Ignore comments / heartbeat
        if (line.startsWith(":")) return;

        // SSE data field
        if (line.startsWith("data:")) {
          eventData.push(line.slice(5).trimStart());
        }
      };

      while (true) {
        const { done, value } = await reader.read();

        if (controller.signal.aborted || done) break;

        buffer += decoder.decode(value, { stream: true });

        // Normalize CRLF and CR to LF
        buffer = buffer.replace(/\r\n/g, "\n").replace(/\r/g, "\n");

        const lines = buffer.split("\n");

        // Keep unfinished line in buffer
        buffer = lines.pop() ?? "";

        for (const line of lines) {
          processLine(line);
        }
      }

      // Flush remaining decoder bytes
      buffer += decoder.decode();

      if (buffer.length > 0) {
        processLine(buffer);
      }

      // Flush last pending event if stream ends without blank line
      dispatchEvent();

    } catch (error) {
      if (!controller.signal.aborted) {
        this.callbacks.onError?.(error);
      }
    } finally {
      if (this.controller === controller) {
        this.controller = null;
        this.running = false;
        this.callbacks.onStop?.();
      }
    }
  }

  stop(): void {
    this.controller?.abort();
  }

  get isRunning(): boolean {
    return this.running;
  }
}
# L09 Architecture Diagram

```mermaid
flowchart LR
    U["User Browser (Mobile / Desktop)"] -->|HTTPS| P["Cloudflare Pages\n(site/index.html - Hebrew RTL)"]
    U -->|fetch GET ?dish=N + CORS| W["Cloudflare Worker\n(worker/worker.js)"]
    W -->|JSON {dish, nuts, answer}| U

    subgraph LocalDemo["Localhost Quick Tunnel Demo (Temporary)"]
        L["Local HTTP Server\n127.0.0.1:8080\n(local/hello.html)"]
        CF["cloudflared.exe\nQuick Tunnel"]
        L <--> CF
    end

    U2["Public Internet User"] -->|Temporary trycloudflare.com HTTPS| CF
```

## Request Lifecycle (Nuts Checker)

```mermaid
sequenceDiagram
    participant B as Browser (Pages)
    participant W as Cloudflare Worker
    B->>W: GET /?dish=1 (CORS)
    W-->>B: 200 OK {"dish":"...","nuts":true,"answer":"..."}
    B->>W: GET /?dish=99
    W-->>B: 404 Not Found {"error":"Dish '99' not found..."}
```

# PR System Documentation

Everything about the project in one place: what it is, how to install it, how to use it day to day, how it works under the hood, and how to work on the code. The [README.md](README.md) is the short version aimed at people who just want to install and use it; this file is the full reference.

## Table of Contents

- [What it is](#o-que-é)
- [Installation](#instalação)
- [Day-to-day usage](#uso-do-dia-a-dia)
  - [The interactive menu](#o-menu-interativo)
- [Custom domain and HTTPS](#domínio-próprio-e-https)
- [Cloudflare Tunnel](#cloudflare-tunnel)
- [Command reference](#referência-de-comandos)
- [Environment variables](#variáveis-de-ambiente)
- [Where everything is stored](#onde-tudo-fica-guardado-e-o-formato)
- [How it works internally](#como-funciona-por-dentro)
- [Code map](#mapa-do-código-arquivo-por-arquivo)
- [How to work on the code](#como-mexer-no-código)
- [Common problems](#problemas-comuns)
- [Security](#segurança)
- [Known limitations](#limitações-conhecidas)

## What it is

**PR System** (the `pr` command) is a process manager for Linux servers — the combination of two tools that normally come separately:

- the **pm2** part: runs any command in the background, restarts itself if it crashes, keeps logs, and keeps running after you close the terminal or disconnect from SSH.
- the **nginx** + **certbot** part: a reverse proxy that receives requests on `80`/`443`, decides which project to route to based on the domain (`Host`), and issues/renews the HTTPS certificate on its own, via Let's Encrypt.

All in pure Node, **with zero third-party dependencies** — not in `package.json`, and none installed under the hood either. The ACME client (Let's Encrypt's protocol), the CSR encoding (ASN.1/DER), and the terminal interface are all implemented within the project itself.

Why this matters in practice:

- installing it means downloading a script and running it — it doesn't pull half of npm along with it;
- there's no attack surface from a compromised third-party package;
- the entire codebase (~3100 lines) fits into an afternoon's read, so it can be audited and understood end to end.

## Installation

### One command (recommended)

```bash
curl -fsSL https://raw.githubusercontent.com/Samuel-Jordesson/pr-register/main/install.sh | sh
```

Requirements: Linux and Node 20+. Run it again to update — the installer is idempotent.

Variables that change the installer's behavior:

| Variable | Effect |
| --- | --- |
| `PR_NODE=1` | installs Node via `nvm` if it's missing |
| `PR_SETCAP=1` | already grants access to ports 80/443 for `node` (avoids the `setcap` step later) |
| `PR_PREFIX=/path` | installs to a different prefix (default: `/usr/local` with sudo, `~/.local` without) |
| `PR_REF=v0.1.0` | installs a specific tag, branch, or commit instead of `main` |

A common example on a fresh VPS, getting everything ready at once:

```bash
curl -fsSL https://raw.githubusercontent.com/Samuel-Jordesson/pr-register/main/install.sh | PR_SETCAP=1 sh
```

### From a clone

```bash
git clone https://github.com/Samuel-Jordesson/pr-register.git
cd pr-register
sudo npm install -g . --prefix /usr/local     # or: sh install.sh
```

### Why it's not just `npm install -g .`

Ubuntu (and most distros) already has a `pr` command — the GNU coreutils text pager, at `/usr/bin/pr`. If npm is configured with the `/usr` prefix (common when Node comes from `apt`), the install fails:

```
npm error EEXIST: file already exists
npm error File exists: /usr/bin/pr
```

**Never use `--force`** in this case — it would overwrite a `dpkg`-managed binary. `install.sh` avoids the problem at the root: it installs to `/usr/local/bin`, which comes before `/usr/bin` in `PATH`, so the project's `pr` takes precedence and the coreutils one stays intact.

### What the installation creates

```
/usr/local/lib/pr-register/     source code (bin/, src/, assets/)
/usr/local/bin/pr               launcher: exec /path/to/node .../bin/pr.js "$@"
```

The launcher **pins the Node path used at install time**. This is intentional: it makes `pr` work the same whether run with `sudo`, with `nvm`, or under any `PATH` configuration, without depending on npm's global prefix. If you switch Node versions later, run the installer again to rewrite the launcher.

## Day-to-day usage

### The interactive menu

Typing just `pr`, with no arguments, opens a selection screen:

```
╭─ PR System ──────────────────────────────────────────────────────────╮
│ ██████╗ ██████╗ ███████╗██╗   ██╗███████╗████████╗███████╗███╗   ███╗ │
│ ██╔══██╗██╔══██╗██╔════╝╚██╗ ██╔╝██╔════╝╚══██╔══╝██╔════╝████╗ ████║ │
│ ██████╔╝██████╔╝███████╗ ╚████╔╝ ███████╗   ██║   █████╗  ██╔████╔██║ │
│ ██╔═══╝ ██╔══██╗╚════██║  ╚██╔╝  ╚════██║   ██║   ██╔══╝  ██║╚██╔╝██║ │
│ ██║     ██║  ██║███████║   ██║   ███████║   ██║   ███████╗██║ ╚═╝ ██║ │
│ ╚═╝     ╚═╝  ╚═╝╚══════╝   ╚═╝   ╚══════╝   ╚═╝   ╚══════╝╚═╝     ╚═╝ │
│                                                                       │
│ Rode qualquer projeto em segundo plano e publique                     │
│ cada um no seu próprio domínio, com HTTPS automático.                 │
│                                                                       │
│ versão 0.1.0  · zero dependências  · pr help para todos os comandos   │
╰───────────────────────────────────────────────────────────────────────╯

  o que você quer fazer?

  → registrar domínio         publica um projeto num domínio seu, com https
    rodar projeto             sobe um projeto em segundo plano
    conectar via Cloudflare   em breve
    sair

  ↑ ↓ para navegar · enter para escolher · esc para sair
```

- **registrar domínio** (register domain) — the same flow as `pr register`.
- **rodar projeto** (run project) — asks for the project folder (enter accepts the current folder; accepts `~`, a relative path, or an absolute path) and the startup command. The command comes pre-suggested: if there's a `package.json`, `pr` proposes `npm run dev`/`start`/`serve` based on the existing scripts; otherwise it recognizes `manage.py`, `artisan`, `go.mod`, `Cargo.toml`, or `index.html` and suggests the typical command for each. Enter accepts the suggestion.
- **conectar via Cloudflare** (connect via Cloudflare) — publishes the project through a Cloudflare tunnel, without needing a public IP or ports 80/443. See [Cloudflare Tunnel](#cloudflare-tunnel).

The brand banner is 69 columns wide: on a narrower terminal it's omitted, because cut in half it would look worse than absent — the rest of the header stays the same.

The menu only opens when there's a real terminal. In a pipe or script (`pr | cat`, cron), `pr` alone falls back to the help screen, so it doesn't hang waiting for a keypress. `pr menu` forces the menu.

### Starting a project

```bash
cd meu-projeto
pr npm run dev
```

The process name comes from the folder name. It works with **any command**, not just `npm`:

```bash
pr python3 -m http.server 3000
pr go run ./cmd/api
pr php artisan serve
pr start "npm run build && npm start" -n producao   # quotes when using && | > etc.
pr start "node server.js" -n api --cwd /outro/caminho
```

On startup, `pr` waits a few seconds to figure out which port the process listened on, and shows:

```
╭─ meu-projeto iniciado ────────────────────────╮
│ comando  npm run dev                          │
│ pasta    ~/code/meu-projeto                   │
╰───────────────────────────────────────────────╯

  ✔ rodando em http://localhost:5173
  logs: pr logs meu-projeto -f   ·   parar: pr stop meu-projeto
```

### Seeing what's running

```bash
pr list
```

```
╭─ processos ──────────────────────────────────────────────────────────╮
│ ID  NOME          STATUS  PORTA  NO AR    MEM  RESTARTS  COMANDO      │
├──────────────────────────────────────────────────────────────────────┤
│  0  ● meu-projeto online   5173    12m  126MB         0  npm run dev  │
│  1  ● api         online   3000     4h   88MB         2  npm start    │
├──────────────────────────────────────────────────────────────────────┤
│ 2 no ar · 0 fora do ar                                               │
╰──────────────────────────────────────────────────────────────────────╯
```

### Talking to a specific process

Every command that takes a "target" accepts a **name, numeric id, or a unique prefix of the name**:

```bash
pr stop api        # by name
pr stop 0          # by id
pr stop me         # prefix, if only one name starts with "me"
pr restart all     # all of them at once
```

### Logs

```bash
pr logs api           # last 30 lines
pr logs api -n 200    # last 200 lines
pr logs api -f         # follow live (ctrl+c to exit)
```

### Stopping, restarting, removing

```bash
pr restart api    # stops and brings it back up, with the same command/folder/name
pr stop api       # stops, but keeps it in the list as "stopped" (can be restarted later)
pr kill api       # alias for stop
pr delete api     # stops, removes from the list, and deletes the logs
pr clean          # removes everything already stopped from the list
```

## Custom domain and HTTPS

### Interactive flow

```bash
pr register
```

1. Shows the list of already-registered domains, with each one's status.
2. If there are running projects, opens a selector (arrows ↑↓, enter to choose, esc to cancel).
3. Asks for the domain (accepts `meuapp.com.br` or `https://meuapp.com.br`, normalizes it automatically).
4. Links the domain to the chosen project and shows the DNS records to paste into your registrar.
5. Starts the proxy (if it isn't running yet).

```
╭─ aponte meuapp.com.br para cá ────────────────────╮
│ Na Hostinger: Domínios → seu domínio → Zona DNS    │
│ No Registro.br: Meus domínios → DNS → Editar zona  │
│                                                    │
│ TIPO  NOME  VALOR            TTL                   │
│ A     @     203.0.113.45     3600                  │
│ A     www   203.0.113.45     3600                  │
╰────────────────────────────────────────────────────╯
```

Running `pr register` again (or `pr domains`, which only lists) shows you the current situation:

```
╭─ domínios ─────────────────────────────────────────────╮
│ DOMÍNIO          PROJETO    PORTA  SITUAÇÃO             │
├────────────────────────────────────────────────────────┤
│ ● meuapp.com.br  meu-app     3001  conectado            │
│ ● api.outro.com  api         4000  esperando o DNS      │
├────────────────────────────────────────────────────────┤
│ proxy no ar (pid 8123)                                  │
╰────────────────────────────────────────────────────────╯
```

| Dot | Meaning |
| --- | --- |
| 🔴 red | DNS doesn't point here yet, or the project is down |
| 🟡 yellow | DNS is correct, certificate is being issued (or there's a warning to resolve, like a duplicate A record) |
| 🟢 green | everything is ready, serving over `https://` |

### Domain ↔ project rules

- A project can have **multiple domains** — register each one with `pr register`.
- A domain can only point to **one** project at a time; registering it again while choosing another project **transfers** the domain.
- `www` is added automatically when it makes sense (it is not added if the domain already starts with `www.` or already has a subdomain).
- A subdomain that isn't explicitly registered (`api.meuapp.com.br`) falls back to the same project as the parent domain (`meuapp.com.br`), unless you register that subdomain to another project — in which case the exact match wins over the parent.

### Removing a domain

```bash
pr unregister meuapp.com.br    # or: pr unlink
```

Removes the link and deletes the local certificate.

### Proxy control

```bash
pr proxy status      # is it running? on which ip and ports?
pr proxy start        # starts it (ports 80 and 443 by default)
pr proxy stop         # stops it
pr proxy logs [-f] [n]   # what the proxy and Let's Encrypt are up to
```

### Privileged ports (80/443)

Ports below 1024 require privilege on Linux:

```bash
sudo setcap 'cap_net_bind_service=+ep' $(which node)   # grants node access, once
pr proxy start
```

or simply `sudo pr proxy start`. To test without touching any of that:

```bash
PR_HTTP_PORT=8080 PR_HTTPS_PORT=8443 pr proxy start
```

### What the server needs

- a public IP reachable from the internet (`pr proxy status` shows the detected IP);
- ports 80 and 443 open in the system firewall **and** in the provider's panel (VPS security group/firewall — these are separate things);
- the project listening on `0.0.0.0` or `127.0.0.1`, on the port shown by `pr list`;
- **a single A record** per domain, pointing to the server's IP (two A records on the same name make Let's Encrypt randomly pick which IP to validate, and issuance fails intermittently — `pr register` warns about this in the status column).

## Cloudflare Tunnel

This is the second way to publish a project — an alternative to `pr register`. Instead of the world hitting port 80 on your server, `cloudflared` opens an outbound connection and Cloudflare delivers the traffic through it.

When this is worth it over `pr register`:

| | `pr register` (own proxy) | `pr cloudflare` (tunnel) |
| --- | --- | --- |
| public IP on the server | required | **not required** |
| ports 80/443 open | required | **not required** |
| works behind NAT/CGNAT, home, Wi-Fi | no | **yes** |
| certificate | Let's Encrypt, issued by `pr` | Cloudflare's, automatic |
| domain needs to be | at any registrar | **on Cloudflare** |
| external dependency | none | `cloudflared` + Cloudflare account |

### Using it

```bash
pr cloudflare          # or via the menu: pr → conectar via Cloudflare
```

The first time, it asks for a credential. Two ways:

- **API Token** (recommended) — create one at <https://dash.cloudflare.com/profile/api-tokens>, under *Create Custom Token*, with these permissions:
  - `Account` · Cloudflare Tunnel · **Edit**
  - `Zone` · DNS · **Edit**
  - `Zone` · Zone · **Read**
- **Global API Key** — email + key; grants full account access, so prefer the token.

The credential is stored in `~/.pr/cloudflare.json` with `600` permissions. It's validated on the spot (and on every use), and the account is auto-discovered — if you have more than one, `pr` asks which one to use.

With the credential in place, the flow is straightforward:

1. choose the project (only the ones that are running appear, with the detected port);
2. choose the domain (the list comes from your Cloudflare account's active zones);
3. enter the address — enter uses the root domain, or type `app.seudominio.com`;
4. `pr` does the rest.

The "rest" is: downloading `cloudflared` if missing, creating the tunnel on your account, writing the credentials and the `config.yml`, creating the `CNAME` record pointing to `<id>.cfargotunnel.com` (proxied), and starting the connector as a process managed by `pr` itself.

```
  → criando o túnel pr-meuapp
  → configuração escrita em ~/.pr/cloudflare/<id>.yml
  → apontando efflar.com para o túnel
  → subindo o conector

  ✔ https://efflar.com → meuapp (porta 5055)
```

### Commands

| Command | What it does |
| --- | --- |
| `pr cloudflare` | the flow above (alias: `pr cf`) |
| `pr cloudflare list` | id, address, project, port, and state of each connector |
| `pr cloudflare kill <id>` | unlinks the domain from the project (aliases: `rm`, `delete`, `unlink`) |
| `pr cloudflare sync` | rewrites the tunnels with the current ports and restarts the connectors |
| `pr cloudflare login` | changes the credential |
| `pr cloudflare logout` | deletes the stored credential |

```
╭─ cloudflare ──────────────────────────────────────────────╮
│ ID  ENDEREÇO          PROJETO  PORTA  SITUAÇÃO             │
├────────────────────────────────────────────────────────────┤
│  0  ● efflar.com      loja      5077  conectado            │
│  1  ● app.efflar.com  loja      5077  conectado            │
├────────────────────────────────────────────────────────────┤
│ conta Minha Conta  ·  desvincular: pr cloudflare kill <id> │
╰────────────────────────────────────────────────────────────╯
```

In the listing, the dot shows the **real** state, read from the connector's log:

| | meaning |
| --- | --- |
| 🟢 green | connection registered at Cloudflare's edge — it's serving |
| 🟡 yellow | the connector started but hasn't registered yet (a rejected credential or blocked network are the common causes) |
| 🔴 red | the connector is stopped, or the project is down |

### Unlinking

```bash
pr cloudflare kill 1               # by id from the list
pr cloudflare kill app.efflar.com  # or by address
pr cloudflare kill loja            # or by project name
```

What happens, in this order:

1. **the DNS record is deleted on Cloudflare** — this is what actually takes the domain down;
2. the route disappears from the tunnel's `config.yml`;
3. if the tunnel still serves other addresses, the connector is restarted without that route;
4. if that was the last address, the connector is stopped and removed, the tunnel is deleted from your account, and its local files disappear.

The project itself keeps running — only the link with the domain goes away. To publish it again, on the same domain or a different one, just run `pr cloudflare`.

Without a stored credential, `pr` warns that the DNS record stayed on Cloudflare and only undoes the local side.

### How it's set up

The connector is an ordinary `pr` process, named `cf-<projeto>` — it shows up in `pr list`, restarts itself if it crashes, and `pr logs cf-<projeto> -f` shows what it's doing.

```
~/.pr/
├── cloudflare.json              # account credential (0600)
├── bin/cloudflared              # binary, if pr needed to download it
└── cloudflare/
    ├── tunnels.json             # links: hostname → project, port, tunnel
    ├── <tunnel-id>.json         # tunnel credential (0600)
    └── <tunnel-id>.yml          # ingress: hostname → http://localhost:port
```

It's **one tunnel per project** (`pr-<projeto>`). Publishing a second address on the same project reuses the tunnel and adds the route to the same `config.yml`, preserving the previous ones.

`cloudflared` is downloaded on demand, directly from the official repository, into `~/.pr/bin` — no `sudo` and no conflict with the package manager. If you already have `cloudflared` on your `PATH`, `pr` uses it.

### Mind the port

`config.yml` points to the port the project had at the moment it was published. If the project comes back on a different port, the tunnel ends up hitting the wrong place — run:

```bash
pr cloudflare sync
```

It re-reads the current ports, rewrites the configs, and restarts any connectors that changed.

## Command reference

The full reference is also built into the program itself:

```bash
pr help        # or: pr --help, pr -h, pr (with no arguments)
```

| Command | Aliases | What it does |
| --- | --- | --- |
| `pr` | `menu` | opens the interactive menu |
| `pr <command...>` | | runs the command in the current folder, in the background |
| `pr start "<cmd>" -n <name> [--cwd <folder>]` | | same, with a chosen name and/or folder |
| `pr list` | `ls`, `status` | processes, port, uptime, memory, restarts |
| `pr info <target>` | `show` | details of a process, including the log path |
| `pr logs <target> [-f] [-n N]` | `log` | process log |
| `pr restart <target\|all>` | | stops and brings it back up |
| `pr stop <target\|all>` | `kill` | stops, keeps it in the list |
| `pr delete <target\|all>` | `rm` | stops, removes from the list, and deletes logs |
| `pr clean` | | removes everything already stopped from the list |
| `pr register` | `domains` (list only) | links a domain to a project |
| `pr unregister <domain>` | `unlink` | removes the domain link, deletes the certificate |
| `pr proxy status\|start\|stop\|logs` | | controls the reverse proxy |
| `pr cloudflare` | `cf` | publishes through a Cloudflare tunnel |
| `pr cloudflare list\|sync\|login\|logout` | | Cloudflare tunnels and credential |
| `pr help` | `--help`, `-h` | this reference |
| `pr --version` | | installed version |

## Environment variables

| Variable | Default | Effect |
| --- | --- | --- |
| `PR_HOME` | `~/.pr` | where to store state, logs, and certificates |
| `PR_HTTP_PORT` | `80` | proxy's HTTP port |
| `PR_HTTPS_PORT` | `443` | proxy's HTTPS port |
| `PR_ACME_DIRECTORY` | Let's Encrypt production | a different ACME server — use [staging](https://letsencrypt.org/docs/staging-environment/) to test without spending the issuance quota |
| `PR_CF_API` | `https://api.cloudflare.com/client/v4` | Cloudflare API address (useful for testing against a mock) |
| `NO_COLOR` | — | disables terminal colors |

## Where everything is stored, and the format

Everything lives inside `PR_HOME` (default `~/.pr`):

```
~/.pr/
├── procs/<name>.json       # one file per process: pid, command, cwd, status, restarts...
├── logs/<name>.log         # combined stdout+stderr
├── logs/<name>-error.log   # stderr only
├── logs/_proxy.log         # proxy log and ACME issuances
├── domains.json            # [{ domain, process, www, createdAt, issuedAt, lastError }]
├── proxy.json              # { pid, startedAt, ports } — proxy daemon state
├── acme-account.pem        # ACME account key (created on first issuance)
├── certs/<domain>/
│   ├── key.pem
│   └── cert.pem
└── pages/                  # optional: custom 404.html and 502.html (see below)
```

None of this is a database — it's all plain JSON and text files, by design: you can inspect and edit it by hand in any emergency situation (`cat`, `jq`, an editor).

### Customizing the proxy's error pages

When someone accesses an unregistered domain (404) or a project that's down (502), the proxy shows a page with PR System's identity (dark background, logo, explanation). To use your own:

```bash
mkdir -p ~/.pr/pages
nano ~/.pr/pages/404.html    # and/or 502.html
```

The proxy uses the file as soon as it exists, with no restart needed.

## How it works internally

### Running a process (`pr <command>`)

1. `src/cli.js` parses the arguments: if the first word isn't a known subcommand (`list`, `stop`...), it treats everything as the command to run.
2. `src/runner.js#start()` builds the process record (name coming from the folder or from `-n`, sequential id, command, cwd) and writes it to `~/.pr/procs/<name>.json` via `src/store.js`.
3. A **supervisor** (`src/supervisor.js`) is launched **detached** (`detached: true`, a process independent of the terminal) running `node supervisor.js <name>`.
4. The supervisor:
   - reads the record, does a `spawn(command, { shell: true, detached: true })` — the `detached` flag here creates its **own process group**, which allows killing the whole tree later (the `npm` and `node` it spawns underneath, for example);
   - directs `stdout`/`stderr` to the log files;
   - when the process exits, decides: a clean exit (code 0) is a normal end; anything else triggers a **restart with exponential backoff**, up to 10 attempts — after that it marks the process as `errored` and gives up;
   - reacts to `SIGTERM` by tearing down the entire tree (`SIGTERM` to the group, `SIGKILL` after a deadline if it doesn't exit).
5. `src/proc.js#ports()` discovers which port the process listened on, cross-referencing the **real pid tree** (read from `/proc`) with the output of `ss -tlnp` (or `lsof` as a fallback). If nothing shows up — a process with no detectable socket — it falls back to a regex on the log looking for something like `http://localhost:PORT` or `listening on port PORT`.

### Querying state (`pr list`, `pr info`)

`src/runner.js#liveStatus()` and `#inspect()` **don't blindly trust** what's written in the file — they check whether the supervisor's and the process's pids actually still exist (`process.kill(pid, 0)`), because the machine may have rebooted or someone may have killed the process externally. The status shown is always the current reality, reconciled with the file.

### Stopping and restarting

`src/runner.js#stop()` sends `SIGTERM` to the **supervisor** (not to the process itself) and waits; the supervisor is the one that tears down the tree and updates the status. This avoids the race between "the supervisor tries to restart" and "the user asked to stop."

### The reverse proxy (`pr proxy start` / `pr register`)

1. `src/proxyctl.js#start()` launches `src/proxyd.js` as a detached process, which calls `src/proxy.js#createProxy()`.
2. `createProxy()` starts **two servers**: an `http.Server` on port 80 and an `https.Server` on port 443 (with `SNICallback` to serve the right certificate per domain).
3. Routing: for each request, `bindingFor(req.headers.host)` looks in `domains.json` for a binding whose domain (or `www.`, or the parent domain of a subdomain) matches the received `Host`. Once found, it discovers the target process's port (reusing `src/proc.js`, with a 5s cache to avoid calling `ss` on every request) and makes an `http.request` to `127.0.0.1:<port>`, forwarding the body and returning the response — including connection upgrades for WebSocket.
4. No binding → 404 page (`src/pages.js`); binding but process down → 502. Both in HTML for browsers (`Accept: text/html`) and plain text for `curl`/scripts.
5. Every 60 seconds (and also whenever `domains.json` changes, with a 2s debounce), `reconcile()` goes through every registered domain and calls `ensureCert()`.
6. `ensureCert()`: if a valid certificate already exists with more than 30 days of validity left, it does nothing (this is the automatic renewal). Otherwise, it checks via DNS (`src/net.js#pointsHere()`) whether the domain already points to this server's public IP — only then does it attempt issuance. It also detects **duplicate A records** and warns instead of trying (half the attempts would hit the wrong IP and fail with no apparent explanation).
7. The issuance itself uses `src/acme.js` (the ACME v2 protocol): creates/reuses an account, opens an order for the domains, resolves the **HTTP-01** challenge (the proxy serves the response at `/.well-known/acme-challenge/<token>`, so this validation can only happen through port 80), generates a CSR (`src/asn1.js`, hand-written ASN.1) and downloads the signed certificate.
8. If an issuance fails, it enters a backoff (5, 10, 20... up to 60 minutes) to avoid hitting Let's Encrypt's attempt limit (5 failures/hour per domain).

### Terminal interface

`src/ui.js` implements colors (RGB truecolor, with fallback and respect for `NO_COLOR`), tables aligned by visible width (ignoring ANSI escape codes), and boxes with rounded corners. `src/prompt.js` implements arrow-key selection and reading text directly from the terminal in raw mode, with no third-party library.

## Code map, file by file

| File | Lines | Responsibility |
| --- | ---: | --- |
| `install.sh` | ~185 | one-line installer |
| `bin/pr.js` | 8 | executable entry point |
| `src/cli.js` | ~370 | parses arguments, calls commands, builds the screens |
| `src/menu.js` | ~170 | the screen shown when typing `pr` alone (brand, options) |
| `src/start.js` | ~70 | starts a project and reports (used by the CLI and the menu) |
| `src/runner.js` | ~150 | starting/stopping/restarting/inspecting processes |
| `src/supervisor.js` | ~122 | detached process that keeps a command alive |
| `src/proc.js` | ~171 | reading `/proc`, pid tree, ports in `LISTEN` |
| `src/store.js` | ~104 | reading/writing state in `~/.pr`, target resolution |
| `src/proxy.js` | ~329 | the reverse proxy: routing, TLS, issuance/renewal |
| `src/proxyd.js` | 39 | proxy daemon entry point |
| `src/proxyctl.js` | ~87 | starting/stopping/querying the proxy daemon |
| `src/acme.js` | ~236 | ACME v2 protocol client (Let's Encrypt) |
| `src/asn1.js` | 43 | minimal DER encoder, used to build the CSR |
| `src/register.js` | ~289 | the `pr register` command and the domain listing |
| `src/domains.js` | ~109 | reading/writing `domains.json`, domain validation |
| `src/net.js` | ~87 | server's public IP, DNS resolution |
| `src/prompt.js` | ~121 | arrow-key selection, terminal text input |
| `src/ui.js` | ~144 | colors, tables, boxes |
| `src/pages.js` | ~147 | the proxy's HTML error pages (404/502) |
| `src/cftunnel.js` | ~370 | the `pr cloudflare` flow |
| `src/cloudflare.js` | ~230 | Cloudflare API client and tunnel files |
| `src/cloudflared.js` | ~100 | finds or downloads the cloudflared binary |
| `assets/logo.png` | — | logo used on the error pages |
| `test/pr.test.js` | — | tests (`node --test`) |

## How to work on the code

### Running locally without installing

```bash
node bin/pr.js list
node bin/pr.js npm run dev
```

To isolate it from a real `~/.pr` (useful when testing), point `PR_HOME` to a temporary folder:

```bash
PR_HOME=/tmp/pr-teste node bin/pr.js list
```

### Tests

```bash
npm test
```

They cover: reading the port from the log (`portFromLog`), table alignment ignoring ANSI escapes, domain normalization/validation, hostname generation (automatic `www`), ASN.1 OID encoding, and the full CSR — validated against `openssl` when available on the machine. The ACME client (`src/acme.js`) was manually validated against Let's Encrypt's *staging* environment (account registration, order creation, challenge negotiation).

When adding something in this area, the project's standard is: no new dependencies, and cover it with a test whenever that's possible without spinning up a real server.

### Where to add something new

- **New subcommand** (like `pr algo`): add it to `KNOWN` and to the `switch` in `src/cli.js#main()`, and a `cmdAlgo()` function alongside the existing ones. Add the corresponding line in `help()`.
- **New menu option**: `src/menu.js#cmdMenu()` — add an item to the list passed to `select()` and handle the returned value. The Cloudflare implementation lives in `cloudflareSoon()`.
- **Changing how a port is discovered**: `src/proc.js#ports()` and `#portFromLog()`.
- **Changing restart/backoff behavior**: `src/supervisor.js`, constants `MAX_RESTARTS` and `MIN_UPTIME_MS`.
- **Changing the proxy's routing** (e.g., load balancing across multiple ports of the same project): `src/proxy.js#bindingFor()` and `#targetPort()`.
- **Working on the Cloudflare flow**: `src/cftunnel.js` is the interactive step-by-step; `src/cloudflare.js` has the API client (all calls go through `call()`) and writes `config.yml`; `src/cloudflared.js` handles the binary.
- **Switching certificate authority (another CA)**: since the ACME client is standard (RFC 8555), just point `PR_ACME_DIRECTORY` to another compatible provider — you shouldn't need to touch `src/acme.js`.
- **Changing the terminal's appearance**: everything is centralized in `src/ui.js` (colors) and `src/prompt.js` (interaction).
- **Changing the proxy's error pages**: `src/pages.js`, or from the end user's side, via `~/.pr/pages/404.html` / `502.html`, with no code changes needed.

### Project conventions

- **Zero dependencies.** Any need (flag parsing, colors, prompts, ACME) is implemented within the project's own code rather than pulled from npm. When contributing, keep this rule unless there's an explicit conversation about making an exception.
- **Pure Node, no build step.** Native ESM (`type: module`), no TypeScript, no transpiler. `bin/pr.js` runs directly.
- **Comments only when they explain the "why"** (a non-obvious decision, an OS limitation, a workaround), never the "what" — the code already says what it does.
- **All user-facing text is in Portuguese.**
- **State is always in plain files** (JSON, text), never an embedded database — so it can be inspected and edited by hand in production without extra tooling.

## Common problems

See the **Common Problems** section of the [README.md](README.md#problemas-comuns) for the step-by-step for each of these:

- `EEXIST: file already exists /usr/bin/pr` — name conflict with coreutils.
- `EACCES` when starting the proxy — privileged port without `setcap`/root.
- The domain's dot never turns green — DNS not propagated, duplicate A record, registrar's proxy/CDN enabled, port 80 closed in the firewall, or Let's Encrypt's attempt limit reached.
- `502` in the browser — process crashed or didn't open a port.
- `404 nenhum projeto registrado` — accessed via bare IP or an unregistered domain (shows the PR System presentation page).
- Processes disappear after rebooting the VPS — there's no systemd integration yet (see Limitations).

## Security

- `pr` runs with the privileges of whoever calls it. Running `pr proxy start` as root (or with `setcap` on node) is only needed because of ports 80/443 — the projects themselves don't need any privilege at all.
- Private certificates live at `~/.pr/certs/<domain>/key.pem`, written with restricted permissions; the same applies to the ACME account key (`~/.pr/acme-account.pem`).
- The proxy only forwards to `127.0.0.1`, never exposes the projects' internal ports directly — anyone coming from outside only sees 80/443.
- Process names are sanitized (`src/store.js#safeName()`) before becoming file names, to prevent escaping the state directory.
- The installer (`install.sh`) is a shell script obtained via `curl | sh` — like any installer in this format (including Node/nvm's own), it's good practice to read the script before running it in production: `curl -fsSL .../install.sh | less`.

## Known limitations

- **Doesn't survive a reboot.** Neither the managed processes nor the proxy come back on their own after the server restarts — you need to run `pr proxy start` and bring the projects back up manually. There's currently no `pr startup` that generates a systemd unit (this is the natural next step, if needed).
- **Linux only.** Port discovery depends on `/proc` and the `ss` command (with `lsof` as a fallback).
- **A single port per process is assumed by the proxy** — there's no load balancing across multiple instances of the same project.
- **DNS is the user's responsibility** in the `pr register` path: `pr` doesn't touch the zone at the provider (Hostinger/Registro.br/etc), it only shows what to paste and checks whether it already resolves. In the Cloudflare path the record is created automatically, because an API exists there.
- **The tunnel points to a fixed port.** If the project restarts on a different port, you need `pr cloudflare sync`.
- **The Cloudflare path requires the domain to be on Cloudflare** (its nameservers), and the connector depends on the `cloudflared` binary.

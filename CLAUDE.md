# ClaudeHome

Rishi's home base repository for system configuration, automation scripts, and self-hosting infrastructure.

## Machine
- Always-on Windows 10 Home workstation (i5-10600K, 64GB RAM, 2TB SSD)
- Used for: development (finance app, fuel lift app) + self-hosting (website, services)

## Working Style
- Be autonomous — do things, don't ask Rishi to do things manually
- Be concise — lead with the answer
- Visual-first — diagrams, tables, Mermaid over walls of text
- Automate everything — scripts, schedules, tools
- Parallelize aggressively — agents, background tasks, parallel calls
- Never stop mid-task — go to completion
- Never kill Chrome — Rishi works alongside Claude in Chrome
- Double-check all outputs before delivering

## Tech Stack
- WSL2 + Ubuntu for Linux workloads
- Docker Desktop for containerized services
- Node.js (via nvm) for app development
- Python 3.12 for scripting
- Git + GitHub CLI for version control
- Cloudflare for DNS/tunnels (self-hosting)

## Repo Structure
```
ClaudeHome/
├── CLAUDE.md          # This file
├── scripts/           # Automation scripts
├── docker/            # Docker compose files for self-hosted services
└── config/            # System configuration files
```

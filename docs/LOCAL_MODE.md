# Local Mode (Privacy-First Personal Assistant)

## What It Is
- Runs on your machine with optional sandboxed commands
- Keeps data private: no device actions without your opt-in
- Allows model choice (Claude/GPT/Ollama in roadmap)

## Enable
- Set `LOCAL_MODE_ENABLED=true` in `.env`
- Optionally restrict commands: `ALLOWED_COMMANDS=start,dir,echo`

## What You Can Do
- Run safe commands (sandboxed with timeout)
- Open URLs via the system launcher
- Add custom skills in the `skills` directory

## Roadmap
- Connectors for desktop automation and browser control
- Multi-platform messaging integrations
- Local model support via Ollama

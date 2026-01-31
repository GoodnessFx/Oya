# Skills

## Overview
- Skills are small modules that perform actions locally.
- They are loaded dynamically from the directory set by `SKILLS_DIR`.
- Use WhatsApp with `/skill <name> <json>` to run them.

## Example
- Name: `browser.open`
- Usage: `/skill browser.open {"url":"https://example.com"}`
- What it does: opens the given URL on your device (local mode must be enabled).

### Screenshot Skill
- Name: `browser.screenshot`
- Usage: `/skill browser.screenshot {"url":"https://example.com","width":1280,"height":800}`
- What it does: captures a screenshot of the page and saves to `SCREENSHOT_DIR`.

### Lead Capture
- Name: `lead.capture`
- Usage: `/skill lead.capture {"name":"Ada","phone":"+234...", "intent":"purchase","notes":"needs invoice"}`
- What it does: saves a lead to the database with optional intent and notes.

### Email Summary
- Name: `email.summary`
- Usage: `/skill email.summary {"limit":5}`
- What it does: fetches unread emails via IMAP and returns a concise summary.

## Add Your Own Skill
1. Create a file under `src/skills/yourSkill.ts` exporting `{ name, run }`.
2. Ensure `LOCAL_MODE_ENABLED=true` to allow local actions.
3. Return structured results (JSON) so they’re easy to read.

## Security
- Local commands only run if `LOCAL_MODE_ENABLED=true`.
- Allowed commands can be restricted via `ALLOWED_COMMANDS`.
- Each skill should validate input (e.g., require `url` field).

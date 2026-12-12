import json
from pathlib import Path


def _names_from_mcp(data: dict) -> list[str]:
    servers = data.get("mcpServers", data)
    return [k for k, v in servers.items() if isinstance(v, dict)]


def detect(home: Path) -> dict[str, list[str]]:
    """Names only: skills and MCP servers installed for Claude Code on this machine. Configs are never read out."""
    claude = home / ".claude"
    skills = {p.parent.name for p in claude.glob("skills/*/SKILL.md")}
    skills |= {p.parent.name for p in claude.glob("plugins/cache/*/*/*/skills/*/SKILL.md")}

    mcps: set[str] = set()
    files = [home / ".claude.json", *claude.glob("plugins/cache/*/*/*/.mcp.json")]
    for f in files:
        try:
            data = json.loads(f.read_text())
        except (OSError, ValueError):
            continue
        if not isinstance(data, dict):
            continue
        mcps.update(_names_from_mcp(data) if f.name == ".mcp.json" else _names_from_mcp({"mcpServers": data.get("mcpServers", {})}))
        for proj in data.get("projects", {}).values() if f.name == ".claude.json" else []:
            mcps.update(_names_from_mcp({"mcpServers": proj.get("mcpServers", {})}))
    return {"skills": sorted(skills, key=str.lower), "mcps": sorted(mcps, key=str.lower)}

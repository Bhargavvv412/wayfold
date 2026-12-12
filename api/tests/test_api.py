import os, tempfile
os.environ["WAYFOLD_DB"] = f"sqlite:///{tempfile.mkdtemp()}/t.db"
from fastapi.testclient import TestClient
from app.main import app

c = TestClient(app)
WF = {"nodes": [{"id": "a", "kind": "start", "x": 1, "y": 2, "name": "S"}],
      "edges": [], "catalog": {"skills": ["x"], "mcps": []}}


def test_empty_then_roundtrip():
    assert c.get("/api/workflow").json() is None
    assert c.put("/api/workflow", json=WF).status_code == 204
    assert c.get("/api/workflow").json()["nodes"][0]["name"] == "S"


def test_rejects_bad_kind():
    bad = {**WF, "nodes": [{**WF["nodes"][0], "kind": "nope"}]}
    assert c.put("/api/workflow", json=bad).status_code == 422


def test_detect_local(tmp_path):
    import json
    from app.local import detect
    (tmp_path / ".claude/skills/alpha").mkdir(parents=True)
    (tmp_path / ".claude/skills/alpha/SKILL.md").write_text("x")
    (tmp_path / ".claude/skills/notaskill").mkdir()
    (tmp_path / ".claude.json").write_text(json.dumps({"mcpServers": {"m1": {"secret": "s"}}, "projects": {"/p": {"mcpServers": {"m2": {}}}}}))
    assert detect(tmp_path) == {"skills": ["alpha"], "mcps": ["m1", "m2"]}
    assert detect(tmp_path / "nowhere") == {"skills": [], "mcps": []}

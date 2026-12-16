"""Syntax-aware checks for policy modules and retired dependencies."""

import ast
from pathlib import Path

ROOT = Path(__file__).resolve().parent
blocked = {"urllib", "requests", "http", "subprocess", "sqlite3", "os", "pathlib"}
for filename in ("publication_contract.py",):
    tree = ast.parse((ROOT / filename).read_text())
    for node in ast.walk(tree):
        if isinstance(node, ast.Import):
            assert not any(alias.name.split(".")[0] in blocked for alias in node.names), filename
        elif isinstance(node, ast.ImportFrom):
            assert (node.module or "").split(".")[0] not in blocked, filename
print("Python policy AST boundaries passed")

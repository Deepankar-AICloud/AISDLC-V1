"""Standalone app discovery from `aisdlc-app.yml` manifests.

A standalone app (anything that is not part of SmartServe) lives in its own folder, preferably
`src/apps/<name>/`, with an `aisdlc-app.yml` manifest. QC, CI and Deploy — DEV use this module to
build, test and deploy every app the same way. The manifest is a flat `key: value` file:

    name: calculator        # lowercase letters, digits and dashes; names Azure resources
    kind: static            # static = HTML/CSS/JS build deployed to Azure Static Web Apps
    install: npm ci
    build: npm run build
    test: npm test
    output: dist            # build output folder, relative to the app folder

Usage:
    python -m scripts.sdlc.apps list [--changed PATH ...]      # JSON list of apps
    python -m scripts.sdlc.apps plan [--changed-file FILE]     # GitHub Actions outputs
"""
from __future__ import annotations

import argparse
import json
import re
import sys
from dataclasses import asdict, dataclass
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[2]
MANIFEST = "aisdlc-app.yml"
KINDS = {"static"}
NAME = re.compile(r"[a-z][a-z0-9-]{1,30}[a-z0-9]")
_SKIP_DIRS = {"node_modules", ".git", "dist", "build", ".venv", "bin", "obj"}


@dataclass
class App:
    name: str
    path: str      # repository-relative, forward slashes
    kind: str
    install: str
    build: str
    test: str
    output: str


class ManifestError(ValueError):
    pass


def _parse(text: str) -> dict[str, str]:
    values: dict[str, str] = {}
    for raw in text.splitlines():
        line = raw.split(" #", 1)[0].strip()
        if not line or line.startswith("#"):
            continue
        key, sep, value = line.partition(":")
        if not sep:
            raise ManifestError(f"not a 'key: value' line: {raw!r}")
        values[key.strip()] = value.strip().strip("'\"")
    return values


def load(manifest: Path, root: Path = REPO_ROOT) -> App:
    values = _parse(manifest.read_text(encoding="utf-8"))
    rel = manifest.parent.relative_to(root).as_posix()
    name = values.get("name", "")
    if not NAME.fullmatch(name):
        raise ManifestError(f"{rel}/{MANIFEST}: 'name' must be 3-32 lowercase letters, digits or dashes")
    kind = values.get("kind", "static")
    if kind not in KINDS:
        raise ManifestError(f"{rel}/{MANIFEST}: unsupported kind '{kind}' (supported: {sorted(KINDS)})")
    output = values.get("output", "dist")
    if (not re.fullmatch(r"[A-Za-z0-9._/-]+", output) or output.startswith("/")
            or ".." in Path(output).parts):
        raise ManifestError(f"{rel}/{MANIFEST}: 'output' must be a simple folder path inside the app")
    return App(
        name=name, path=rel, kind=kind,
        install=values.get("install", "npm ci"),
        build=values.get("build", "npm run build"),
        test=values.get("test", "npm test"),
        output=output,
    )


def discover(root: Path = REPO_ROOT) -> list[App]:
    apps: list[App] = []
    for manifest in sorted(root.rglob(MANIFEST)):
        if _SKIP_DIRS.intersection(manifest.relative_to(root).parts[:-1]):
            continue
        apps.append(load(manifest, root))
    names = [a.name for a in apps]
    duplicates = sorted({n for n in names if names.count(n) > 1})
    if duplicates:
        raise ManifestError(f"duplicate app names: {', '.join(duplicates)}")
    return apps


def owning_app(rel_path: str, apps: list[App]) -> App | None:
    """The app whose folder contains `rel_path` (deepest match wins)."""
    rel_path = rel_path.replace("\\", "/")
    matches = [a for a in apps if rel_path == a.path or rel_path.startswith(a.path + "/")]
    return max(matches, key=lambda a: len(a.path), default=None)


_SMARTSERVE_PREFIXES = ("src/backend/", "src/frontend/", "infra/", ".github/workflows/deploy-dev.yml")


def plan(changed: list[str] | None, apps: list[App]) -> tuple[list[App], bool]:
    """(apps to build/deploy, whether SmartServe changed). `changed=None` means everything."""
    if changed is None:
        return apps, True
    wanted = {a.name for p in changed if (a := owning_app(p, apps))}
    smartserve = any(p.startswith(_SMARTSERVE_PREFIXES) and not owning_app(p, apps)
                     for p in changed)
    return [a for a in apps if a.name in wanted], smartserve


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="List standalone apps (aisdlc-app.yml)")
    sub = parser.add_subparsers(dest="command", required=True)
    lst = sub.add_parser("list")
    lst.add_argument("--changed", nargs="*", default=None,
                     help="Only apps containing at least one of these repository paths")
    pln = sub.add_parser("plan", help="Print GitHub Actions outputs: apps=<json>, smartserve=<bool>")
    pln.add_argument("--changed-file", default=None,
                     help="File with one changed path per line; omit to select everything")
    args = parser.parse_args(argv)
    try:
        apps = discover()
    except ManifestError as exc:
        print(f"::error::{exc}", file=sys.stderr)
        return 1
    if args.command == "plan":
        changed = None
        if args.changed_file:
            text = Path(args.changed_file).read_text(encoding="utf-8")
            changed = [line.strip() for line in text.splitlines() if line.strip()]
        selected, smartserve = plan(changed, apps)
        print(f"apps={json.dumps([asdict(a) for a in selected])}")
        print(f"smartserve={'true' if smartserve else 'false'}")
        return 0
    if args.changed is not None:
        apps, _ = plan(args.changed, apps)
    print(json.dumps([asdict(a) for a in apps]))
    return 0


if __name__ == "__main__":
    sys.exit(main())

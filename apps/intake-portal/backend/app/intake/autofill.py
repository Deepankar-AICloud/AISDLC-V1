"""Fill empty Requirement details fields from the headings of supporting documents.

Submitters often upload an existing document (any format) instead of typing the Requirement details.
At preview, sections under recognisable headings such as "Goals", "Users", "Out of scope" or
"Acceptance criteria" fill the matching empty fields, so the submitter can check them before
submitting. Documents without such headings are converted by the AISDLC pipeline instead
(scripts/sdlc/requirements_convert.py), which uses Copilot before the BRD stage.
"""

from __future__ import annotations

import re
from typing import Any

FIELD_LABELS: dict[str, str] = {
    "business_problem": "Problem",
    "objective": "Objective / Goal",
    "stakeholders": "Stakeholders / Users",
    "scope": "Scope (in scope / out of scope)",
    "constraints": "Constraints / Compliance",
    "success_criteria": "Success criteria",
}
FIELD_MAX = 4000

# Heading text (lower-case, without numbering/punctuation) -> field. First match wins.
_HEADINGS: list[tuple[str, re.Pattern[str]]] = [
    (
        "success_criteria",
        re.compile(
            r"success (criteria|metrics?|measures?)|acceptance criteria|kpis?|definition of done"
            r"|measures? of success"
        ),
    ),
    (
        "business_problem",
        re.compile(
            r"(business )?problem( statement)?|pain points?|current (state|situation|challenges?)"
            r"|background|challenges?|issue|need"
        ),
    ),
    (
        "objective",
        re.compile(r"(business )?objectives?|goals?|aims?|purpose|desired outcomes?|outcomes?|vision|benefits?"),
    ),
    ("stakeholders", re.compile(r"stakeholders?|users?|personas?|audience|target users|actors?|roles?|who")),
    ("scope", re.compile(r"(in |out of )?scope|features?|requirements?|functional requirements|deliverables")),
    (
        "constraints",
        re.compile(
            r"constraints?|compliance|limitations?|assumptions and constraints|non[- ]functional requirements"
            r"|regulatory|security requirements|policies"
        ),
    ),
]
_HEADING_LINE = re.compile(r"^\s{0,3}(?:#{1,6}\s*)?(?:\d+(?:\.\d+)*[.)]?\s*)?([A-Za-z][A-Za-z /&()'-]{1,60}?)\s*:?\s*$")
_INLINE = re.compile(r"^\s*(?:[-*•]\s*)?([A-Za-z][A-Za-z /&()'-]{1,40}?)\s*:\s+(\S.*)$")


def _norm_heading(text: str) -> str:
    return re.sub(r"\s+", " ", re.sub(r"[^a-z /&'-]", " ", text.lower())).strip()


def _field_for_heading(text: str) -> str | None:
    h = _norm_heading(text)
    if not h or len(h.split()) > 6:
        return None
    for key, pattern in _HEADINGS:
        if pattern.fullmatch(h):
            return key
    return None


def heading_fields(text: str) -> dict[str, str]:
    """Sections under recognisable headings (or `Heading: text` lines) mapped to fields."""
    found: dict[str, list[str]] = {}
    current: str | None = None
    prev_blank = True
    for raw in text.splitlines():
        line = raw.rstrip()
        after_blank, prev_blank = prev_blank, not line.strip()
        inline = _INLINE.match(line)
        if inline and (key := _field_for_heading(inline.group(1))):
            current = key
            found.setdefault(key, []).append(inline.group(2).strip())
            continue
        heading = _HEADING_LINE.match(line)
        explicit = line.lstrip().startswith("#") or line.endswith(":")
        # A short capitalised line after a blank line, without closing punctuation, reads as a heading.
        plain = bool(heading) and after_blank and len(line.split()) <= 4 and heading.group(1)[:1].isupper()
        if heading and (explicit or plain or line.isupper()):
            key = _field_for_heading(heading.group(1))
            if key:
                current = key
                found.setdefault(key, [])
                continue
            current = None  # a different, unrelated section starts
            continue
        if current and line.strip():
            found[current].append(line.strip())
    out = {}
    for key, lines in found.items():
        value = "\n".join(lines).strip()
        if value:
            out[key] = value[:FIELD_MAX]
    return out


def suggest(fields: dict[str, str], documents: list[tuple[str, str]]) -> dict[str, Any]:
    """Suggested values for the empty fields, from `(filename, text)` documents."""
    empty = [k for k in FIELD_LABELS if not (fields.get(k) or "").strip()]
    text = "\n\n".join(body for _name, body in documents if body.strip())
    values = heading_fields(text) if empty and text.strip() else {}
    picked = {k: values[k] for k in empty if values.get(k)}
    return {
        "fields": picked,
        "source": "headings" if picked else None,
        "labels": {k: FIELD_LABELS[k] for k in picked},
    }

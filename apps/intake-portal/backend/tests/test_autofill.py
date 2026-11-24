"""Requirement details filled from supporting documents (any format) at preview."""

from __future__ import annotations

import json

from app.intake.autofill import heading_fields, suggest

DOC = """Expense Dashboard - project brief

1. Background
Finance managers cannot see monthly spend per department without asking analysts.

2. Goals
Give managers a self-service dashboard so that they can track spend weekly.

Target users: finance managers and department heads

In scope:
- Monthly and weekly spend charts
Out of scope: budgeting workflows

Compliance
Must follow the company data-retention policy.

KPIs
80% of managers use the dashboard monthly.

Appendix
Raw notes that are not a requirement field.
"""


def test_headings_in_any_wording_map_to_requirement_fields():
    f = heading_fields(DOC)
    assert "cannot see monthly spend" in f["business_problem"]
    assert "self-service dashboard" in f["objective"]
    assert f["stakeholders"] == "finance managers and department heads"
    assert "Monthly and weekly spend charts" in f["scope"] and "budgeting workflows" in f["scope"]
    assert "data-retention policy" in f["constraints"]
    assert f["success_criteria"] == "80% of managers use the dashboard monthly."
    assert "Raw notes" not in json.dumps(f)  # an unrelated heading ends the previous section


def test_prose_without_headings_yields_nothing_rather_than_guesses():
    assert heading_fields("We would like something nicer for the team, details to follow.") == {}


def test_suggest_fills_only_empty_fields():
    s = suggest({"objective": "Typed by the submitter"}, [("brief.docx", DOC)])
    assert s["source"] == "headings"
    assert "objective" not in s["fields"]  # never overwrite what the submitter wrote
    assert "cannot see monthly spend" in s["fields"]["business_problem"]
    assert s["labels"]["success_criteria"] == "Success criteria"


def test_document_only_submission_becomes_structured_issue(portal):
    d = portal.preview("alice", files=[("brief.md", DOC.encode())])
    assert d["autofill"]["source"] == "headings"
    body = d["issue"]["body"]
    for heading in (
        "## Business problem",
        "## Objective",
        "## Stakeholders",
        "## Scope",
        "## Constraints",
        "## Success criteria",
        "## Source documents",
    ):
        assert heading in body
    assert d["completeness"]["missing_mandatory"] == []

    r = portal.submit("alice", d["draft_id"])
    assert r.status_code == 200, r.text
    n = portal.request_data(r.json()["request"]["id"])["issue_number"]
    issue = portal.fake.s.issues[n]["body"]
    assert "## Success criteria" in issue and "80% of managers use the dashboard monthly." in issue

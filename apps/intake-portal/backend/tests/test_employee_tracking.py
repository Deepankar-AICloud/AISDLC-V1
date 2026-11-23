from __future__ import annotations

from fastapi.testclient import TestClient

from app.status.employee import employee_progress, employee_status
from tests.conftest import CLEAR_REQUIREMENT


def test_employee_status_maps_technical_lifecycle_to_plain_language():
    assert employee_status("awaiting_info", {}) == "more_information_required"
    live = {"completed": True, "deployments": [{"environment": "production", "state": "success"}]}
    assert employee_status("closed", live) == "completed"
    assert employee_status("closed", {}) == "rejected"
    assert employee_status("needs_attention", {}) == "under_review"
    progress = employee_progress("more_information_required")
    assert [step["state"] for step in progress] == [
        "completed",
        "completed",
        "delayed",
        "pending",
        "pending",
        "pending",
    ]


def test_employee_request_apis_return_owner_scoped_nontechnical_data(portal):
    draft = portal.preview(
        "alice",
        pasted=CLEAR_REQUIREMENT,
        fields={
            "business_problem": "Managers cannot see request status.",
            "objective": "Reduce turnaround and improve visibility.",
        },
    )
    response = portal.submit("alice", draft["draft_id"])
    assert response.status_code == 200, response.text
    receipt = response.json()["request"]
    assert receipt["title"]
    assert not {
        "snapshot",
        "issue_number",
        "issue_url",
        "repository",
        "stage",
        "open_stage_pr",
        "files",
        "error",
    }.intersection(receipt)
    submitted = receipt
    owner = portal.client("alice")

    detail_response = owner.get(f"/api/employee/requests/{submitted['id']}")
    assert detail_response.status_code == 200, detail_response.text
    detail = detail_response.json()
    assert detail["id"] == submitted["id"]
    assert detail["status"] == "under_review"
    assert "managers cannot see" in detail["problem"].lower()
    assert "reduce turnaround" in detail["objective"].lower()
    assert not {
        "snapshot",
        "issue_number",
        "issue_url",
        "repository",
        "stage",
        "open_stage_pr",
        "files",
        "error",
    }.intersection(detail)

    assert owner.get("/api/employee/requests").json()["requests"][0]["id"] == submitted["id"]
    other = portal.client("carol")
    assert other.get(f"/api/employee/requests/{submitted['id']}").status_code == 404
    assert all(row["id"] != submitted["id"] for row in other.get("/api/employee/requests").json()["requests"])


def test_requester_cannot_read_technical_request_details(portal):
    submitted = portal.submit_text("alice", CLEAR_REQUIREMENT)
    requester = portal.client("alice")

    response = requester.get(f"/api/requests/{submitted['id']}")
    assert response.status_code == 403
    assert response.json()["error"]["code"] == "role_required"
    assert requester.get("/api/requests?scope=mine").status_code == 403
    assert requester.get(f"/api/requests/{submitted['id']}/audit").status_code == 403


def test_employee_can_answer_with_validated_supporting_file(portal):
    submitted = portal.submit_text("alice", "Lorem ipsum dolor sit amet, consectetur adipiscing elit.")
    portal.connect("alice", "alice-gh")

    response = portal.client("alice").post(
        f"/api/employee/requests/{submitted['id']}/information",
        data={"answer": "Here is the missing business context."},
        files=[("files", ("context.txt", b"Objective: complete the access review.", "text/plain"))],
    )
    assert response.status_code == 200, response.text
    assert response.json() == {"submitted": True}

    comment = next(
        c
        for comments in portal.fake.s.comments.values()
        for c in comments
        if c["user"]["login"] == "alice-gh" and "Here is the missing business context." in c["body"]
    )
    assert "Supporting documents:" in comment["body"]
    branch = next(name for name in portal.fake.s.refs if name.startswith(f"intake/{submitted['id']}-response-"))
    assert any(path.endswith("-context.txt") for path in portal.fake.s.files[branch])


def test_open_mode_uses_per_request_tracking_access_without_sign_in(portal_factory):
    p = portal_factory(auth_mode="open", open_mode_network_restricted=True)
    client = TestClient(p.app)
    login = client.post("/auth/open-session")
    assert login.status_code == 200, login.text
    client.headers["X-CSRF-Token"] = login.json()["csrf_token"]

    preview = client.post(
        "/api/intake/preview",
        data={"pasted_text": "Lorem ipsum dolor sit amet, consectetur adipiscing elit.", "fields": "{}"},
    )
    assert preview.status_code == 200, preview.text
    response = client.post(
        "/api/requests",
        json={"draft_id": preview.json()["draft_id"]},
        headers={"Idempotency-Key": "open-mode-request"},
    )
    assert response.status_code == 200, response.text
    receipt = response.json()
    request_id = receipt["request"]["id"]
    token = receipt["tracking_token"]
    assert len(token) >= 40
    assert "tracking_token" not in receipt["request"]

    assert client.get(f"/api/employee/requests/{request_id}").status_code == 404
    assert (
        client.get(f"/api/employee/requests/{request_id}", headers={"X-Request-Access": "wrong-token"}).status_code
        == 404
    )
    detail = client.get(f"/api/employee/requests/{request_id}", headers={"X-Request-Access": token})
    assert detail.status_code == 200, detail.text
    assert detail.json()["id"] == request_id

    second_preview = client.post(
        "/api/intake/preview",
        data={"pasted_text": "Lorem ipsum dolor sit amet, consectetur adipiscing elit.", "fields": "{}"},
    )
    second = client.post(
        "/api/requests",
        json={"draft_id": second_preview.json()["draft_id"]},
        headers={"Idempotency-Key": "open-mode-second-request"},
    )
    assert second.status_code == 200, second.text
    assert second.json()["request"]["id"] != request_id
    assert (
        client.get(
            f"/api/employee/requests/{request_id}",
            headers={"X-Request-Access": second.json()["tracking_token"]},
        ).status_code
        == 404
    )

    # The open portal does not expose a shared list of everybody's submissions.
    listing = client.get("/api/employee/requests")
    assert listing.status_code == 503


def _all_merged(final: str = "task") -> list[dict]:
    agents = ["brd", "prd", "epic", "architecture", "nfr", "task"]
    return [{"agent": a, "state": "merged"} for a in agents[: agents.index(final) + 1]]


def test_deployment_step_follows_stages_and_environments():
    from app.status.employee import application_url

    waiting = employee_progress("in_progress", {"stages": _all_merged()})
    assert waiting[-1] == {
        "id": "deployment",
        "label": "Deployment",
        "state": "current",
        "detail": "Waiting to be deployed",
    }
    early = employee_progress("in_progress", {"stages": _all_merged("prd")})
    assert early[-1]["state"] == "pending"

    dev = {
        "stages": _all_merged(),
        "deployments": [{"environment": "dev", "state": "success", "url": "https://dev.example"}],
    }
    assert employee_progress("in_progress", dev)[-1]["state"] == "current"
    assert application_url(dev) == "https://dev.example"

    live = {
        "stages": _all_merged(),
        "deployments": [
            {"environment": "dev", "state": "success", "url": "https://dev.example"},
            {"environment": "production", "state": "success", "url": "https://app.example"},
        ],
    }
    assert employee_progress("completed", live)[-1]["state"] == "completed"
    assert application_url(live) == "https://app.example"

    failed = {"stages": _all_merged(), "deployments": [{"environment": "staging", "state": "failure", "url": ""}]}
    assert employee_progress("in_progress", failed)[-1]["state"] == "delayed"
    assert application_url(failed) is None


def test_generated_but_undeployed_request_is_not_reported_as_completed():
    from app.status.employee import default_employee_update

    generated = {"completed": True, "stages": _all_merged("task") + [{"agent": "code", "state": "merged"}]}
    status = employee_status("complete", generated)
    assert status == "in_progress"
    progress = employee_progress(status, generated)
    assert all(step["state"] == "completed" for step in progress[:-1])
    assert progress[-1] == {
        "id": "deployment",
        "label": "Deployment",
        "state": "current",
        "detail": "Waiting to be deployed",
    }
    assert default_employee_update(status, generated) == (
        "Development is finished. Your request is waiting to be deployed."
    )

    in_dev = {**generated, "deployments": [{"environment": "dev", "state": "success", "url": "https://dev.example"}]}
    assert employee_status("complete", in_dev) == "in_progress"
    assert "dev environment" in default_employee_update("in_progress", in_dev)

    live = {**generated, "deployments": [{"environment": "production", "state": "success", "url": "https://x"}]}
    assert employee_status("complete", live) == "completed"
    assert employee_progress("completed", live)[-1]["detail"] == "Live in production"


def test_deployment_step_reports_where_it_runs_when_staging_fails():
    snap = {
        "completed": True,
        "stages": _all_merged(),
        "deployments": [
            {"environment": "dev", "state": "success", "url": "https://dev.example"},
            {"environment": "staging", "state": "failure", "url": ""},
        ],
    }
    step = employee_progress(employee_status("complete", snap), snap)[-1]
    assert step["state"] == "delayed"
    assert step["detail"].startswith("Running in the dev environment; the staging deployment needs attention")


def test_release_target_dev_completes_request_and_ignores_later_environments():
    from app.status.employee import application_url, default_employee_update

    snap = {
        "completed": True,
        "stages": _all_merged(),
        "deployments": [
            {"environment": "dev", "state": "success", "url": "https://dev.example"},
            {"environment": "staging", "state": "failure", "url": ""},
        ],
    }
    status = employee_status("complete", snap, "dev")
    assert status == "completed"
    step = employee_progress(status, snap, "dev")[-1]
    assert step == {
        "id": "deployment",
        "label": "Deployment",
        "state": "completed",
        "detail": "Live in the dev environment",
    }
    assert application_url(snap, final_env="dev") == "https://dev.example"
    assert default_employee_update(status, snap, "dev") == (
        "Your request has been completed. Your application is live in the dev environment."
    )

    waiting = {"completed": True, "stages": _all_merged()}
    assert employee_status("complete", waiting, "dev") == "in_progress"
    assert employee_progress("in_progress", waiting, "dev")[-1]["detail"] == "Waiting to be deployed"


def test_deployment_url_is_taken_from_any_status():
    from app.status.tracker import deployment_url, fetch_deployments

    assert deployment_url([{"environment_url": ""}, {"environment_url": "https://a.example"}]) == "https://a.example"
    assert deployment_url([{"environment_url": "", "description": "SmartServe DEV: https://b.example"}]) == (
        "https://b.example"
    )
    assert deployment_url([{"description": "no link here"}]) == ""

    class Svc:
        def repo_deployments(self, env):
            return [{"id": 1, "created_at": "2026-11-23T05:00:00Z"}] if env == "dev" else []

        def deployment_statuses(self, deployment_id):
            return [
                {"state": "success", "environment_url": ""},
                {"state": "success", "environment_url": "https://dev.example"},
            ]

    stages = [{"agent": "code", "state": "merged", "merged_at": "2026-11-23T04:00:00Z"}]
    assert fetch_deployments(Svc(), stages) == [
        {"environment": "dev", "state": "success", "url": "https://dev.example", "created_at": "2026-11-23T05:00:00Z"}
    ]


def test_standalone_app_request_links_to_its_own_deployment():
    from app.status.tracker import fetch_deployments

    smartserve = {"id": 1, "environment": "dev", "created_at": "2026-11-23T05:00:00Z"}
    calc = {
        "id": 2,
        "environment": "dev-calculator",
        "payload": {"app": "calculator", "path": "src/apps/calculator"},
        "created_at": "2026-11-23T05:01:00Z",
    }
    old_calc = {**calc, "id": 3, "created_at": "2026-11-20T00:00:00Z"}

    class Svc:
        def __init__(self, files, deployments):
            self.files, self.deployments = files, deployments

        def list_pull_files(self, number):
            return [{"filename": f} for f in self.files]

        def recent_deployments(self):
            return self.deployments

        def repo_deployments(self, env):
            return [smartserve] if env == "dev" else []

        def deployment_statuses(self, deployment_id):
            url = "https://calc.example" if deployment_id == 2 else "https://smartserve.example"
            return [{"state": "success", "description": f"DEV: {url}"}]

    stages = [{"agent": "code", "state": "merged", "merged_at": "2026-11-23T04:00:00Z", "pr_number": 7}]
    expected = [
        {
            "environment": "dev",
            "app": "calculator",
            "state": "success",
            "url": "https://calc.example",
            "created_at": "2026-11-23T05:01:00Z",
        }
    ]
    new_app = ["src/apps/calculator/aisdlc-app.yml", "src/apps/calculator/src/main.js"]
    assert fetch_deployments(Svc(new_app, [smartserve, calc]), stages) == expected
    # A new app is not reported as deployed via SmartServe before its own deployment exists.
    assert fetch_deployments(Svc(new_app, [smartserve]), stages) == []
    # A change to an existing app is recognised from its earlier deployment's folder.
    assert fetch_deployments(Svc(["src/apps/calculator/src/main.js"], [calc, old_calc]), stages) == expected
    smartserve_only = fetch_deployments(Svc(["src/frontend/src/App.tsx"], [smartserve, calc]), stages)
    assert [d["url"] for d in smartserve_only] == ["https://smartserve.example"]


def test_application_url_falls_back_to_configured_url_when_complete():
    from app.status.employee import application_url

    assert application_url({}, "https://app.example", "completed") == "https://app.example"
    assert application_url({}, "https://app.example", "in_progress") is None
    assert application_url({}, "javascript:alert(1)", "completed") is None
    live = {"deployments": [{"environment": "dev", "state": "success", "url": "https://dev.example"}]}
    assert application_url(live, "https://app.example", "completed") == "https://dev.example"

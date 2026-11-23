"""Maps the technical workflow snapshot to a simple employee-facing request view."""

from __future__ import annotations

from typing import Any

STEPS = (
    ("submitted", "Request submitted"),
    ("initial_review", "Initial review"),
    ("it_review", "IT review"),
    ("approval", "Approval"),
    ("implementation", "Implementation"),
    ("completed", "Completed"),
)

ACTIVE_RUN_STATES = {"queued", "in_progress", "waiting", "pending"}


ENVIRONMENTS = ("dev", "staging", "production")
ENV_LABELS = {"dev": "the dev environment", "staging": "staging", "production": "production"}


def release_environments(final_env: str) -> tuple[str, ...]:
    """Environments the automated release passes through, ending at ``final_env``."""
    return ENVIRONMENTS[: ENVIRONMENTS.index(final_env) + 1] if final_env in ENVIRONMENTS else ENVIRONMENTS


def _deployment_states(snapshot: dict[str, Any], final_env: str = "production") -> dict[str, str | None]:
    """Latest deployment state per environment, ignoring environments beyond the release target."""
    by_env = {d.get("environment"): d for d in snapshot.get("deployments") or []}
    return {env: (by_env.get(env) or {}).get("state") for env in release_environments(final_env)}


def is_released(snapshot: dict[str, Any], final_env: str = "production") -> bool:
    return _deployment_states(snapshot, final_env).get(final_env) == "success"


def employee_status(status: str, snapshot: dict[str, Any], final_env: str = "production") -> str:
    if status == "submit_failed":
        return "submitted"
    if status == "awaiting_info":
        return "more_information_required"
    if status == "complete" or snapshot.get("completed"):
        # Generated and merged is not delivered: only a successful deployment to the release
        # target environment, recorded on GitHub, completes the request for the employee.
        return "completed" if is_released(snapshot, final_env) else "in_progress"
    if status == "closed":
        return "rejected"
    if status == "running":
        stages = snapshot.get("stages") or []
        latest_run = snapshot.get("latest_run") or {}
        if (
            stages
            and all(stage.get("state") == "merged" for stage in stages)
            and latest_run.get("status") == "completed"
            and latest_run.get("conclusion") == "success"
        ):
            return "approved"
        return "in_progress"
    if status in {"in_review", "awaiting_model", "needs_attention"}:
        return "under_review"
    return "submitted"


PIPELINE = (
    ("brd", "BRD generation", "Business requirements document"),
    ("prd", "PRD generation", "Product requirements document"),
    ("epic", "Epics and user stories", "Work broken into epics and stories"),
    ("architecture", "Architecture design", "Solution architecture"),
    ("nfr", "Non-functional requirements", "Performance, security and quality needs"),
    ("task", "Task breakdown", "Implementation tasks"),
    ("code", "Code generation", "Working code"),
)


def application_url(
    snapshot: dict[str, Any], fallback: str = "", status: str = "", final_env: str = "production"
) -> str | None:
    """Best known URL of the deployed application, preferring the furthest release environment.

    Falls back to the configured URL once the request is complete and GitHub carries no URL.
    """
    by_env = {d.get("environment"): d for d in snapshot.get("deployments") or []}
    for env in reversed(release_environments(final_env)):
        d = by_env.get(env)
        if d and d.get("state") == "success" and d.get("url"):
            return str(d["url"])
    if status == "completed" and fallback.startswith(("https://", "http://")):
        return fallback
    return None


def _deployment_step(snapshot: dict[str, Any], ready: bool, final_env: str) -> dict[str, str]:
    step = {"id": "deployment", "label": "Deployment"}
    url = application_url(snapshot, final_env=final_env)
    if url:
        step["url"] = url
    return {**step, **_deployment_state(snapshot, ready, final_env)}


def _deployment_state(snapshot: dict[str, Any], ready: bool, final_env: str) -> dict[str, str]:
    envs = release_environments(final_env)
    state_of = _deployment_states(snapshot, final_env)
    if state_of[final_env] == "success":
        return {"state": "completed", "detail": f"Live in {ENV_LABELS[final_env]}"}
    failed = [env for env in envs if state_of[env] in {"failure", "error"}]
    live = next((env for env in reversed(envs) if state_of[env] == "success"), None)
    if failed:
        problem = f"the {failed[0]} deployment needs attention; the IT team is looking into it"
        if live:
            return {"state": "delayed", "detail": f"Running in {ENV_LABELS[live]}; {problem}"}
        return {"state": "delayed", "detail": problem[0].upper() + problem[1:]}
    if live:
        nxt = envs[envs.index(live) + 1]
        waiting = "waiting for production approval" if nxt == "production" else f"moving to {ENV_LABELS[nxt]}"
        return {"state": "current", "detail": f"Running in {ENV_LABELS[live]}; {waiting}"}
    if any(state_of.values()):
        return {"state": "current", "detail": "Deployment in progress"}
    if ready:
        return {"state": "current", "detail": "Waiting to be deployed"}
    return {"state": "pending", "detail": "Not started"}


def pipeline_progress(status: str, snapshot: dict[str, Any], final_env: str = "production") -> list[dict[str, str]]:
    """Per-artifact progress built from the real stage pull requests."""
    stages = {s.get("agent"): s for s in snapshot.get("stages") or []}
    done_all = status == "completed"
    steps: list[dict[str, str]] = [
        {"id": "submitted", "label": "Request submitted", "state": "completed", "detail": "Request received"}
    ]
    focus_used = False
    for step_id, label, what in PIPELINE:
        if step_id == "code" and "code" not in stages:
            continue
        stage = stages.get(step_id)
        if done_all or (stage and stage.get("state") == "merged"):
            state, detail = "completed", f"{what} generated and approved"
        elif stage and stage.get("state") == "open":
            state, detail, focus_used = "current", f"{what} generated, waiting for review", True
        elif not focus_used and status not in {"rejected"}:
            focus_used = True
            if status == "more_information_required":
                state, detail = "delayed", "Waiting for more information from you"
            else:
                state, detail = "current", f"{what} is being prepared"
        elif not focus_used and status == "rejected":
            focus_used = True
            state, detail = "rejected", "Request closed before this step"
        else:
            state, detail = "pending", "Not started"
        steps.append({"id": step_id, "label": label, "state": state, "detail": detail})
    ready = not focus_used and status not in {"rejected"}
    steps.append(_deployment_step(snapshot, ready, final_env))
    return steps


def employee_progress(
    status: str, snapshot: dict[str, Any] | None = None, final_env: str = "production"
) -> list[dict[str, str]]:
    if snapshot is not None and snapshot.get("stages") is not None:
        return pipeline_progress(status, snapshot, final_env)
    if status == "submitted":
        current = 1
    elif status in {"under_review", "more_information_required"}:
        current = 2
    elif status in {"approved", "in_progress"}:
        current = 4
    elif status == "completed":
        current = len(STEPS)
    else:
        current = 3

    progress: list[dict[str, str]] = []
    for index, (step_id, label) in enumerate(STEPS):
        if status == "completed":
            state = "completed"
        elif status == "rejected" and index == current:
            state = "rejected"
        elif index < current:
            state = "completed"
        elif index == current:
            state = "delayed" if status == "more_information_required" else "current"
        else:
            state = "pending"
        progress.append({"id": step_id, "label": label, "state": state})
    return progress


def default_employee_update(status: str, snapshot: dict[str, Any] | None = None, final_env: str = "production") -> str:
    snapshot = snapshot or {}
    if status == "completed" and is_released(snapshot, final_env):
        return f"Your request has been completed. Your application is live in {ENV_LABELS[final_env]}."
    if status == "in_progress" and snapshot.get("completed"):
        envs = release_environments(final_env)
        states = _deployment_states(snapshot, final_env)
        if any(v in {"failure", "error"} for v in states.values()):
            return "Development is finished, but a deployment needs attention. The IT team is looking into it."
        live = next((env for env in reversed(envs) if states[env] == "success"), None)
        if live:
            nxt = envs[envs.index(live) + 1]
            if nxt == "production":
                return f"Your solution is running in {ENV_LABELS[live]} and is waiting for production approval."
            return f"Your solution is running in {ENV_LABELS[live]} and is moving to {ENV_LABELS[nxt]}."
        return "Development is finished. Your request is waiting to be deployed."
    return {
        "submitted": "We received your request. The IT team will review it next.",
        "under_review": "Your request is being reviewed by the IT team. We will update you if we need anything else.",
        "more_information_required": "The IT team needs more information to continue reviewing your request.",
        "approved": "Your request has been approved and is moving to implementation.",
        "in_progress": "Your request is in progress. No action is needed from you right now.",
        "completed": "Your request has been completed.",
        "rejected": "Your request has been closed. Contact the IT team if you have questions.",
    }.get(status, "The IT team is reviewing your request.")

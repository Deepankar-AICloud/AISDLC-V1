"""Apply a human model confirmation/override, then clear the pause.

Invoked by the feedback handler when a human runs `/model approve` or
`/model select <model> [reason]`. When a stage is paused for model confirmation it sets the
model for that stage and the orchestrator resumes on the next dispatch. Otherwise (model choice
is optional) `/model select <model>` pins a model for every remaining stage, and
`/model select auto` returns to automatic selection.
"""
from __future__ import annotations

import argparse
import json
import re
import sys
from typing import Optional

from .model_router import confirmation_required  # noqa: F401 (kept for parity)
from .orchestrator.state_store import load_state, save_state

# Key in selected_models/model_overrides for a model pinned for every remaining stage.
ALL_STAGES = "*"
MODEL_NAME = re.compile(r"[A-Za-z0-9][A-Za-z0-9._-]{0,63}")


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Confirm/override the stage model")
    parser.add_argument("--issue", type=int, required=True)
    parser.add_argument("--model", type=str, default=None,
                        help="Model to use; omit to accept the recommended model")
    parser.add_argument("--reason", type=str, default=None,
                        help="Override reason (required when choosing a non-recommended model)")
    parser.add_argument("--run-id", type=str, default="")
    parser.add_argument("--auto", action="store_true",
                        help="Timeout approval: accept the recommendation only if --agent is still "
                             "waiting and no human has chosen a model")
    parser.add_argument("--agent", type=str, default=None,
                        help="With --auto: the stage the timer was started for")
    args = parser.parse_args(argv)

    st = load_state(args.issue, args.run_id)
    if st is None:
        print(json.dumps({"ok": False, "error": "no SDLC state for this issue"}))
        return 1

    if args.auto:
        pending = st.pending_model_confirmation or {}
        agent = pending.get("agent")
        if not agent or agent != args.agent or agent in st.selected_models:
            print(json.dumps({"ok": True, "resume": False,
                              "info": "nothing to approve: the stage is no longer waiting"}))
            return 0
        st.selected_models[agent] = pending.get("recommended_model")
        st.model_overrides.pop(agent, None)
        save_state(st)
        print(json.dumps({
            "ok": True, "agent": agent, "recommended": pending.get("recommended_model"),
            "selected": pending.get("recommended_model"), "source": "timeout_auto_approval",
            "reason": None, "resume": True,
        }))
        return 0

    chosen_arg = (args.model or "").strip()
    if chosen_arg and not MODEL_NAME.fullmatch(chosen_arg):
        print(json.dumps({"ok": False, "error": "invalid model name"}))
        return 1

    if not st.pending_model_confirmation:
        # Model choice is optional: without a paused stage, `/model select <model>` pins a model
        # for every remaining stage and `/model select auto` returns to automatic selection.
        if not chosen_arg:
            print(json.dumps({"ok": False, "error": "no stage is waiting; use /model select <model>"}))
            return 1
        if chosen_arg.lower() == "auto":
            st.selected_models.pop(ALL_STAGES, None)
            st.model_overrides.pop(ALL_STAGES, None)
        else:
            st.selected_models[ALL_STAGES] = chosen_arg
            if args.reason:
                st.model_overrides[ALL_STAGES] = args.reason
        save_state(st)
        print(json.dumps({
            "ok": True, "scope": "remaining stages",
            "selected": None if chosen_arg.lower() == "auto" else chosen_arg,
            "source": "automatic" if chosen_arg.lower() == "auto" else "human_override",
            "reason": args.reason, "resume": False,
        }))
        return 0

    pending = st.pending_model_confirmation
    agent = pending.get("agent")
    recommended = pending.get("recommended_model")
    if agent in st.selected_models:
        # Already confirmed (by a human or the timeout) and resuming; don't start the stage twice.
        print(json.dumps({"ok": False, "error": f"the model for {agent} was already confirmed "
                          f"({st.selected_models[agent]}); use /model select <model> after the "
                          "stage starts to change later stages"}))
        return 1
    chosen = chosen_arg or recommended

    st.selected_models[agent] = chosen
    if chosen != recommended and args.reason:
        st.model_overrides[agent] = args.reason
    # The orchestrator clears pending_model_confirmation when it resumes.
    save_state(st)

    print(json.dumps({
        "ok": True, "agent": agent, "recommended": recommended,
        "selected": chosen,
        "source": "human_override" if chosen != recommended else "router_recommendation",
        "reason": args.reason, "resume": True,
    }))
    return 0


if __name__ == "__main__":
    sys.exit(main())

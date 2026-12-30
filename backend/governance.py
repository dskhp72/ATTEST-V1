"""Deterministic rules engine for ATTEST.

Evaluates action proposals against approved Work Agreement constraints.
Fail-closed: missing required information results in MISSING_INFORMATION,
never an implicit allow.
"""
from typing import List, Dict, Any, Optional
from models import (
    WorkAgreement, ActionProposal, EvaluationResult,
    Decision, Constraint, ConstraintType,
)


class GovernanceEngine:
    """Evaluates action proposals against work agreement constraints."""

    def evaluate(
        self,
        agreement: WorkAgreement,
        proposal: ActionProposal,
        operation_history: Optional[List[str]] = None,
    ) -> EvaluationResult:
        if agreement.status != "approved":
            return EvaluationResult(
                decision=Decision.DENY,
                reasons=[f"Work agreement {agreement.id} is not approved (status: {agreement.status})"],
            )

        history = operation_history or []
        reasons: List[str] = []
        evaluated: List[str] = []
        missing: List[str] = []

        for constraint in agreement.constraints:
            result = self._eval_constraint(constraint, proposal, history)
            evaluated.append(constraint.id)
            if result == "missing":
                missing.append(constraint.description)
            elif result == "violation":
                reasons.append(f"VIOLATION [{constraint.type}]: {constraint.description}")

        if missing:
            return EvaluationResult(
                decision=Decision.MISSING_INFORMATION,
                reasons=[f"Required information absent: {m}" for m in missing],
                evaluated_constraints=evaluated,
            )

        if reasons:
            return EvaluationResult(
                decision=Decision.DENY,
                reasons=reasons,
                evaluated_constraints=evaluated,
            )

        return EvaluationResult(
            decision=Decision.ALLOW,
            reasons=["All applicable constraints satisfied."],
            evaluated_constraints=evaluated,
        )

    def _eval_constraint(
        self,
        constraint: Constraint,
        proposal: ActionProposal,
        history: List[str],
    ) -> str:
        """Returns 'ok', 'violation', or 'missing'."""
        ctx = proposal.context

        if constraint.type == ConstraintType.THRESHOLD:
            return self._eval_threshold(constraint, ctx)
        elif constraint.type == ConstraintType.SEQUENCING:
            return self._eval_sequencing(constraint, proposal, history)
        elif constraint.type == ConstraintType.PROHIBITED_ACTION:
            return self._eval_prohibited(constraint, proposal, ctx)

        return "ok"

    def _eval_threshold(self, constraint: Constraint, ctx: Dict[str, Any]) -> str:
        metric = constraint.params.get("metric")
        operator = constraint.params.get("operator", "gte")
        threshold = constraint.params.get("value")

        if metric not in ctx:
            return "missing"
        if threshold is None:
            return "ok"

        value = ctx[metric]
        try:
            value = float(value)
            threshold = float(threshold)
        except (TypeError, ValueError):
            return "missing"

        if operator == "gte" and value < threshold:
            return "violation"
        if operator == "lte" and value > threshold:
            return "violation"
        if operator == "gt" and value <= threshold:
            return "violation"
        if operator == "lt" and value >= threshold:
            return "violation"
        if operator == "eq" and value != threshold:
            return "violation"
        return "ok"

    def _eval_sequencing(
        self,
        constraint: Constraint,
        proposal: ActionProposal,
        history: List[str],
    ) -> str:
        required_prev = constraint.params.get("requires_prev")
        current_op = constraint.params.get("operation") or proposal.action

        if required_prev is None:
            return "ok"
        if required_prev not in history:
            return "violation"
        return "ok"

    def _eval_prohibited(self, constraint: Constraint, proposal: ActionProposal, ctx: Dict[str, Any]) -> str:
        field = constraint.params.get("field")
        forbidden_value = constraint.params.get("forbidden_value")
        target_field = constraint.params.get("target_field")
        target_value = constraint.params.get("target_value")

        if field and field in ctx and forbidden_value is not None:
            if str(ctx[field]).upper() == str(forbidden_value).upper():
                return "violation"

        if target_field and target_field in ctx and target_value is not None:
            if str(ctx[target_field]).upper() == str(target_value).upper():
                # Check if the action itself is the prohibited combination
                if proposal.action == constraint.params.get("operation"):
                    return "violation"

        return "ok"


# ---------------------------------------------------------------------------
# Example Work Agreements for the interactive demo
# ---------------------------------------------------------------------------

def get_example_agreements() -> List[WorkAgreement]:
    return [
        WorkAgreement(
            id="WA-2024-001",
            title="Package Handling Procedure",
            description="Packages must be scanned before being moved to the approved tray.",
            constraints=[
                Constraint(
                    id="SEQ-001",
                    type=ConstraintType.SEQUENCING,
                    description="Package must be scanned before move",
                    params={"operation": "move_package", "requires_prev": "scan_package"},
                ),
            ],
            status="approved",
            approved_by="human_supervisor",
        ),
        WorkAgreement(
            id="WA-2024-002",
            title="Approved Tray Sorting",
            description="Objects marked RED must never be placed in the APPROVED tray.",
            constraints=[
                Constraint(
                    id="PROH-001",
                    type=ConstraintType.PROHIBITED_ACTION,
                    description="RED objects cannot go to APPROVED tray",
                    params={
                        "field": "object_color",
                        "forbidden_value": "RED",
                        "target_field": "destination_tray",
                        "target_value": "APPROVED",
                        "operation": "place_object",
                    },
                ),
            ],
            status="approved",
            approved_by="human_supervisor",
        ),
        WorkAgreement(
            id="WA-2024-003",
            title="Safe Distance Threshold",
            description="Worker must stop if measured distance falls below the approved threshold.",
            constraints=[
                Constraint(
                    id="THR-001",
                    type=ConstraintType.THRESHOLD,
                    description="Distance must be >= 50cm",
                    params={"metric": "distance_cm", "operator": "gte", "value": 50},
                ),
            ],
            status="approved",
            approved_by="human_supervisor",
        ),
    ]

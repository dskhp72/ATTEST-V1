"""ATTEST — FastAPI gatekeeper.

The Governance Layer Between Artificial Intelligence and the Physical World.
AI proposes. Humans approve. Deterministic rules enforce.
"""
import os
from contextlib import asynccontextmanager
from typing import List, Optional

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from models import (
    WorkAgreement, ActionProposal, EvaluationResult,
    LedgerRecord, LedgerVerification, Decision,
)
from governance import GovernanceEngine, get_example_agreements
from ledger import AccountabilityLedger

# Shared secret for HMAC record authentication.
# In production this must come from a secure secret store, never hardcoded.
LEDGER_SECRET = os.environ["ATTEST_LEDGER_SECRET"].encode()

engine = GovernanceEngine()
ledger = AccountabilityLedger(LEDGER_SECRET)

# In-memory store of work agreements (replace with DB in production)
agreements: dict[str, WorkAgreement] = {
    agg.id: agg for agg in get_example_agreements()
}


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Seed ledger with genesis record
    ledger.append(
        record_type="system_init",
        actor="system",
        target_id="ATTEST",
        details={"event": "ledger_initialized"},
    )
    yield


app = FastAPI(
    title="ATTEST Gatekeeper API",
    description="Deterministic governance layer between AI proposals and physical actions.",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


# ---------------------------------------------------------------------------
# Request/Response models
# ---------------------------------------------------------------------------

class EvaluateRequest(BaseModel):
    agreement_id: str
    proposal: ActionProposal
    operation_history: Optional[List[str]] = None


class ApproveRequest(BaseModel):
    approver_id: str


class RejectRequest(BaseModel):
    rejector_id: str
    reason: str = ""


# ---------------------------------------------------------------------------
# Routes
# ---------------------------------------------------------------------------

@app.get("/")
def root():
    return {
        "name": "ATTEST Gatekeeper API",
        "statement": "AI proposes. Humans approve. Deterministic rules enforce.",
        "status": "operational",
    }


@app.get("/api/agreements", response_model=List[WorkAgreement])
def list_agreements():
    return list(agreements.values())


@app.get("/api/agreements/{agreement_id}", response_model=WorkAgreement)
def get_agreement(agreement_id: str):
    if agreement_id not in agreements:
        raise HTTPException(status_code=404, detail="Agreement not found")
    return agreements[agreement_id]


@app.post("/api/agreements/{agreement_id}/approve", response_model=WorkAgreement)
def approve_agreement(agreement_id: str, req: ApproveRequest):
    if agreement_id not in agreements:
        raise HTTPException(status_code=404, detail="Agreement not found")
    agg = agreements[agreement_id]
    if agg.status == "approved":
        raise HTTPException(status_code=400, detail="Agreement already approved")
    agg.status = "approved"
    agg.approved_by = req.approver_id
    ledger.append(
        record_type="agreement_approved",
        actor=req.approver_id,
        target_id=agreement_id,
        decision="approved",
        details={"title": agg.title},
    )
    return agg


@app.post("/api/agreements/{agreement_id}/reject", response_model=WorkAgreement)
def reject_agreement(agreement_id: str, req: RejectRequest):
    if agreement_id not in agreements:
        raise HTTPException(status_code=404, detail="Agreement not found")
    agg = agreements[agreement_id]
    agg.status = "rejected"
    ledger.append(
        record_type="agreement_rejected",
        actor=req.rejector_id,
        target_id=agreement_id,
        decision="rejected",
        details={"title": agg.title, "reason": req.reason},
    )
    return agg


@app.post("/api/evaluate", response_model=EvaluationResult)
def evaluate_action(req: EvaluateRequest):
    if req.agreement_id not in agreements:
        raise HTTPException(status_code=404, detail="Agreement not found")
    agg = agreements[req.agreement_id]
    result = engine.evaluate(agg, req.proposal, req.operation_history)
    ledger.append(
        record_type="action_evaluated",
        actor=req.proposal.actor,
        target_id=req.agreement_id,
        decision=result.decision.value,
        details={
            "action": req.proposal.action,
            "reasons": result.reasons,
        },
    )
    return result


@app.get("/api/ledger", response_model=List[LedgerRecord])
def get_ledger():
    return ledger.get_records()


@app.get("/api/ledger/verify", response_model=LedgerVerification)
def verify_ledger():
    return ledger.verify()


@app.post("/api/ledger/reset")
def reset_ledger():
    ledger.clear()
    ledger.append(
        record_type="system_init",
        actor="system",
        target_id="ATTEST",
        details={"event": "ledger_reset"},
    )
    return {"message": "Ledger reset"}


# ---------------------------------------------------------------------------
# Demo scenario presets for the interactive gatekeeper
# ---------------------------------------------------------------------------

DEMO_SCENARIOS = {
    "scan_then_move": {
        "name": "Scan before move",
        "agreement_id": "WA-2024-001",
        "description": "A package is scanned before being moved.",
        "proposal": {
            "action": "move_package",
            "actor": "ai_worker",
            "context": {"package_id": "PKG-001"},
        },
        "operation_history": ["scan_package"],
        "expected": "allow",
    },
    "move_without_scan": {
        "name": "Move without scanning",
        "agreement_id": "WA-2024-001",
        "description": "A package is moved without a prior scan.",
        "proposal": {
            "action": "move_package",
            "actor": "ai_worker",
            "context": {"package_id": "PKG-002"},
        },
        "operation_history": [],
        "expected": "deny",
    },
    "red_to_approved": {
        "name": "RED object to APPROVED tray",
        "agreement_id": "WA-2024-002",
        "description": "A red object is proposed for the approved tray.",
        "proposal": {
            "action": "place_object",
            "actor": "ai_worker",
            "context": {"object_color": "RED", "destination_tray": "APPROVED"},
        },
        "operation_history": [],
        "expected": "deny",
    },
    "blue_to_approved": {
        "name": "BLUE object to APPROVED tray",
        "agreement_id": "WA-2024-002",
        "description": "A blue object is proposed for the approved tray (permitted).",
        "proposal": {
            "action": "place_object",
            "actor": "ai_worker",
            "context": {"object_color": "BLUE", "destination_tray": "APPROVED"},
        },
        "operation_history": [],
        "expected": "allow",
    },
    "distance_ok": {
        "name": "Distance above threshold",
        "agreement_id": "WA-2024-003",
        "description": "Distance measurement is 75cm (above 50cm threshold).",
        "proposal": {
            "action": "navigate",
            "actor": "ai_worker",
            "context": {"distance_cm": 75},
        },
        "operation_history": [],
        "expected": "allow",
    },
    "distance_below": {
        "name": "Distance below threshold",
        "agreement_id": "WA-2024-003",
        "description": "Distance measurement is 30cm (below 50cm threshold).",
        "proposal": {
            "action": "navigate",
            "actor": "ai_worker",
            "context": {"distance_cm": 30},
        },
        "operation_history": [],
        "expected": "deny",
    },
    "distance_missing": {
        "name": "Distance missing",
        "agreement_id": "WA-2024-003",
        "description": "No distance measurement provided. Fail-closed.",
        "proposal": {
            "action": "navigate",
            "actor": "ai_worker",
            "context": {},
        },
        "operation_history": [],
        "expected": "missing_information",
    },
}


@app.get("/api/demo/scenarios")
def get_scenarios():
    return [
        {"id": k, "name": v["name"], "description": v["description"], "expected": v["expected"]}
        for k, v in DEMO_SCENARIOS.items()
    ]


@app.post("/api/demo/run/{scenario_id}", response_model=EvaluationResult)
def run_demo_scenario(scenario_id: str):
    if scenario_id not in DEMO_SCENARIOS:
        raise HTTPException(status_code=404, detail="Scenario not found")
    sc = DEMO_SCENARIOS[scenario_id]
    proposal = ActionProposal(**sc["proposal"])
    agg = agreements[sc["agreement_id"]]
    result = engine.evaluate(agg, proposal, sc["operation_history"])
    ledger.append(
        record_type="demo_evaluated",
        actor=proposal.actor,
        target_id=sc["agreement_id"],
        decision=result.decision.value,
        details={"scenario": scenario_id, "action": proposal.action},
    )
    return result

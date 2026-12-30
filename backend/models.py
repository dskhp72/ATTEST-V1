"""Pydantic models for ATTEST governance system."""
from enum import Enum
from typing import Optional, List, Dict, Any
from pydantic import BaseModel, Field


class ConstraintType(str, Enum):
    THRESHOLD = "threshold"
    SEQUENCING = "sequencing"
    PROHIBITED_ACTION = "prohibited_action"


class Constraint(BaseModel):
    id: str
    type: ConstraintType
    description: str
    params: Dict[str, Any] = Field(default_factory=dict)


class WorkAgreement(BaseModel):
    id: str
    title: str
    description: str
    constraints: List[Constraint]
    status: str = "proposed"  # proposed | approved | rejected
    created_by: str = "ai_compiler"
    approved_by: Optional[str] = None


class ActionProposal(BaseModel):
    action: str
    actor: str = "ai_worker"
    context: Dict[str, Any] = Field(default_factory=dict)


class Decision(str, Enum):
    ALLOW = "allow"
    DENY = "deny"
    MISSING_INFORMATION = "missing_information"


class EvaluationResult(BaseModel):
    decision: Decision
    reasons: List[str] = Field(default_factory=list)
    evaluated_constraints: List[str] = Field(default_factory=list)


class LedgerRecord(BaseModel):
    id: str
    record_type: str  # agreement_approved | action_evaluated | agreement_rejected
    decision: Optional[str] = None
    actor: str
    target_id: str
    timestamp: str
    previous_hash: str
    record_hash: str
    hmac: str
    details: Dict[str, Any] = Field(default_factory=dict)


class LedgerVerification(BaseModel):
    valid: bool
    record_count: int
    broken_at: Optional[int] = None
    message: str

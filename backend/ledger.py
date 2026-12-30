"""HMAC-based hash-linked accountability ledger for ATTEST.

Each record contains a hash of its content plus the previous record's hash,
forming a chain. HMAC-SHA256 authenticates each record using a shared secret.
Tampering with any record breaks the chain and is detectable on verification.

This is a tamper-evident mechanism, NOT an immutable store. HMAC authenticates
record integrity with the shared secret; it does not prove human identity.
"""
import hmac
import hashlib
import json
import uuid
from datetime import datetime, timezone
from typing import List, Optional, Dict, Any
from models import LedgerRecord, LedgerVerification


class AccountabilityLedger:
    def __init__(self, secret: bytes):
        self._secret = secret
        self._records: List[LedgerRecord] = []

    def _compute_hash(self, data: Dict[str, Any]) -> str:
        canonical = json.dumps(data, sort_keys=True, separators=(",", ":"))
        return hashlib.sha256(canonical.encode()).hexdigest()

    def _compute_hmac(self, record_hash: str, previous_hash: str) -> str:
        msg = f"{record_hash}:{previous_hash}".encode()
        return hmac.new(self._secret, msg, hashlib.sha256).hexdigest()

    def append(
        self,
        record_type: str,
        actor: str,
        target_id: str,
        details: Optional[Dict[str, Any]] = None,
        decision: Optional[str] = None,
    ) -> LedgerRecord:
        previous_hash = self._records[-1].record_hash if self._records else "GENESIS"
        timestamp = datetime.now(timezone.utc).isoformat()
        record_id = str(uuid.uuid4())[:8].upper()

        content = {
            "id": record_id,
            "type": record_type,
            "decision": decision,
            "actor": actor,
            "target": target_id,
            "timestamp": timestamp,
            "previous_hash": previous_hash,
            "details": details or {},
        }
        record_hash = self._compute_hash(content)
        mac = self._compute_hmac(record_hash, previous_hash)

        record = LedgerRecord(
            id=record_id,
            record_type=record_type,
            decision=decision,
            actor=actor,
            target_id=target_id,
            timestamp=timestamp,
            previous_hash=previous_hash,
            record_hash=record_hash,
            hmac=mac,
            details=details or {},
        )
        self._records.append(record)
        return record

    def get_records(self) -> List[LedgerRecord]:
        return list(self._records)

    def verify(self) -> LedgerVerification:
        previous_hash = "GENESIS"
        for i, record in enumerate(self._records):
            content = {
                "id": record.id,
                "type": record.record_type,
                "decision": record.decision,
                "actor": record.actor,
                "target": record.target_id,
                "timestamp": record.timestamp,
                "previous_hash": record.previous_hash,
                "details": record.details,
            }
            expected_hash = self._compute_hash(content)
            expected_mac = self._compute_hmac(expected_hash, record.previous_hash)

            if record.previous_hash != previous_hash:
                return LedgerVerification(
                    valid=False,
                    record_count=len(self._records),
                    broken_at=i,
                    message=f"Chain broken at record {i}: previous_hash mismatch",
                )
            if record.record_hash != expected_hash:
                return LedgerVerification(
                    valid=False,
                    record_count=len(self._records),
                    broken_at=i,
                    message=f"Record {i} hash mismatch: content was altered",
                )
            if not hmac.compare_digest(record.hmac, expected_mac):
                return LedgerVerification(
                    valid=False,
                    record_count=len(self._records),
                    broken_at=i,
                    message=f"Record {i} HMAC mismatch: authentication failed",
                )
            previous_hash = record.record_hash

        return LedgerVerification(
            valid=True,
            record_count=len(self._records),
            message="Ledger chain intact. All records verified.",
        )

    def clear(self) -> None:
        self._records.clear()

import unittest

from teachhub_integrity import canonical_json_bytes, hash_audit_event, hash_bytes, verify_audit_chain


class HashingTests(unittest.TestCase):
    def test_same_bytes_same_digest(self):
        self.assertEqual(hash_bytes(b"teachhub"), hash_bytes(b"teachhub"))

    def test_changed_bytes_change_digest(self):
        self.assertNotEqual(hash_bytes(b"teachhub"), hash_bytes(b"TeachHub"))

    def test_canonical_json_ignores_mapping_key_order(self):
        self.assertEqual(canonical_json_bytes({"a": 1, "b": 2}),
                         canonical_json_bytes({"b": 2, "a": 1}))

    def test_non_finite_json_number_is_rejected(self):
        with self.assertRaises(ValueError):
            canonical_json_bytes({"value": float("nan")})

    def test_valid_chain_verifies(self):
        event1 = {"event_id": "e1", "tenant_id": "t1", "action": "course.created"}
        h1 = hash_audit_event(event1)
        event2 = {"event_id": "e2", "tenant_id": "t1", "action": "course.published"}
        h2 = hash_audit_event(event2, h1)
        chain = [
            {"event": event1, "previous_hash": "0" * 64, "event_hash": h1},
            {"event": event2, "previous_hash": h1, "event_hash": h2},
        ]
        self.assertTrue(verify_audit_chain(chain))

    def test_modified_event_fails_verification(self):
        event = {"event_id": "e1", "tenant_id": "t1", "action": "course.created"}
        record = {"event": event, "previous_hash": "0" * 64,
                  "event_hash": hash_audit_event(event)}
        record["event"]["action"] = "course.deleted"
        self.assertFalse(verify_audit_chain([record]))

    def test_wrong_order_or_missing_link_fails(self):
        event1 = {"event_id": "e1"}
        event2 = {"event_id": "e2"}
        h1 = hash_audit_event(event1)
        h2 = hash_audit_event(event2, h1)
        chain = [
            {"event": event1, "previous_hash": "0" * 64, "event_hash": h1},
            {"event": event2, "previous_hash": "0" * 64, "event_hash": h2},
        ]
        self.assertFalse(verify_audit_chain(chain))


if __name__ == "__main__":
    unittest.main()

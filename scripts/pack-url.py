import base64
import json
import re
import sys
from pathlib import Path

PHASES = {"bloodbath", "day", "night", "feast", "finale"}
DIE_MODES = {"0", "1", "2", "3"}
MAX_EVENTS = 50


def names_to_engine(text: str) -> str:
    replacements = [
        (r"\[Player1\]", "%0"),
        (r"\[Player2\]", "%1"),
        (r"\[Player3\]", "%2"),
        (r"\[Player4\]", "%3"),
        (r"\[they\]", "%N0"),
        (r"\[their\]", "%G0"),
        (r"\[them\]", "%A0"),
    ]
    out = text
    for pattern, repl in replacements:
        out = re.sub(pattern, repl, out, flags=re.IGNORECASE)
    return out


def participant_count(message: str) -> int:
    slots = [int(m) for m in re.findall(r"%[a-zA-Z]*([0-9])", message)]
    return (max(slots) + 1) if slots else 0


def validate_pack(pack: dict, source_name: str) -> None:
    events = pack.get("events")
    if not isinstance(events, list) or not (1 <= len(events) <= MAX_EVENTS):
        raise ValueError(f"{source_name}: events must contain 1..{MAX_EVENTS} items")

    for idx, ev in enumerate(events):
        text = ev.get("text", "")
        phase = ev.get("phase")
        die = ev.get("die")
        if not isinstance(text, str) or not text.strip():
            raise ValueError(f"{source_name} event[{idx}]: empty text")
        if phase not in PHASES:
            raise ValueError(f"{source_name} event[{idx}]: invalid phase {phase!r}")
        if die not in DIE_MODES:
            raise ValueError(f"{source_name} event[{idx}]: invalid die {die!r}")
        count = participant_count(names_to_engine(text))
        if count < 1:
            raise ValueError(f"{source_name} event[{idx}]: must reference [Player1]")
        if die in {"2", "3"} and count < 2:
            raise ValueError(f"{source_name} event[{idx}]: die={die!r} requires [Player2]")


def encode_pack_url(events: list[dict], base_url: str = "https://hungergamesimulator.org/custom") -> str:
    slim = [{"t": e["text"], "p": e["phase"], "d": e.get("die", "0")} for e in events]
    payload = json.dumps({"v": 2, "e": slim}, separators=(",", ":")).encode("utf-8")
    code = base64.urlsafe_b64encode(payload).decode("ascii").rstrip("=")
    return f"{base_url}?pack={code}"


if __name__ == "__main__":
    target = Path(sys.argv[1] if len(sys.argv) > 1 else "templates/starter-arena-pack.json")
    data = json.loads(target.read_text(encoding="utf-8"))
    validate_pack(data, str(target))
    print(encode_pack_url(data["events"]))

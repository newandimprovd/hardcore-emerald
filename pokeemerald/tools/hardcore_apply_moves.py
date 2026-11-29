#!/usr/bin/env python3
"""Assign Gen 4+ Physical/Special/Status split and Tackle 40/100 in src/data/battle_moves.h."""
import re
from pathlib import Path

MOVES_FILE = Path(__file__).resolve().parent.parent / "src" / "data" / "battle_moves.h"

PHYS_TYPES = {
    "TYPE_NORMAL",
    "TYPE_FIGHTING",
    "TYPE_FLYING",
    "TYPE_POISON",
    "TYPE_GROUND",
    "TYPE_ROCK",
    "TYPE_BUG",
    "TYPE_GHOST",
    "TYPE_STEEL",
}

FORCE_SPECIAL = {
    "MOVE_RAZOR_WIND",
    "MOVE_GUST",
    "MOVE_SONIC_BOOM",
    "MOVE_ACID",
    "MOVE_HYPER_BEAM",
    "MOVE_NIGHT_SHADE",
    "MOVE_SMOG",
    "MOVE_SLUDGE",
    "MOVE_SWIFT",
    "MOVE_TRI_ATTACK",
    "MOVE_SNORE",
    "MOVE_AEROBLAST",
    "MOVE_SLUDGE_BOMB",
    "MOVE_MUD_SLAP",
    "MOVE_HIDDEN_POWER",
    "MOVE_SHADOW_BALL",
    "MOVE_UPROAR",
    "MOVE_SPIT_UP",
    "MOVE_HYPER_VOICE",
    "MOVE_WEATHER_BALL",
    "MOVE_AIR_CUTTER",
    "MOVE_OVERHEAT",
    "MOVE_SILVER_WIND",
    "MOVE_SIGNAL_BEAM",
    "MOVE_MUD_SHOT",
    "MOVE_DOOM_DESIRE",
    "MOVE_PETAL_DANCE",
}

FORCE_PHYSICAL = {
    "MOVE_FIRE_PUNCH",
    "MOVE_ICE_PUNCH",
    "MOVE_THUNDER_PUNCH",
    "MOVE_RAZOR_LEAF",
    "MOVE_VINE_WHIP",
    "MOVE_BITE",
    "MOVE_WATERFALL",
    "MOVE_CLAMP",
    "MOVE_CRABHAMMER",
    "MOVE_THIEF",
    "MOVE_FLAME_WHEEL",
    "MOVE_OUTRAGE",
    "MOVE_SPARK",
    "MOVE_PURSUIT",
    "MOVE_CRUNCH",
    "MOVE_FAINT_ATTACK",
    "MOVE_BEAT_UP",
    "MOVE_KNOCK_OFF",
    "MOVE_DIVE",
    "MOVE_BLAZE_KICK",
    "MOVE_ICE_BALL",
    "MOVE_NEEDLE_ARM",
    "MOVE_DRAGON_CLAW",
    "MOVE_VOLT_TACKLE",
    "MOVE_LEAF_BLADE",
}

text = MOVES_FILE.read_text()

pattern = re.compile(r"(\[(MOVE_[A-Z0-9_]+)\]\s*=\s*\{)(.*?)(\n\s*\},)", re.S)

def transform(match: re.Match) -> str:
    prefix, name, body, suffix = match.groups()
    if name == "MOVE_NONE":
        split = "SPLIT_STATUS"
    else:
        pwr = int(re.search(r"\.power\s*=\s*(\d+)", body).group(1))
        tp = re.search(r"\.type\s*=\s*(TYPE_[A-Z]+)", body).group(1)
        if pwr == 0:
            split = "SPLIT_STATUS"
        elif name in FORCE_SPECIAL:
            split = "SPLIT_SPECIAL"
        elif name in FORCE_PHYSICAL:
            split = "SPLIT_PHYSICAL"
        elif tp in PHYS_TYPES:
            split = "SPLIT_PHYSICAL"
        else:
            split = "SPLIT_SPECIAL"

    if name == "MOVE_TACKLE":
        body = re.sub(r"(\.power\s*=\s*)35\b", r"\g<1>40", body)
        body = re.sub(r"(\.accuracy\s*=\s*)95\b", r"\g<1>100", body)

    if ".split" not in body:
        body = body + f"\n        .split = {split},"
    else:
        body = re.sub(r"\.split\s*=\s*SPLIT_[A-Z]+,", f".split = {split},", body)
    return prefix + body + suffix

new_text, count = pattern.subn(transform, text)
MOVES_FILE.write_text(new_text)
print(f"Updated {count} moves in {MOVES_FILE}")

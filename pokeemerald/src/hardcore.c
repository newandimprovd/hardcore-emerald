#include "global.h"
#include "battle.h"
#include "battle_pyramid.h"
#include "battle_setup.h"
#include "data.h"
#include "event_data.h"
#include "frontier_util.h"
#include "hardcore.h"
#include "item.h"
#include "money.h"
#include "overworld.h"
#include "pokemon.h"
#include "random.h"
#include "string_util.h"
#include "trainer_hill.h"
#include "constants/battle.h"
#include "constants/flags.h"
#include "constants/items.h"
#include "constants/map_groups.h"
#include "constants/trainers.h"
#include "constants/vars.h"

static EWRAM_DATA u16 sPendingDropItem = ITEM_NONE;

static const u8 sDeathCause00[] = _("bled out at the side\nof the road.\lNobody slowed down.");
static const u8 sDeathCause01[] = _("died owing money to\npeople who do not\lforgive.");
static const u8 sDeathCause02[] = _("was loved by no one\nin particular, and\lit showed.");
static const u8 sDeathCause03[] = _("stopped. The rest\nis paperwork.");
static const u8 sDeathCause04[] = _("died in the middle\nof a sentence.");
static const u8 sDeathCause05[] = _("met the only honest\nthing in Hoenn.\lIt was you.");
static const u8 sDeathCause06[] = _("looked at the sky\nand asked for a\lreason. None came.");
static const u8 sDeathCause07[] = _("will be missed by\na landlord.");
static const u8 sDeathCause08[] = _("died the way they\nlived. Poorly, and\lin public.");
static const u8 sDeathCause09[] = _("prayed. Something\nanswered. It was\lyou.");
static const u8 sDeathCause10[] = _("tripped over an\nunused TM and never\lgot back up.");
static const u8 sDeathCause11[] = _("had three Poké Balls\nand zero insurance.");
static const u8 sDeathCause12[] = _("vanished into the\nledger at 3 a.m.");
static const u8 sDeathCause13[] = _("checked the type\nchart too late.");
static const u8 sDeathCause14[] = _("forgot Healing\ncosts extra outside\lOldale Town.");
static const u8 sDeathCause15[] = _("became an entry in\nsomeone else's\lkill counter.");

static const u8 *const sDeathCauses[] =
{
    sDeathCause00,
    sDeathCause01,
    sDeathCause02,
    sDeathCause03,
    sDeathCause04,
    sDeathCause05,
    sDeathCause06,
    sDeathCause07,
    sDeathCause08,
    sDeathCause09,
    sDeathCause10,
    sDeathCause11,
    sDeathCause12,
    sDeathCause13,
    sDeathCause14,
    sDeathCause15,
};

static const u16 sDropTable[4][8] =
{
    /* Tier 0: 0..24 kills */
    {
        ITEM_POTION, ITEM_POTION, ITEM_ANTIDOTE, ITEM_POKE_BALL,
        ITEM_POKE_BALL, ITEM_PARALYZE_HEAL, ITEM_REPEL, ITEM_AWAKENING
    },
    /* Tier 1: 25..74 kills */
    {
        ITEM_SUPER_POTION, ITEM_POTION, ITEM_GREAT_BALL, ITEM_POKE_BALL,
        ITEM_BURN_HEAL, ITEM_ICE_HEAL, ITEM_SUPER_REPEL, ITEM_REVIVE
    },
    /* Tier 2: 75..149 kills */
    {
        ITEM_SUPER_POTION, ITEM_HYPER_POTION, ITEM_GREAT_BALL, ITEM_ULTRA_BALL,
        ITEM_FULL_HEAL, ITEM_REVIVE, ITEM_ETHER, ITEM_MAX_REPEL
    },
    /* Tier 3: 150+ kills */
    {
        ITEM_HYPER_POTION, ITEM_MAX_POTION, ITEM_ULTRA_BALL, ITEM_FULL_HEAL,
        ITEM_MAX_REVIVE, ITEM_ELIXIR, ITEM_DIRE_HIT, ITEM_X_ATTACK
    },
};

void HC_ApplyHealCharmStep(void)
{
    s32 i;
    u16 hp;
    u16 maxHp;
    u16 heal;

    if (!CheckBagHasItem(ITEM_HEAL_CHARM, 1))
        return;

    for (i = 0; i < PARTY_SIZE; i++)
    {
        if (GetMonData(&gPlayerParty[i], MON_DATA_SPECIES) == SPECIES_NONE
         || GetMonData(&gPlayerParty[i], MON_DATA_IS_EGG))
            continue;

        hp = GetMonData(&gPlayerParty[i], MON_DATA_HP);
        maxHp = GetMonData(&gPlayerParty[i], MON_DATA_MAX_HP);
        if (hp > 0 && hp < maxHp)
        {
            heal = 1 + (maxHp / 128);
            hp += heal;
            if (hp > maxHp)
                hp = maxHp;
            SetMonData(&gPlayerParty[i], MON_DATA_HP, &hp);
        }
    }
}

u16 HC_CheckNurseCost(void)
{
    s32 i;
    u8 maxLevel = 0;
    bool8 anyAlive = FALSE;
    u32 cost;

    for (i = 0; i < PARTY_SIZE; i++)
    {
        u16 species = GetMonData(&gPlayerParty[i], MON_DATA_SPECIES);
        u8 level;

        if (species == SPECIES_NONE || GetMonData(&gPlayerParty[i], MON_DATA_IS_EGG))
            continue;

        level = GetMonData(&gPlayerParty[i], MON_DATA_LEVEL);
        if (level > maxLevel)
            maxLevel = level;

        if (GetMonData(&gPlayerParty[i], MON_DATA_HP) > 0)
            anyAlive = TRUE;
    }

    cost = (u32)maxLevel * 40 + 200;
    if (cost > 0xFFFF)
        cost = 0xFFFF;

    VarSet(VAR_HC_NURSE_COST, (u16)cost);
    ConvertIntToDecimalStringN(gStringVar1, cost, STR_CONV_MODE_LEFT_ALIGN, 5);

    /* Oldale Town is the one free PokeCenter, matching Cherrygrove in Claude's nurse.asm. */
    if (gSaveBlock1Ptr->location.mapGroup == MAP_GROUP(MAP_OLDALE_TOWN_POKEMON_CENTER_1F)
     && gSaveBlock1Ptr->location.mapNum == MAP_NUM(MAP_OLDALE_TOWN_POKEMON_CENTER_1F))
        return 0;

    if (IsEnoughMoney(&gSaveBlock1Ptr->money, cost))
        return 1;

    if (!anyAlive)
        return 3;

    return 2;
}

void HC_PayNurseCost(void)
{
    u32 cost = VarGet(VAR_HC_NURSE_COST);

    RemoveMoney(&gSaveBlock1Ptr->money, cost);
}

u16 HC_PrepareTrainerAftermath(void)
{
    u16 kills;
    u32 lootMoney;
    u16 dropRoll;
    u16 dropThreshold;
    u8 tier;
    bool8 firstKill;

    sPendingDropItem = ITEM_NONE;

    if ((gBattleTypeFlags & (BATTLE_TYPE_FRONTIER | BATTLE_TYPE_SECRET_BASE | BATTLE_TYPE_LINK | BATTLE_TYPE_RECORDED_LINK))
     || CurrentBattlePyramidLocation() != PYRAMID_LOCATION_NONE
     || InTrainerHillChallenge()
     || gTrainerBattleOpponent_A == TRAINER_SECRET_BASE)
    {
        return 0;
    }

    kills = VarGet(VAR_HC_KILL_COUNT);
    firstKill = !FlagGet(FLAG_HC_KILLER_REVEALED);
    if (firstKill)
        FlagSet(FLAG_HC_KILLER_REVEALED);

    StringCopy(gStringVar1, gTrainers[gTrainerBattleOpponent_A].trainerName);

    /* 100 to 610 dollars off the body, x 3/2 with PURSE CHARM. */
    lootMoney = 100 + (Random() % 511);
    if (CheckBagHasItem(ITEM_PURSE_CHARM, 1))
        lootMoney = (lootMoney * 3) / 2;

    AddMoney(&gSaveBlock1Ptr->money, lootMoney);
    ConvertIntToDecimalStringN(gStringVar2, lootMoney, STR_CONV_MODE_LEFT_ALIGN, 5);

    /* Item drop: 64/256 base, 96/256 with LOOT CHARM. */
    dropThreshold = CheckBagHasItem(ITEM_LOOT_CHARM, 1) ? 96 : 64;
    dropRoll = Random() % 256;
    if (dropRoll < dropThreshold)
    {
        if (kills < 25)
            tier = 0;
        else if (kills < 75)
            tier = 1;
        else if (kills < 150)
            tier = 2;
        else
            tier = 3;

        sPendingDropItem = sDropTable[tier][Random() % 8];
    }

    StringCopy(gStringVar3, sDeathCauses[Random() % ARRAY_COUNT(sDeathCauses)]);

    if (kills < 0xFFFF)
        kills++;
    VarSet(VAR_HC_KILL_COUNT, kills);

    if (firstKill)
        return 1;

    /* Show cause-of-death line reliably early on (kills 2-4), then ~1 in 3 fights. */
    if (kills <= 4 || (Random() % 3) == 0)
        return 2;

    return 3;
}

u16 HC_TryGiveDroppedItem(void)
{
    u16 item = sPendingDropItem;

    sPendingDropItem = ITEM_NONE;
    if (item == ITEM_NONE)
        return FALSE;

    if (!AddBagItem(item, 1))
        return FALSE;

    CopyItemName(item, gStringVar3);
    return TRUE;
}

void HC_BufferKillCount(void)
{
    u16 kills = VarGet(VAR_HC_KILL_COUNT);

    ConvertIntToDecimalStringN(gStringVar1, kills, STR_CONV_MODE_LEFT_ALIGN, 5);
}

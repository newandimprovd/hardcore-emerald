EventScript_HardcoreTrainerAftermath::
	specialvar VAR_RESULT, HC_PrepareTrainerAftermath
	goto_if_eq VAR_RESULT, 0, EventScript_HardcoreAftermathDone
	goto_if_eq VAR_RESULT, 1, EventScript_HardcoreFirstKillReveal
	goto_if_eq VAR_RESULT, 2, EventScript_HardcoreDeathCause
	goto EventScript_HardcoreLootBody

EventScript_HardcoreFirstKillReveal::
	fadeoutbgm 1
	msgbox gText_HardcoreReveal1, MSGBOX_DEFAULT
	closemessage
	setvar VAR_0x8004, 1
	setvar VAR_0x8005, 1
	setvar VAR_0x8006, 8
	setvar VAR_0x8007, 5
	special ShakeCamera
	waitstate
	msgbox gText_HardcoreReveal2, MSGBOX_DEFAULT
	msgbox gText_HardcoreReveal3, MSGBOX_DEFAULT
	fadedefaultbgm
	goto EventScript_HardcoreLootBody

EventScript_HardcoreDeathCause::
	msgbox gText_HardcoreDeathCause, MSGBOX_DEFAULT
	goto EventScript_HardcoreLootBody

EventScript_HardcoreLootBody::
	msgbox gText_HardcoreLootMoney, MSGBOX_DEFAULT
	specialvar VAR_RESULT, HC_TryGiveDroppedItem
	goto_if_eq VAR_RESULT, TRUE, EventScript_HardcoreItemDrop
	closemessage
	return

EventScript_HardcoreItemDrop::
	playfanfare MUS_OBTAIN_ITEM
	waitfanfare
	msgbox gText_HardcoreLootItem, MSGBOX_DEFAULT
	closemessage
	return

EventScript_HardcoreAftermathDone::
	return

gText_HardcoreReveal1::
	.string "Oh no. {PLAYER} has killed\n"
	.string "{STR_VAR_1}.\p"
	.string "By accident.\n"
	.string "Probably.$"

gText_HardcoreReveal2::
	.string "The ground shook.\p"
	.string "Somewhere, something in the world\n"
	.string "changed, and it did not ask first.$"

gText_HardcoreReveal3::
	.string "From now on every trainer you\n"
	.string "beat will die. Kills are counted.\p"
	.string "Try to enjoy the number.$"

gText_HardcoreDeathCause::
	.string "{STR_VAR_1} {STR_VAR_3}$"

gText_HardcoreLootMoney::
	.string "{PLAYER} took ¥{STR_VAR_2}\n"
	.string "off the body.$"

gText_HardcoreLootItem::
	.string "Pockets held:\n"
	.string "{STR_VAR_3}.$"

gText_HardcoreNurseAskPaid::
	.string "Healing costs ¥{STR_VAR_1} today.\p"
	.string "Pay up and heal your POKéMON?$"

gText_HardcoreNurseNoMoney::
	.string "Cash up front. That's ¥{STR_VAR_1}.\p"
	.string "Come back when you have it.$"

gText_HardcoreNurseCharity::
	.string "You have nothing left.\n"
	.string "Not even a living POKéMON.\p"
	.string "This one is on the house.$"

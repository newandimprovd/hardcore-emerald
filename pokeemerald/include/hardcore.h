#ifndef GUARD_HARDCORE_H
#define GUARD_HARDCORE_H

void HC_ApplyHealCharmStep(void);
u16 HC_CheckNurseCost(void);
void HC_PayNurseCost(void);
u16 HC_PrepareTrainerAftermath(void);
u16 HC_TryGiveDroppedItem(void);
void HC_BufferKillCount(void);

#endif /* GUARD_HARDCORE_H */

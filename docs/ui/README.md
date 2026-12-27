# RoomCove UI specs

Start with [shared.md](shared.md). Every page spec refers to it.

## Pages

| # | Page | Route | Spec |
|---|---|---|---|
| 1 | Home | `/` | [01-home.md](pages/01-home.md) |
| 2 | About | `/about` | [02-about.md](pages/02-about.md) |
| 3 | Room Studio, step 1 | `/start` | [03-start.md](pages/03-start.md) |
| 4 | Saved room | `/room/[id]` | [04-room-overview.md](pages/04-room-overview.md) |
| 5 | Edit room | `/room/[id]/edit` | [05-edit.md](pages/05-edit.md) |
| 6 | Step 2, check the brief | `/room/[id]/brief` | [06-brief.md](pages/06-brief.md) |
| 7 | Step 3, pick an option | `/room/[id]/options` | [07-options.md](pages/07-options.md) |
| 8 | Step 4, your redesign | `/room/[id]/result` | [08-result.md](pages/08-result.md) |
| 9 | Show Room | `/show-room` | [09-show-room.md](pages/09-show-room.md) |
| 10 | Show Room example | `/show-room/[slug]` | [10-show-room-example.md](pages/10-show-room-example.md) |
| 11 | Not found | any unknown address | [11-not-found.md](pages/11-not-found.md) |

## Workflows

The n8n workflows that these pages call have their own specs, next to each definition: see [workflows/SHARED-SPEC.md](../../workflows/SHARED-SPEC.md).

## Build order

1. `shared.md` components: `RoomPage`, navigation, `WizardSteps`, fields.
2. Step pages 3, 6, 7, 8 (the flow).
3. Saved room and edit (4, 5).
4. Show Room (9, 10).
5. Home and About (1, 2).
6. Not found (11).

## Open items

- Page specs for home and about reference their copy in code rather than repeating it.
- The saved room's button labels need a check against the code.
- Walk each page at 375px wide before the Loom is recorded.

# Not found pages

**Purpose:** a clear dead end with a way forward.

## Global (`app/not-found.tsx`)

- `RoomPage`. Title "We couldn't find this page". Intro "Check the address, or start with a room of your own."
- `BrandIllustration state="empty"`, button "Room Studio" (`/start`).

## Room (`app/room/[id]/not-found.tsx`)

- `RoomPage`. Title "We couldn't find this room". Intro "Check that you have the whole link, or start a new room."
- Same illustration and "Room Studio" button.

## States

- Only the two states above. No other page is affected.

## Build prompt

```
Build the two not-found pages per docs/ui/pages/11-not-found.md. Keep the copy exact.
```

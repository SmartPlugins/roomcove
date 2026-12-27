# RoomCove diagrams

Flow and sequence diagrams for the app as it is built in `web/`. They are written in Mermaid, so they render on GitHub and in most Markdown viewers. Where a diagram shows something not yet built, it says so.

Related: [architecture](architecture.md), [decisions](decisions.md), [feature plan](../features/feature-plan.md), [Phase 0](../features/phase-0.md).

## 1. System context

Who uses RoomCove, and which outside services it calls.

```mermaid
flowchart LR
    visitor(["Visitor<br/>phone or computer"])
    subgraph app["RoomCove web app (Next.js, web/)"]
        pages["Pages<br/>form, brief, options, result, Show Room"]
        api["Route handlers<br/>app/api and app/room"]
        lib["Server code<br/>lib/steps.ts, lib/plan.ts, lib/usage.ts"]
        store[("Saved rooms<br/>web/.data")]
    end
    smallest["Smallest AI<br/>speech-to-text (called from the app)"]
    google["Google Gemini<br/>text, vision and image models"]
    gmail["Gmail<br/>sends the email"]
    oneMinFallback["1min.AI<br/>fallback, planned, not built"]

    subgraph n8n["n8n (one block, workflows behind it)"]
        direction TB
        wfBrief["roomcove-brief-generation<br/>POST /room-brief"]
        wfAsk["roomcove-ask-model<br/>POST /room-ask"]
        wfImage["roomcove-image-generation<br/>POST /room-image"]
        wfEmail["email-redesign<br/>POST /room-email (not yet live)"]
    end

    visitor --> pages
    pages --> api --> lib
    lib --> store
    lib -->|"brief: photo + answers"| wfBrief
    lib -->|"options and voice text: prompt (+ photo)"| wfAsk
    lib -->|"image: photo + instruction + brief"| wfImage
    lib -->|"email: images + option"| wfEmail
    wfBrief -->|"Gemini text"| google
    wfAsk -->|"Gemini text"| google
    wfImage -->|"Gemini image"| google
    wfEmail --> gmail
    wfAsk -. "fallback, planned" .-> oneMinFallback
    api -->|"voice clip"| smallest
    smallest -->|"transcript"| api
    api -->|"transcript as prompt"| wfAsk
```

Integration points: the app calls only the four webhooks above, each with its own address and shared secret. Each workflow holds its own model call, so changing a model means changing one workflow. The app never calls Google or 1min.AI directly.

## 2. Components inside the app

```mermaid
flowchart TB
    subgraph ui["Screens (components/)"]
        form["RoomForm, WallsField, MustStayField<br/>PhotoField, VoiceInput, SpeakForm"]
        briefUi["BriefForm"]
        optUi["OptionPicker, Changes"]
        resUi["BeforeAfter slider, EmailForm"]
        showUi["ShowRoomCarousel, ExampleViewer"]
    end

    subgraph routes["Route handlers (app/)"]
        r1["POST /api/rooms<br/>PUT /api/rooms/id"]
        r2["POST /api/rooms/id/brief"]
        r3["POST /api/rooms/id/options"]
        r4["POST /api/rooms/id/redesign"]
        r5["POST /api/rooms/id/email"]
        r6["POST /api/speech-to-form"]
    end

    subgraph core["Server rules (lib/)"]
        steps["steps.ts<br/>runs each paid step"]
        plan["plan.ts, money.ts<br/>budget, wall fit, trimming"]
        design["design.ts<br/>brief corrections, choices"]
        instr["ai/instruction.ts<br/>edit instruction from the list"]
        usage["usage.ts, ip-limit.ts<br/>daily caps, one run at a time"]
        storage["storage.ts<br/>room store"]
        settings["settings.ts<br/>model choice, caps"]
    end

    subgraph providers["Integration points (lib/ai/)"]
        p1["n8n-brief.ts<br/>POST /room-brief"]
        p2["n8n-ask.ts<br/>POST /room-ask (options, voice text)"]
        p3["n8n.ts<br/>POST /room-image"]
        p4["smallest.ts, speech-form.ts<br/>Smallest AI, called from the app"]
        p5["sample.ts<br/>made-up results, no outside calls"]
    end

    form --> r1
    briefUi --> r2
    optUi --> r3
    resUi --> r4
    resUi --> r5
    form --> r6
    r2 --> steps
    r3 --> steps
    r4 --> steps
    steps --> plan
    steps --> design
    steps --> instr
    steps --> usage
    steps --> storage
    steps --> p1
    steps --> p2
    steps --> p3
    r6 --> p4
    r6 --> p2
    steps -. "sample mode" .-> p5
    settings --> steps
```

## 3. Pipeline: from photo to redesign

The three paid steps, in order. Each one saves its result with the room, so a failed step does not lose the visitor's work.

```mermaid
flowchart LR
    A["Photo + answers<br/>budget, style, mood, ideas, must stay, wall sizes"] --> B
    B["1. Room brief<br/><i>AI reads the photo and answers</i><br/>checked by code"] --> C
    C["Visitor checks and corrects the brief"] --> D
    D["2. Three options<br/><i>AI writes the moves and costed changes</i><br/>code adds up costs and trims to budget"] --> E
    E["Visitor picks one option<br/>and unticks items"] --> F
    F["3. Redesign image<br/><i>AI edits the photo from the chosen list</i><br/>walls, windows, doors kept"] --> G
    G["Result page<br/>before/after slider, change list, total"]

    classDef ai fill:#f3e3d0,stroke:#8a5a2b,color:#2b1d0e;
    classDef human fill:#dbeee9,stroke:#2d6b5e,color:#0f2e28;
    classDef code fill:#ece8f7,stroke:#5b4a9a,color:#211a40;
    class B,D,F ai;
    class C,E human;
    class G code;
```

Colour key: orange = AI step, green = visitor action, purple = result shown by the app.

## 4. Sequence: upload the room

```mermaid
sequenceDiagram
    autonumber
    actor V as Visitor
    participant B as Browser
    participant API as POST /api/rooms
    participant P as prepare-photo.ts
    participant S as storage.ts

    V->>B: Picks a photo (JPG, PNG, WebP, HEIC)
    B->>B: Turns it upright, shrinks to 1600 px
    B->>API: Photo + form answers
    API->>API: Checks the photo and answers again
    API->>P: Strips location data
    API->>S: Saves the room under a random ID
    S-->>API: Room ID and revision
    API-->>B: Room ID
    B-->>V: Opens the room, ready for the brief
```

## 5. Sequence: room brief (step 1)

```mermaid
sequenceDiagram
    autonumber
    actor V as Visitor
    participant B as Browser
    participant R as POST /api/rooms/id/brief
    participant U as usage.ts / ip-limit.ts
    participant St as steps.ts
    participant N as n8n brief webhook
    participant S as storage.ts

    V->>B: Opens the brief page
    B->>R: Start brief
    R->>U: Check daily caps (visitor, whole app, per network)
    alt cap reached
        U-->>R: Refusal with "come back tomorrow"
        R-->>B: Friendly message
    else allowed
        U->>U: Count the try
        R->>St: makeBrief(room)
        St->>N: Photo + room type, style, mood, ideas, must stay (not budget or sizes)
        N-->>St: JSON brief
        St->>St: parseBrief checks the fields<br/>budget, walls, must-stay copied from the form
        alt brief is valid
            St->>S: Save design with brief
            S-->>B: Brief summary shown
        else brief is invalid or AI fails
            St-->>B: Message, and the try is given back
        end
    end
    V->>B: Corrects the summary
    B->>R: Corrected brief
    R->>St: correctBrief (code checks each field)
    St->>S: Save corrections first
```

## 6. Sequence: three improvement options (step 2)

```mermaid
sequenceDiagram
    autonumber
    actor V as Visitor
    participant B as Browser
    participant R as POST /api/rooms/id/options
    participant St as steps.ts
    participant O as n8n ask workflow (Gemini)
    participant P as plan.ts
    participant S as storage.ts

    B->>R: Generate options
    R->>St: makeOptions(room, corrected brief)
    St->>S: Save corrections if they changed
    St->>O: Photo + brief + prompt with option limits
    O-->>St: Draft options (Quick refresh, Balanced, Full budget)
    St->>P: planOption() for each draft
    P->>P: Replace items too wide for their wall, or drop them
    P->>P: Drop items that would replace a must-stay item
    P->>P: Sum costs in whole cents, and drop lowest-ranked paid items until each total fits
    alt a draft is malformed
        St->>O: Ask once more with the problems listed
        O-->>St: Corrected draft (or failure shown to visitor)
    end
    St->>S: Save the three options
    S-->>B: Options page
    V->>B: Picks one option, unticks anything unwanted
    B->>B: Total and budget left update on screen
```

## 7. Sequence: redesign image (step 3)

```mermaid
sequenceDiagram
    autonumber
    actor V as Visitor
    participant B as Browser
    participant R as POST /api/rooms/id/redesign
    participant St as steps.ts
    participant I as instruction.ts
    participant E as Image editor
    participant S as storage.ts

    V->>B: Confirms the chosen option
    B->>R: Redesign with the kept items
    R->>St: makeRedesign(room, choice)
    St->>I: Build the instruction from the kept items only<br/>(no prices, no budget)
    St->>E: Original photo + instruction + seed
    Note over E: n8n image workflow, which calls Gemini image model
    E-->>St: Image bytes, model name, cost if given
    St->>S: Save redesign with the option
    S-->>B: Result page
    B-->>V: Before/after slider and change list
```

## 8. Sequence: voice entry on the form (built)

The feature plan lists voice as a Phase 3 feature. This flow is already in the code and can be shown as a bonus, but it is not part of the core promise.

```mermaid
sequenceDiagram
    autonumber
    actor V as Visitor
    participant B as Browser (VoiceInput)
    participant R as POST /api/speech-to-form
    participant U as ip-limit.ts
    participant ST as Smallest AI (speech-to-text)
    participant O as n8n ask workflow (Gemini)

    V->>B: Presses to speak (under a minute)
    B->>R: Audio clip
    R->>U: Network cap for text requests
    alt sample mode
        R-->>B: Made-up form answer, and no audio leaves the server
    else live
        R->>ST: Audio bytes
        ST-->>R: Transcript
        R->>O: Transcript + field rules (text only, no photo)
        O-->>R: JSON: budget, room type, style, mood, ideas
        R->>R: parseSpokenForm checks each field, and unmatched words go to ideas
        R-->>B: Form fields filled in
    end
    B-->>V: Visitor checks the form and presses Next
```

## 9. Sequence: share by email (built, not yet live)

```mermaid
sequenceDiagram
    autonumber
    actor V as Visitor
    participant B as Browser (EmailForm)
    participant R as POST /api/rooms/id/email
    participant E as lib/email.ts
    participant N as n8n email webhook
    participant G as Gmail (inside n8n)

    V->>B: Name, address, option to send, optional brief
    B->>R: Request
    R->>E: Check name and address, build payload
    Note over E: Sample results are refused, never emailed
    E->>N: Before photo, after photo, option summary and costs
    N->>G: Sends the email
    G-->>V: Email with the two pictures
```

## 10. Daily limits and sample mode

```mermaid
flowchart TD
    start(["Paid step requested"]) --> sample{"Sample mode on?"}
    sample -- "yes (development only)" --> fake["Made-up results, no outside calls<br/>separate usage file"]
    sample -- "no" --> keys{"Keys and webhook set?"}
    keys -- "no" --> off["Redesigns switched off<br/>visitor's room stays saved"]
    keys -- "yes" --> ip{"Per network address<br/>under its daily cap?"}
    ip -- "no" --> later["Come back tomorrow"]
    ip -- "yes" --> app{"Visitor and whole-app<br/>caps under limit?"}
    app -- "no" --> later
    app -- "yes" --> busy{"Another step running<br/>for this room?"}
    busy -- "yes" --> wait["Wait for the step in progress"]
    busy -- "no" --> run["Run the AI step"]
    run --> ok{"Succeeded?"}
    ok -- "yes" --> saved["Saved, try counted"]
    ok -- "no" --> refund["Friendly message<br/>try given back"]
```

Caps are set in `web/lib/settings.ts` (images: 5 per visitor, 20 for the whole app per day; text steps: 20 and 80). Each can be changed with an environment variable.

## 11. Where each AI capability runs

| Capability | Provider in the default setup | Can be swapped to | Code |
|---|---|---|---|
| Room brief (vision) | n8n brief workflow (`POST /room-brief`), Gemini | Change the model inside the workflow | `lib/ai/n8n-brief.ts` |
| Three options (text + vision) | n8n ask workflow, Gemini | Change the model inside the workflow | `lib/ai/n8n-ask.ts`, `lib/ai/options.ts` |
| Redesign image (image edit) | n8n image workflow, Gemini image model | Change the model inside the workflow | `lib/ai/n8n.ts` |
| Voice to text | Smallest AI Pulse Pro | Not yet swappable | `lib/ai/smallest.ts` |
| Voice to form fields (text) | n8n ask workflow, Gemini | Change the model inside the workflow | `lib/ai/speech-form.ts`, `lib/ai/n8n-ask.ts` |
| Email | n8n webhook with Gmail node | Any email service | `lib/email.ts` |

Status from the docs: the image step has been tried on three real rooms. Brief and options have been tested with made-up replies only. Voice and email are built but not yet checked end to end.

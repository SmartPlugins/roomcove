// Reads and checks a room form sent to the server.

import { cleanJpeg, MAX_PHOTO_BYTES, type CleanPhoto } from "./photo.ts";
import { validateAnswers, type Answers, type FieldErrors } from "./room.ts";

const MAX_BODY_BYTES = MAX_PHOTO_BYTES + 200_000; // Room for the answers beside the photo.

type RoomRequest = { answers: Answers; photo?: CleanPhoto };

/** Returns the checked form, or the error response to send back. */
export async function readRoomRequest(request: Request, { photoRequired }: { photoRequired: boolean }): Promise<RoomRequest | Response> {
  const length = Number(request.headers.get("content-length"));
  if (!length) return failure(411, { form: "The request has no size." });
  if (length > MAX_BODY_BYTES) return failure(413, { photo: "This photo is too large. Try another one." });

  let form: FormData;
  let input: unknown;
  try {
    form = await request.formData();
    input = JSON.parse(String(form.get("answers")));
  } catch {
    return failure(400, { form: "We couldn't read the form. Try again." });
  }

  const result = validateAnswers(input);
  const errors: FieldErrors = result.ok ? {} : result.errors;

  const file = form.get("photo");
  let photo: CleanPhoto | null = null;
  if (file instanceof File) {
    if (file.size > MAX_PHOTO_BYTES) return failure(413, { photo: "This photo is too large. Try another one." });
    photo = cleanJpeg(new Uint8Array(await file.arrayBuffer()));
    if (!photo) errors.photo = "This file isn't a photo we can use. Try another one.";
  } else if (photoRequired) {
    errors.photo = "Add a photo of your room.";
  }

  if (!result.ok || Object.keys(errors).length > 0) return failure(422, errors);
  return { answers: result.answers, photo: photo ?? undefined };
}

export function failure(status: number, errors: FieldErrors) {
  return Response.json({ errors }, { status, headers: { "Cache-Control": "no-store" } });
}

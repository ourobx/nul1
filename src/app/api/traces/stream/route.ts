import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const encoder = new TextEncoder();
  const locale = new URL(request.url).searchParams.get("locale") || "tr";

  const stream = new ReadableStream({
    start(controller) {
      controller.enqueue(encoder.encode(`event: ready\ndata: ${JSON.stringify({ locale })}\n\n`));
      const interval = setInterval(() => {
        controller.enqueue(encoder.encode(": keep-alive\n\n"));
      }, 15_000);
      (stream as unknown as { _nul1Interval?: ReturnType<typeof setInterval> })._nul1Interval = interval;
    },
  });

  return new NextResponse(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}

import { addSSEClient, removeSSEClient } from '@/lib/store';

export const dynamic = 'force-dynamic';

export async function GET() {
    const stream = new ReadableStream({
        start(controller) {
            addSSEClient(controller);
            // Send initial heartbeat
            controller.enqueue(new TextEncoder().encode('data: {"type":"connected"}\n\n'));

            // Heartbeat every 30s to keep connection alive
            const heartbeat = setInterval(() => {
                try {
                    controller.enqueue(new TextEncoder().encode('data: {"type":"heartbeat"}\n\n'));
                } catch {
                    clearInterval(heartbeat);
                    removeSSEClient(controller);
                }
            }, 30000);
        },
        cancel(controller) {
            removeSSEClient(controller);
        },
    });

    return new Response(stream, {
        headers: {
            'Content-Type': 'text/event-stream',
            'Cache-Control': 'no-cache, no-transform',
            'Connection': 'keep-alive',
            'X-Accel-Buffering': 'no',
        },
    });
}

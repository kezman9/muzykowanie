/** Kolejka zdarzeń piosenki. Każde oddaje dokładnie raz, tuż przed jego czasem. */
export class EventQueue<T extends { t: number }> {
  private next = 0;

  constructor(private readonly events: readonly T[], fromMs = -Infinity) {
    while (this.next < events.length && events[this.next]!.t < fromMs) this.next++;
  }

  /** Zdarzenia do chwili `horizon` wraz z opóźnieniem względem bieżącej pozycji. */
  take(position: number, horizon: number): { event: T; delayMs: number }[] {
    const due: { event: T; delayMs: number }[] = [];
    while (this.next < this.events.length && this.events[this.next]!.t <= horizon) {
      const event = this.events[this.next++]!;
      due.push({ event, delayMs: Math.max(0, event.t - position) });
    }
    return due;
  }
}

/**
 * Action Event Emitter
 * 
 * Event emission and subscription system.
 */

type EventHandler = (data: unknown) => void | Promise<void>;
type EventMap = Map<string, Set<EventHandler>>;

class ActionEmitter {
  private events: EventMap = new Map();

  /**
   * Emit an event
   */
  emit(event: string, data?: unknown): void {
    const handlers = this.events.get(event);
    if (!handlers) {
      return;
    }

    for (const handler of handlers) {
      try {
        handler(data);
      } catch (error) {
        console.error(`Error in event handler for ${event}:`, error);
      }
    }
  }

  /**
   * Subscribe to an event
   */
  on(event: string, handler: EventHandler): () => void {
    if (!this.events.has(event)) {
      this.events.set(event, new Set());
    }

    this.events.get(event)!.add(handler);

    // Return unsubscribe function
    return () => {
      const handlers = this.events.get(event);
      if (handlers) {
        handlers.delete(handler);
        if (handlers.size === 0) {
          this.events.delete(event);
        }
      }
    };
  }

  /**
   * Subscribe to an event once
   */
  once(event: string, handler: EventHandler): void {
    const unsubscribe = this.on(event, (data) => {
      handler(data);
      unsubscribe();
    });
  }

  /**
   * Remove all listeners for an event
   */
  off(event: string): void {
    this.events.delete(event);
  }

  /**
   * Remove all listeners
   */
  removeAllListeners(): void {
    this.events.clear();
  }

  /**
   * Get listener count for an event
   */
  listenerCount(event: string): number {
    return this.events.get(event)?.size || 0;
  }

  /**
   * Get all event names
   */
  eventNames(): string[] {
    return Array.from(this.events.keys());
  }
}

/**
 * Global action emitter instance
 */
export const emitter = new ActionEmitter();

/**
 * Emit an action event
 */
export function emit(event: string, data?: unknown): void {
  emitter.emit(event, data);
}

/**
 * Subscribe to action events
 */
export function on(event: string, handler: EventHandler): () => void {
  return emitter.on(event, handler);
}

/**
 * Subscribe to action event once
 */
export function once(event: string, handler: EventHandler): void {
  emitter.once(event, handler);
}

/**
 * Remove event listeners
 */
export function off(event: string): void {
  emitter.off(event);
}


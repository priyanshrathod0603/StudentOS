type EventCallback = (...args: unknown[]) => void;

class EventEmitter {
  private events: Map<string, EventCallback[]> = new Map();

  on(event: string, callback: EventCallback): () => void {
    if (!this.events.has(event)) {
      this.events.set(event, []);
    }
    this.events.get(event)!.push(callback);
    
    return () => this.off(event, callback);
  }

  off(event: string, callback: EventCallback): void {
    const callbacks = this.events.get(event);
    if (callbacks) {
      const index = callbacks.indexOf(callback);
      if (index !== -1) {
        callbacks.splice(index, 1);
      }
    }
  }

  emit(event: string, ...args: unknown[]): void {
    const callbacks = this.events.get(event);
    if (callbacks) {
      callbacks.forEach(callback => callback(...args));
    }
  }

  once(event: string, callback: EventCallback): void {
    const wrapper = (...args: unknown[]) => {
      callback(...args);
      this.off(event, wrapper);
    };
    this.on(event, wrapper);
  }
}

export const eventEmitter = new EventEmitter();

export const DASHBOARD_EVENTS = {
  DATA_CHANGED: 'dashboard:data-changed',
  ATTENDANCE_CHANGED: 'dashboard:attendance-changed',
  STUDY_CHANGED: 'dashboard:study-changed',
  TODO_CHANGED: 'dashboard:todo-changed',
  FINANCE_CHANGED: 'dashboard:finance-changed',
  HABITS_CHANGED: 'dashboard:habits-changed',
  EXAMS_CHANGED: 'dashboard:exams-changed',
  ASSIGNMENTS_CHANGED: 'dashboard:assignments-changed',
  NOTIFICATIONS_CHANGED: 'dashboard:notifications-changed',
} as const;
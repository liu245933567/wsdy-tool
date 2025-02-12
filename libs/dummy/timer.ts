export class TimmerCluster {
  private timerMap: Record<
    string,
    {
      timer: NodeJS.Timeout;
      type: 'timeout' | 'interval';
    }
  > = {};
  private timerIndex = 1;

  setTimeout(callback: () => void, ns: number) {
    const key = `id-${this.timerIndex++}`;

    if (this.timerMap[key]) {
      clearTimeout(this.timerMap[key].timer);
      delete this.timerMap[key];
    }

    this.timerMap[key] = {
      timer: setTimeout(callback, ns),
      type: 'timeout',
    };

    return this.timerMap[key].timer;
  }

  clearTimeout(key: NodeJS.Timeout | string) {
    if (typeof key === 'string') {
      clearTimeout(this.timerMap[key].timer);
      delete this.timerMap[key];
    } else {
      clearTimeout(key);
    }
  }

  setInterval(callback: () => void, ns: number) {
    const key = `id-${this.timerIndex++}`;

    if (this.timerMap[key]) {
      clearInterval(this.timerMap[key].timer);
      delete this.timerMap[key];
    }

    this.timerMap[key] = {
      timer: setInterval(callback, ns),
      type: 'interval',
    };

    return this.timerMap[key].timer;
  }

  clearInterval(key: NodeJS.Timeout | string) {
    if (typeof key === 'string') {
      clearInterval(this.timerMap[key].timer);
      delete this.timerMap[key];
    } else {
      clearInterval(key);
    }
  }

  clearAll() {
    Object.values(this.timerMap).forEach((item) => {
      if (item.type === 'timeout') {
        clearTimeout(item.timer);
      } else {
        clearInterval(item.timer);
      }
    });
  }
}

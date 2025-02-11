export class TimmerCluster {
  private timerMap: Record<number, NodeJS.Timeout> = {};
  private timerId = 1;

  setTimeout(callback: () => void, ns: number) {
    const key = this.timerId++;

    if (this.timerMap[key]) {
      clearTimeout(this.timerMap[key]);
      delete this.timerMap[key];
    }

    this.timerMap[key] = setTimeout(callback, ns);

    return this.timerMap[key];
  }

  addInterval(callback: () => void, ns: number) {
    const key = this.timerId++;

    if (this.timerMap[key]) {
      clearInterval(this.timerMap[key]);
      delete this.timerMap[key];
    }

    this.timerMap[key] = setInterval(callback, ns);

    return this.timerMap[key];
  }

  clearAll() {
    Object.keys(this.timerMap).forEach((key) => {
      clearTimeout(this.timerMap[Number(key)]);
      clearInterval(this.timerMap[Number(key)]);
    });
  }
}

// program to implement queue data structure
export class Queue {
  items: { [key: number]: any };
  headIndex: number;
  tailIndex: number;
  constructor() {
    this.items = {};
    this.headIndex = 0;
    this.tailIndex = 0;
  }

  //adds a new element
  enqueue(element: any): void {
    this.items[this.tailIndex] = element;
    this.tailIndex++;
  }

  //removes an element from head of the queue
  dequeue(): any {
    const removedElement = this.items[this.headIndex];
    delete this.items[this.headIndex];
    this.headIndex++;
    return removedElement;
  }

  //shows the head element of the  queue
  peek(): any {
    const peekElement = this.items[this.headIndex];
    return peekElement;
  }

  //shows the number of items in queue
  size(): number {
    return this.tailIndex - this.headIndex;
  }

  //checks if queue is empty or not
  isEmpty(): boolean {
    if (this.tailIndex - this.headIndex == 0) {
      return true;
    } else {
      return false;
    }
  }

  //empty the queue
  clear(): void {
    this.items = {};
    this.headIndex = 0;
    this.tailIndex = 0;
  }
}

import { describe, expect, it } from 'vitest';
import { Queue } from '../../src/collections/Queue';
import { Stack } from '../../src/collections/Stack';

describe('Stack<T>', () => {
  it('inicia vazia e retorna undefined em pop e peek', () => {
    const stack = new Stack<string>();
    expect(stack.isEmpty()).toBe(true);
    expect(stack.size).toBe(0);
    expect(stack.peek()).toBeUndefined();
    expect(stack.pop()).toBeUndefined();
  });

  it('obedece política LIFO e peek não remove elemento', () => {
    const stack = new Stack<number>();
    stack.push(10);
    stack.push(20);
    stack.push(30);

    expect(stack.peek()).toBe(30);
    expect(stack.size).toBe(3);

    expect(stack.pop()).toBe(30);
    expect(stack.pop()).toBe(20);
    expect(stack.pop()).toBe(10);
    expect(stack.pop()).toBeUndefined();
    expect(stack.isEmpty()).toBe(true);
  });
});

describe('Queue<T>', () => {
  it('inicia vazia e retorna undefined em dequeue e front', () => {
    const queue = new Queue<number>();
    expect(queue.isEmpty()).toBe(true);
    expect(queue.size).toBe(0);
    expect(queue.front()).toBeUndefined();
    expect(queue.dequeue()).toBeUndefined();
  });

  it('obedece política FIFO e front não remove elemento', () => {
    const queue = new Queue<number>(2);
    queue.enqueue(101);
    queue.enqueue(102);
    queue.enqueue(103);

    expect(queue.front()).toBe(101);
    expect(queue.size).toBe(3);

    expect(queue.dequeue()).toBe(101);
    expect(queue.dequeue()).toBe(102);
    expect(queue.dequeue()).toBe(103);
    expect(queue.dequeue()).toBeUndefined();
  });

  it('suporta operações intercaladas e reutilização com redimensionamento circular', () => {
    const queue = new Queue<string>(2);
    queue.enqueue('A');
    queue.enqueue('B');
    expect(queue.dequeue()).toBe('A');

    queue.enqueue('C');
    queue.enqueue('D'); // força wrap-around + resize
    queue.enqueue('E');

    expect(queue.dequeue()).toBe('B');
    expect(queue.dequeue()).toBe('C');
    expect(queue.dequeue()).toBe('D');
    expect(queue.dequeue()).toBe('E');
    expect(queue.isEmpty()).toBe(true);

    // Reutilização após esvaziar completamente
    queue.enqueue('F');
    expect(queue.front()).toBe('F');
    expect(queue.dequeue()).toBe('F');
  });
});

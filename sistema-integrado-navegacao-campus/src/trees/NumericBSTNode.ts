export class NumericBSTNode {
  value: number;
  left: NumericBSTNode | null = null;
  right: NumericBSTNode | null = null;

  constructor(value: number) {
    this.value = value;
  }
}

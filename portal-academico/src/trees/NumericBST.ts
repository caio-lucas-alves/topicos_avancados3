class BSTNode {
  constructor(
    public readonly value: number,
    public left: BSTNode | null = null,
    public right: BSTNode | null = null
  ) {}
}

export class NumericBST {
  private root: BSTNode | null = null;

  insert(value: number): boolean {
    if (!Number.isFinite(value)) {
      return false;
    }

    if (this.root === null) {
      this.root = new BSTNode(value);
      return true;
    }

    let current: BSTNode | null = this.root;
    while (current !== null) {
      if (value === current.value) {
        return false;
      }
      if (value < current.value) {
        if (current.left === null) {
          current.left = new BSTNode(value);
          return true;
        }
        current = current.left;
      } else {
        if (current.right === null) {
          current.right = new BSTNode(value);
          return true;
        }
        current = current.right;
      }
    }
    return false;
  }

  contains(value: number): boolean {
    let current = this.root;
    while (current !== null) {
      if (value === current.value) return true;
      current = value < current.value ? current.left : current.right;
    }
    return false;
  }

  height(): number {
    return this.computeHeight(this.root);
  }

  private computeHeight(node: BSTNode | null): number {
    if (node === null) return -1;
    const leftH = this.computeHeight(node.left);
    const rightH = this.computeHeight(node.right);
    return 1 + Math.max(leftH, rightH);
  }

  inOrder(): number[] {
    const result: number[] = [];
    const traverse = (node: BSTNode | null): void => {
      if (node === null) return;
      traverse(node.left);
      result.push(node.value);
      traverse(node.right);
    };
    traverse(this.root);
    return result;
  }
}

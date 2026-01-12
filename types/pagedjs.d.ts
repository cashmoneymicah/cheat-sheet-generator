declare module 'pagedjs' {
  export class Previewer {
    preview(
      content: HTMLElement | string,
      stylesheets?: string[],
      renderTo?: HTMLElement
    ): Promise<{
      total: number;
      performance: number;
    }>;
  }

  export class Chunker {
    constructor(content: HTMLElement, styles?: string[]);
  }

  export class Polisher {
    constructor();
  }
}

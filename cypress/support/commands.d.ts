export {};

declare global {
  namespace Cypress {
    interface Chainable<Subject = any> {
      getBySel(selector: string, ...args: any[]): Chainable<any>;
      getBySelLike(selector: string, ...args: any[]): Chainable<any>;
      stubLogin(): Chainable<void>;
    }
  }
}

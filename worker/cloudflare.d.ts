// The one Workers runtime module the Worker imports (the project's types are the browser's).
declare module 'cloudflare:email' {
  export class EmailMessage {
    constructor(from: string, to: string, raw: string);
  }
}

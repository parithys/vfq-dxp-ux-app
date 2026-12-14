declare module 'virtual:routes' {
  export const ROUTES: { path: string; Component: () => JSX.Element }[];
  export const REDIRECTS: { source: string; destination: string }[];
  export const NOT_FOUND: () => JSX.Element;
}

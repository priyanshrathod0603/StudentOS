/// <reference types="vite/client" />
/// <reference types="@types/node" />

declare module '*.css' {
  const content: string
  export default content
}
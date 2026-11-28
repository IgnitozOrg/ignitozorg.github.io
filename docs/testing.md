# Testing

## Unit tests

Keep Vitest files (`*.spec.ts`) alongside the code they test. Use Vue Test Utils
for component tests and Playwright for flows that need a real browser.

- Test observable behavior. Cover relevant success, empty, and error states.
- Mock external requests, use deterministic fixtures, and await asynchronous
  updates. Restore stubs after each test.
- Select elements by role, accessible name, visible text, semantic HTML, or
  meaningful attributes. Keep CSS class names out of selectors and assertions.
  Reserve `data-testid` for elements without a stable semantic selector.

```ts
expect(wrapper.get('[role="status"]').text()).toBe("Cambios guardados");
```

## Commands

```sh
npm run test:unit -- --run
npm run validate
```

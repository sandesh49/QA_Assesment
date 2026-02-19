# pages

This folder holds Page Object Models (POMs) and UI helpers.

Guidelines:
- Each page object should map to a single page or component.
- Expose actions (methods) and assertions that tests call.

Example (pseudo-code):

```js
class LoginPage {
  async open() { /* navigate */ }
  async login(user, pass) { /* fill + submit */ }
}
```

Keep selectors and low-level interaction details inside page objects; tests should call high-level methods.

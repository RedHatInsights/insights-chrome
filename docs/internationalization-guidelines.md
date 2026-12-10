# Internationalization Guidelines

User-facing strings use FormatJS messages declared in `src/locales/Messages.ts`. English source messages and translated catalogs are consumed across the console, so keep each message clear and independently translatable.

## Keep prose together

Write each complete sentence or paragraph as one message descriptor. Do not split a sentence into multiple descriptors and concatenate the results in JSX or code. Avoid descriptors that contain only the beginning or ending of a sentence.

For example, keep the sentence and its insertion point together:

```tsx
description: 'Contact support through {supportLink} if you need help.',
```

Do not compose that sentence from separate translated strings for “Contact support through”, “the link”, and “if you need help”. Translators need the full sentence to choose natural word order and punctuation.

Standalone link labels and control labels are valid separate messages. Give each label a clear description of where it appears, and use an existing message only when its wording and context fit.

## Keep markup out of messages

Do not put HTML, JSX-like rich-text tags, or empty tags in `defaultMessage` or translation catalogs. This includes tags used to wrap links, emphasize text, insert icons, or create paragraph breaks. The translation pipeline blocklists tag elements.

Use named ICU placeholders for React content and pass the element in the `formatMessage` values:

```tsx
const supportLink = <a href="https://access.redhat.com/support">{intl.formatMessage(messages.supportLinkLabel)}</a>;

intl.formatMessage(messages.contactSupportDescription, { supportLink });
```

Keep the full surrounding sentence in `contactSupportDescription`. Put the clickable label in a separate, complete `supportLinkLabel` message. Never hardcode English link text in JSX as a substitute for a translated label.

Use the same placeholder approach for icons, responsive-only content, and paragraph breaks. The placeholder should indicate what is inserted, for example `{settingsIcon}` or `{paragraphBreak}`. If inserted content includes words, localize those words as a complete standalone label or instruction.

## Update and verify catalogs

After editing `Messages.ts`, regenerate the source template and English catalog:

```bash
npm run translations:extract
npm run translations:compile
```

Add or update tests when message placeholders change. Tests should cover translated messages that reorder placeholders, verify punctuation stays in the right place, and confirm link labels and destinations render correctly.

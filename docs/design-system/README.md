# Telo Run design system

The tokens and components of the [approved design](../designs.md), taken from [the mocks](../mocks/README.md). The design is
locked, so the system records what was approved and changes nothing that is seen.

| File | Contents |
| --- | --- |
| [tokens/tokens.css](tokens/tokens.css) | Every token, by day and at night. The only place for a value |
| [tokens/tokens.json](tokens/tokens.json) | The same tokens in the Design Tokens Community Group format |
| [tokens/contrast-pairs.json](tokens/contrast-pairs.json) | Colours that meet on a screen, with the contrast they need |
| [assets/components.css](assets/components.css) | Every component |
| [assets/fonts/](assets/fonts/) | Archivo, under the [SIL Open Font License 1.1](assets/fonts/OFL.txt) |

The mocks load these files and hold no values of their own.

## Update

After a change to `tokens.css`, run this from the repository root:

```sh
python3 .agents/skills/extracting-design-systems/scripts/tokens_to_json.py docs/design-system/tokens/tokens.css
python3 .agents/skills/extracting-design-systems/scripts/check_contrast.py docs/design-system/tokens/tokens.css
npm run test:design-system
```

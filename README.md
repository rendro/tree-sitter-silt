# tree-sitter-silt

Tree-sitter grammar for [Silt](https://github.com/rendro/silt).

## Install

```sh
npm install tree-sitter-silt
```

Or pin via `Cargo.toml` / editor extensions directly from this repo.

## Development

```sh
npm install
tree-sitter generate
tree-sitter test
tree-sitter parse examples/hello.silt
```

### Build WASM (for editors)

```sh
tree-sitter build --wasm
```

## Queries

Reusable across editors:

- `queries/highlights.scm` — syntax highlighting
- `queries/indents.scm` — indentation rules
- `queries/brackets.scm` — bracket matching
- `queries/locals.scm` — scope-aware variable resolution
- `queries/injections.scm` — string interpolation reparsed as silt

## Editor integration

- **Zed**: Silt extension consumes this grammar — see `silt/editors/zed/`
- **Neovim**: add grammar via `nvim-treesitter` custom parser config
- **Helix**: `languages.toml` entry referencing this repo

## License

MIT

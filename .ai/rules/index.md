# Project Rules Index

Read every rule file whose globs cover the path(s) you are changing. Run `grep -rin 'keyword' .ai/rules` for cross-cutting rules that a path match may miss.

| Glob | Rule file |
| --- | --- |
| `app/**/*.php` | `backend.md` |
| `app/Http/**/*.php`, `routes/**/*.php` | `http.md` |
| `app/Models/**/*.php`, `database/migrations/**/*.php` | `data.md` |
| `tests/**/*.php` | `testing.md` |
| `spa/src/**/*.ts`, `spa/src/**/*.tsx` | `frontend.md` |
| `app/Http/Controllers/Access/**/*.php`, `app/Services/Access/**/*.php`, `spa/src/features/access/**/*`, `routes/api.php` | `security.md` |

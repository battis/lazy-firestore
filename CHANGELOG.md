# Changelog

All notable changes to this project will be documented in this file. See [commit-and-tag-version](https://github.com/absolute-version/commit-and-tag-version) for commit guidelines.

## [1.6.1](https://github.com/battis/lazy-firestore/compare/v1.6.0...v1.6.1) (2026-12-24)

### Bug Fixes

* export options ([d068860](https://github.com/battis/lazy-firestore/commit/d06886040c8cc637d9e5cd1e3498c58e155b4aa0))
## [1.6.0](https://github.com/battis/lazy-firestore/compare/v1.5.0...v1.6.0) (2026-12-24)

### Features

* support passing FieldPath-style patches as `args` to update() [Gemini] ([16868d8](https://github.com/battis/lazy-firestore/commit/16868d83a7ef80cb8ce2edde79da5c8d180577d7))
## [1.5.0](https://github.com/battis/lazy-firestore/compare/v1.4.0...v1.5.0) (2026-12-20)

### Features

* fall back to `FIRESTORE_DATABASE_ID` environment variable before `(default)` ([8e94a2a](https://github.com/battis/lazy-firestore/commit/8e94a2a4c9e9850864d7782440b6341542e220e5))

### Bug Fixes

* improved error output/catching with LazyFirestoreError consistency ([b5f7e6d](https://github.com/battis/lazy-firestore/commit/b5f7e6def27ecadb77e63f31d3d14520968365fa))
## [1.4.0](https://github.com/battis/lazy-firestore/compare/v1.3.2...v1.4.0) (2026-12-13)

### Features

* serialize/deserialize update patches ([180a5b0](https://github.com/battis/lazy-firestore/commit/180a5b0ffb79d20b6a0bde706ce2d6f1b8971cd8))
## [1.3.2](https://github.com/battis/lazy-firestore/compare/v1.3.1...v1.3.2) (2026-12-07)

### Bug Fixes

* remove debugging output ([d74cb8d](https://github.com/battis/lazy-firestore/commit/d74cb8d239e01296b64c445c36e2449191736ae8))
## [1.3.1](https://github.com/battis/lazy-firestore/compare/v1.3.0...v1.3.1) (2026-12-03)

### Bug Fixes

* export predicates ([6c80369](https://github.com/battis/lazy-firestore/commit/6c80369491bcfbb5682c0d6c816df7c550edf420))
## [1.3.0](https://github.com/battis/lazy-firestore/compare/v1.2.4...v1.3.0) (2026-12-03)

### Features

* expose underlying FirSstore db and collection ref ([ad784db](https://github.com/battis/lazy-firestore/commit/ad784db927d0c637be4cb0d13647be4a6c0ec11b))
## [1.2.4](https://github.com/battis/lazy-firestore/compare/v1.2.3...v1.2.4) (2026-12-01)

### Bug Fixes

* undo inverted logic on converters ([9b07531](https://github.com/battis/lazy-firestore/commit/9b07531468cf0e81f6f72b7eee7b5bb002962320))
## [1.2.3](https://github.com/battis/lazy-firestore/compare/v1.2.2...v1.2.3) (2026-11-26)

### Bug Fixes

* internal converter typing ([3ea4652](https://github.com/battis/lazy-firestore/commit/3ea4652644082b0c0b37d75d36af6dbda8dba5a0))
## [1.2.2](https://github.com/battis/lazy-firestore/compare/v1.2.1...v1.2.2) (2026-11-26)

### Bug Fixes

* simplify internal conversion process ([e87d6a8](https://github.com/battis/lazy-firestore/commit/e87d6a82949e7dfe100b4ea13bc5c13064a21e37))
## [1.2.1](https://github.com/battis/lazy-firestore/compare/v1.2.0...v1.2.1) (2026-11-26)

### Bug Fixes

* make optional parameters optional ([7fd28df](https://github.com/battis/lazy-firestore/commit/7fd28df206bf139e8c0b10f67ab6666631754c02))
## [1.2.0](https://github.com/battis/lazy-firestore/compare/v1.1.1...v1.2.0) (2026-11-26)

### Features

* add EncryptedString converter ([c227dd2](https://github.com/battis/lazy-firestore/commit/c227dd26b0c73548d7711df4b40365914d4e4ae0))
## [1.1.1](https://github.com/battis/lazy-firestore/compare/v1.1.0...v1.1.1) (2026-11-23)

### Bug Fixes

* add more extensive type-checking to converters ([8c4c05c](https://github.com/battis/lazy-firestore/commit/8c4c05c27dc0729153804e9233ca6bde05c3dd3b))
* rename URLConverter as intended ([05aae09](https://github.com/battis/lazy-firestore/commit/05aae0970947cc19c9fc328b75ef36e71e8b426a))
## [1.1.0](https://github.com/battis/lazy-firestore/compare/v1.0.0...v1.1.0) (2026-11-15)

### Features

* add Nullify or DeleteundefinedProperties directives to clean data ([6475a96](https://github.com/battis/lazy-firestore/commit/6475a965e86de9a159b370427d5a365c372d7558))
## 1.0.0 (2026-11-12)

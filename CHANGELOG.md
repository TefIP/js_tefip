# Changelog

## 1.0.1

### Changed
- README reorganized, with badges, table of contents and feature list
- Examples use `127.0.0.1` as the terminal address

## 1.0.0

First release.

### Added
- `transaction` (charge, query, history) and `reversal`, with `callerName`
- `card` order queue and `CardRequest` factories
- `sale`, `saleItem`, `salePayment`, `saleDiscount`, `saleAddition`, `saleFinalize`, `saleCancel`
- `ask`, `askForm`, `askCancel`, `display*`, `print*`, `notification`
- `status`, `info`, `restart`, `log` (list, ZIP download, live stream)
- Errors `TefIPValidationError`, `TefIPRequestError` and `TefIPUnexpectedError`, with `outcomeUnknown`
- `roundAbnt` and `toChargeAmount`
- Node.js (`node:http`) and browser (`fetch`) transports, ESM and CommonJS builds

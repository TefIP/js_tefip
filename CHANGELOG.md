# Changelog

## 1.0.3

### Removed
- `roundAbnt`. Rounding belongs to the POS; the SDK only refuses amounts the terminal cannot charge

## 1.0.2

### Fixed
- A charge or reversal answered with success but without a transaction (such as `null` or `{"message":"..."}`)
  was reported as approved; it now throws `TefIPUnexpectedError` with `outcomeUnknown`
- `installments` below 1 or not whole is refused before sending
- A `timeoutMs` outside 1 to 2147483647 made the request be abandoned at once; it is refused before sending
- The quick start and the example missed the unknown outcome of an unreadable response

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

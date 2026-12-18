# Release Notes for Structure Fold

## 2.0.0-beta.1 - 2026-12-18

- Native Craft CMS 6 support (extends `CraftCms\Cms\Plugin\Plugin`, requires PHP 8.5+)
- Dropped `craftcms/yii2-adapter` and jQuery dependencies
- Uses Craft 6’s native CP asset publishing (`$styles` / `$scripts`) with vanilla JS

## 1.0.0 - 2026-12-15

- First stable release for Craft CMS 4 and 5
- Adopted the Craft commercial license
- Added Plugin Store `changelogUrl`
- Plugin Store listing copy, icon, and demo video
- Narrowed the published Composer constraint to Craft CMS 4 and 5 (Craft 6 remains beta / not sold yet)

## 0.9.0 - 2026-12-15

- Added Craft CMS 6 beta compatibility (requires `craftcms/yii2-adapter`)
- Craft 6 Vue structure table: fold control in the expand/collapse column

## 0.1.1 - 2026-12-15

- Added Craft CMS 4 compatibility (`^4.0.0|^5.0.0`)
- Fold/unfold now uses Craft’s native structure collapse helpers (no full index reload)
- Craft 4 header chevron alignment and Entry label spacing

## 0.1.0 - 2026-12-15

- Initial release with Craft CMS 5 compatibility
- Adds a collapse/expand-all control on Structure section entry indexes in the Craft CP

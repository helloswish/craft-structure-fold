# Structure Fold

Collapse or expand all nested entries on Structure section indexes in the Craft control panel—with one click.

Working in a deep Structure section means a lot of clicking. Structure Fold adds a single collapse/expand control to Craft’s Structure entry indexes so you can fold the whole tree closed—or open it back up—without hunting through individual chevrons.

It’s built for everyday editorial work: no settings to configure, no new CP section, and no change to how Craft stores your structure. Install it, open a Structure section, and the fold control appears beside the entry column header.

Compatible with Craft CMS 4, 5, and 6.

<video src="docs/demo.mp4" controls width="720"></video>

## Requirements

- **Craft CMS 4.0+ or 5.0+** (`1.x`): PHP 8.0.2 or later
- **Craft CMS 6.0+** (`2.x`, native — no `craftcms/yii2-adapter` required): PHP 8.5 or later

## Installation

You can install Structure Fold from the Craft Plugin Store or with Composer. Composer automatically resolves `1.x` on Craft 4/5 and `2.x` on Craft 6.

### Craft Plugin Store

1. In the control panel, go to **Plugin Store**
2. Search for **Structure Fold**
3. Click **Install** (or **Try** / **Buy**, depending on the listing)
4. Craft will install and enable the plugin for you

### Composer

```bash
composer require helloswish/craft-structure-fold

# Craft 4 / 5
php craft plugin/install structure-fold

# Craft 6
php artisan craft:plugin:install structure-fold
```

## Usage

Open **Entries** and select a Structure section. A fold control appears beside the first table header (typically “Entry”, or in the structure column header on Craft 6). Click to collapse all open branches; click again to expand them all.

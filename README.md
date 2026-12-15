# Structure Fold

Collapse or expand all nested entries on Structure section indexes in the Craft control panel—with one click.

Working in a deep Structure section means a lot of clicking. Structure Fold adds a single collapse/expand control to Craft’s Structure entry indexes so you can fold the whole tree closed—or open it back up—without hunting through individual chevrons.

It’s built for everyday editorial work: no settings to configure, no new CP section, and no change to how Craft stores your structure. Install it, open a Structure section, and the fold control appears beside the entry column header.

Compatible with Craft CMS 4 and 5.

<video src="docs/demo.mp4" controls width="720"></video>

## Requirements

- Craft CMS 4.0.0 or 5.0.0 or later
- PHP 8.0.2 or later

Craft 6 support is in beta (not yet sold on the Plugin Store). See [Craft 6 (beta)](#craft-6-beta) below.

## Installation

You can install Structure Fold from the Craft Plugin Store or with Composer.

### Craft Plugin Store

1. In the control panel, go to **Plugin Store**
2. Search for **Structure Fold**
3. Click **Install** (or **Try** / **Buy**, depending on the listing)
4. Craft will install and enable the plugin for you

### Composer

```bash
composer require helloswish/craft-structure-fold
php craft plugin/install structure-fold
```

## Usage

Open **Entries** and select a Structure section. A fold control appears beside the first table header (typically “Entry”). Click to collapse all open branches; click again to expand them all.

## Craft 6 (beta)

Craft 6 compatibility is implemented and tested locally, but the published package constraint is Craft 4 / 5 only until Craft 6 is stable and we cut a beta (or stable) release for it.

Local Craft 6 installs need [`craftcms/yii2-adapter`](https://craftcms.com/docs/6.x/extend/adapter.html) and a development checkout of this plugin (path / VCS require), because Composer will not satisfy Craft 6 against the store constraint.

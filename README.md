# Structure Fold

Collapse or expand all nested entries on Craft CMS Structure section indexes in the control panel.

## Requirements

- Craft CMS 4.0.0, 5.0.0, or 6.0.0-beta.1 or later
- PHP 8.0.2 or later (PHP 8.5+ on Craft 6)
- Craft 6 also needs [`craftcms/yii2-adapter`](https://craftcms.com/docs/6.x/extend/adapter.html) (install it before or with this plugin)

## Installation

```bash
# Craft 4 / 5
composer require helloswish/craft-structure-fold

# Craft 6 (adapter provides the Yii compatibility layer)
composer require craftcms/yii2-adapter helloswish/craft-structure-fold

# Then install the plugin
php craft plugin/install structure-fold
# Craft 6: php artisan craft:plugin:install structure-fold
```

## Usage

Open **Entries** and select a Structure section. A fold control appears beside the first table header (typically “Entry”). Click to collapse all open branches; click again to expand them all.

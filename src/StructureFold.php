<?php

namespace helloswish\structurefold;

use Craft;
use craft\base\Plugin;
use helloswish\structurefold\web\assets\structurefold\StructureFoldAsset;

/**
 * Structure Fold plugin
 *
 * Adds a collapse/expand-all control to Structure section entry indexes in the CP.
 *
 * @author Hello Swish
 * @since 1.0.0
 */
class StructureFold extends Plugin
{
    // Public Properties
    // =========================================================================

    /**
     * @inheritdoc
     */
    public string $schemaVersion = '1.0.0';

    /**
     * @inheritdoc
     */
    public bool $hasCpSettings = false;

    // Public Methods
    // =========================================================================

    /**
     * @inheritdoc
     */
    public function init(): void
    {
        parent::init();

        Craft::$app->onInit(function() {
            $this->_registerCpAssets();
        });
    }

    // Private Methods
    // =========================================================================

    /**
     * Registers CP assets and JS translations on Control Panel requests.
     */
    private function _registerCpAssets(): void
    {
        $request = Craft::$app->getRequest();

        if (!$request->getIsCpRequest() || $request->getIsConsoleRequest()) {
            return;
        }

        $view = Craft::$app->getView();
        $view->registerAssetBundle(StructureFoldAsset::class);
        $view->registerTranslations('structure-fold', [
            'Fold All Entries',
            'Unfold All Entries',
        ]);
    }
}

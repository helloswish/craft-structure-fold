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
 * @author Swish Digital
 * @since 0.1.0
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

        // Craft 4 level-1 toggles sit flush to the column edge; Craft 5 centers
        // them on that edge. Keep the shared CSS for Craft 5 and nudge Craft 4.
        // Pad only the sort button (not the th) so “Entry” clears the control
        // without shifting the absolutely positioned chevron.
        if (version_compare(Craft::$app->getVersion(), '5.0.0-alpha', '<')) {
            $view->registerCss(
                '.tableview thead th .structure-fold-btn,' .
                '.structure-fold-btn{' .
                'inset-inline-start:0!important;' .
                'left:0!important;' .
                '}' .
                '.tableview thead th:has(.structure-fold-btn)>button{' .
                'padding-inline-start:calc(var(--touch-target-size,24px) + 4px)!important;' .
                '}'
            );
        }
    }
}

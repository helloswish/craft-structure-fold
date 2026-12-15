<?php

namespace helloswish\structurefold\web\assets\structurefold;

use craft\web\AssetBundle;
use craft\web\assets\cp\CpAsset;

/**
 * Structure Fold CP asset bundle
 *
 * @author Swish Digital
 * @since 1.0.0
 */
class StructureFoldAsset extends AssetBundle
{
    // Public Methods
    // =========================================================================

    /**
     * @inheritdoc
     */
    public function init(): void
    {
        $this->sourcePath = __DIR__ . '/dist';

        $this->depends = [
            CpAsset::class,
        ];

        $this->js = [
            'structure-fold.js',
        ];

        $this->css = [
            'structure-fold.css',
        ];

        parent::init();
    }
}

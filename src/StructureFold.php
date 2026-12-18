<?php

declare(strict_types=1);

namespace helloswish\structurefold;

use CraftCms\Cms\Plugin\Plugin;

/**
 * Structure Fold plugin
 *
 * Adds a collapse/expand-all control to Structure section entry indexes in the CP.
 *
 * @author Swish Digital
 * @since 2.0.0
 */
class StructureFold extends Plugin
{
    public string $schemaVersion = '1.0.0';

    public bool $hasCpSettings = false;

    /** @var array<string, string> */
    protected array $styles = [
        __DIR__ . '/../resources/dist/structure-fold.css' => 'css/structure-fold.css',
    ];

    /** @var array<string, string> */
    protected array $scripts = [
        __DIR__ . '/../resources/dist/structure-fold.js' => 'js/structure-fold.js',
    ];
}

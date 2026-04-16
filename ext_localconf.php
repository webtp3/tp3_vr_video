<?php
defined('TYPO3') or die();

(static function (): void {
    \TYPO3\CMS\Core\Utility\ExtensionManagementUtility::addTypoScriptSetup(
        "@import 'EXT:tp3_vr_video/Configuration/TypoScript/setup.typoscript'"
    );
})();

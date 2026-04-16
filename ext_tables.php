<?php
defined('TYPO3') or die();
use TYPO3\CMS\Core\Utility\ExtensionManagementUtility;

(static function (): void {
    \TYPO3\CMS\Core\Utility\ExtensionManagementUtility::addPlugin(
        [
            'VR Video',
            'tp3vrvideo',
            'mimetypes-media-video',
        ],
        'CType',
        'tp3_vr_video'
    );

    $GLOBALS['TCA']['tt_content']['ctrl']['typeicon_classes']['tp3vrvideo'] = 'mimetypes-media-video';


})();

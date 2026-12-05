<?php

/*
 * This file is part of the package web-tp3/tp3_vr_video.
 *
 * For the full copyright and license information, please read the
 * LICENSE file that was distributed with this source code.
 */

defined('TYPO3') or die();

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

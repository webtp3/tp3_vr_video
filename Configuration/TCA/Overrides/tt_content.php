<?php

/*
 * This file is part of the package web-tp3/tp3_vr_video.
 *
 * For the full copyright and license information, please read the
 * LICENSE file that was distributed with this source code.
 */

defined('TYPO3') or die();

use TYPO3\CMS\Core\Utility\ExtensionManagementUtility;

(static function (): void {
    ExtensionManagementUtility::addTCAcolumns('tt_content', [
        'tx_tp3vrvideo_video' => [
            'exclude' => true,
            'label' => 'VR video',
            'config' => [
                'type' => 'file',
                'allowed' => ['mp4', 'm4v', 'webm', 'ogg'],
                'minitems' => 1,
                'maxitems' => 1,
                    'appearance' => [
                        'createNewRelationLinkTitle' => 'Add video file',
                    ],
                'overrideChildTca' => [
                    'types' => [
                        '0' => [
                            'showitem' => '--palette--;;filePalette',
                        ],
                    ],
                ],
            ],
        ],
        'tx_tp3vrvideo_poster' => [
            'exclude' => true,
            'label' => 'Poster image',
            'config' => [
                'type' => 'file',
                'allowed' => ['jpg', 'jpeg', 'png', 'webp', 'avif'],
                'maxitems' => 1,
                    'appearance' => [
                        'createNewRelationLinkTitle' => 'Add poster image',
                    ],
                ],
        ],
        'tx_tp3vrvideo_projection' => [
            'exclude' => true,
            'label' => 'Projection',
            'config' => [
                'type' => 'select',
                'renderType' => 'selectSingle',
                'default' => '360',
                'items' => [
                    ['360° equirectangular', '360'],
                    ['180° frontal', '180'],
                    ['Flat video', 'flat'],
                ],
            ],
        ],
        'tx_tp3vrvideo_autoplay' => [
            'exclude' => true,
            'label' => 'Autoplay (wenn möglich, sonst Startbutton)',
            'config' => [
                'type' => 'check',
                'default' => 1,
            ],
        ],
        'tx_tp3vrvideo_muted' => [
            'exclude' => true,
            'label' => 'Muted',
            'config' => [
                'type' => 'check',
                'default' => 1,
            ],
        ],
        'tx_tp3vrvideo_loop' => [
            'exclude' => true,
            'label' => 'Loop',
            'config' => [
                'type' => 'check',
                'default' => 0,
            ],
        ],
        'tx_tp3vrvideo_controls' => [
            'exclude' => true,
            'label' => 'Show controls overlay',
            'config' => [
                'type' => 'check',
                'default' => 1,
            ],
        ],
        'tx_tp3vrvideo_start_button_label' => [
            'exclude' => true,
            'label' => 'Start button label',
            'config' => [
                'type' => 'input',
                'size' => 30,
                'default' => 'VR starten',
                'eval' => 'trim',
            ],
        ],
        'tx_tp3vrvideo_hotspots' => [
            'exclude' => true,
            'label' => 'Hotspots',
            'config' => [
                'type' => 'inline',
                'foreign_table' => 'tx_tp3vrvideo_domain_model_hotspot',
                'foreign_field' => 'tt_content',
                'foreign_sortby' => 'sorting',
                'appearance' => [
                    'collapseAll' => false,
                    'newRecordLinkPosition' => 'bottom',
                    'useSortable' => true,
                    'showSynchronizationLink' => true,
                    'showPossibleLocalizationRecords' => true,
                    'showAllLocalizationLink' => true,
                ],
                'minitems' => 0,
                'maxitems' => 999,
            ],
        ],
    ]);

    $GLOBALS['TCA']['tt_content']['types']['tp3vrvideo'] = [
        'showitem' => '
            --palette--;General;general,
            header,
            --div--;VR Video,
                tx_tp3vrvideo_video,
                tx_tp3vrvideo_poster,
                tx_tp3vrvideo_projection,
                --palette--;Playback;tp3vrvideoPlayback,
                tx_tp3vrvideo_start_button_label,
                tx_tp3vrvideo_hotspots,
            --div--;Access,
                --palette--;;hidden,
                --palette--;;access
        ',
    ];

    $GLOBALS['TCA']['tt_content']['palettes']['tp3vrvideoPlayback'] = [
        'showitem' => 'tx_tp3vrvideo_autoplay, tx_tp3vrvideo_muted, tx_tp3vrvideo_loop, tx_tp3vrvideo_controls',
    ];
})();

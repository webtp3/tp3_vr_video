<?php

/*
 * This file is part of the package web-tp3/tp3_vr_video.
 *
 * For the full copyright and license information, please read the
 * LICENSE file that was distributed with this source code.
 */

defined('TYPO3') or die();

return [
    'ctrl' => [
        'title' => 'VR hotspot',
        'label' => 'title',
        'tstamp' => 'tstamp',
        'crdate' => 'crdate',
        'sortby' => 'sorting',
        'delete' => 'deleted',
        'security' => [
            'ignorePageTypeRestriction' => true,
        ],
        'enablecolumns' => [
            'disabled' => 'hidden',
        ],
        'searchFields' => 'title,bodytext,link',
        'iconfile' => 'EXT:core/Resources/Public/Icons/T3Icons/mimetypes/mimetypes-x-content-text.svg',
    ],
    'types' => [
        '1' => [
            'showitem' => '
                hidden,
                title, bodytext, link,
                --div--;Position,
                yaw, pitch, distance,
                --div--;Style,
                marker_image, marker_width, color, icon_class'
        ],
    ],
    'columns' => [
        'hidden' => [
            'config' => [
                'type' => 'check',
                'default' => 0,
            ],
        ],
        'tt_content' => [
            'config' => [
                'type' => 'passthrough',
            ],
        ],
        'title' => [
            'label' => 'Title',
            'config' => [
                'type' => 'input',
                'size' => 30,
                'eval' => 'trim,required',
            ],
        ],
        'bodytext' => [
            'label' => 'Text',
            'config' => [
                'type' => 'text',
                'rows' => 4,
                'eval' => 'trim',
            ],
        ],
        'link' => [
            'label' => 'Link',
            'config' => [
                'type' => 'link',
                'allowedTypes' => ['page', 'url', 'file', 'record'],
            ],
        ],
        'yaw' => [
            'label' => 'Yaw (left/right)',
            'config' => [
                'type' => 'number',
                'format' => 'decimal',
                'range' => ['lower' => -180, 'upper' => 180],
                'default' => 0,
            ],
        ],
        'pitch' => [
            'label' => 'Pitch (up/down)',
            'config' => [
                'type' => 'number',
                'format' => 'decimal',
                'range' => ['lower' => -90, 'upper' => 90],
                'default' => 0,
            ],
        ],
        'distance' => [
            'label' => 'Distance',
            'config' => [
                'type' => 'number',
                'format' => 'decimal',
                'default' => 4,
                'range' => ['lower' => 1, 'upper' => 50],
            ],
        ],
        'marker_image' => [
            'exclude' => true,
            'label' => 'Marker-Bild / Produktbild (optional)',
            'description' => 'PNG mit Transparenz, WebP oder JPEG. Ohne Bild wird die farbige Kugel angezeigt.',
            'config' => [
                'type' => 'file',
                'allowed' => 'png,jpg,jpeg,webp',
                'maxitems' => 1,
                'appearance' => [
                    'createNewRelationLinkTitle' => 'Marker- oder Produktbild auswählen',
                ],
                'overrideChildTca' => [
                    'columns' => [
                        'crop' => ['config' => ['type' => 'passthrough']],
                    ],
                ],
            ],
        ],
        'marker_width' => [
            'exclude' => true,
            'label' => 'Marker-Breite (Szeneneinheiten)',
            'description' => 'Standard 0,40. Die Bildhöhe wird proportional berechnet.',
            'config' => [
                'type' => 'number',
                'format' => 'decimal',
                'range' => ['lower' => 0.1, 'upper' => 2],
                'default' => 0.4,
            ],
        ],
        'color' => [
            'label' => 'Color',
            'config' => [
                'type' => 'color',
                'valuePicker' => [
                    'items' => [
                        ['Red', '#ff3b30'],
                        ['Blue', '#0a84ff'],
                        ['Green', '#34c759'],
                        ['Yellow', '#ffd60a'],
                    ],
                ],
                'default' => '#ff3b30',
            ],
        ],
        'icon_class' => [
            'label' => 'Icon CSS class',
            'config' => [
                'type' => 'input',
                'size' => 30,
                'eval' => 'trim',
                'default' => 'tp3-vr-hotspot__icon',
            ],
        ],
    ],
];

<?php
$EM_CONF[$_EXTKEY] = [
    'title' => 'TP3 VR Video',
    'description' => 'TYPO3 custom content element for VR / 360 video with hotspots and local A-Frame',
    'category' => 'fe',
    'author' => 'OpenAI for tudy',
    'state' => 'beta',
    'version' => '2.2.0',
    'clearCacheOnLoad' => 1,
    'constraints' => [
        'depends' => [
            'typo3' => '12.4.0-13.99.99',
            'fluid_styled_content' => '12.4.0-13.99.99',
        ],
    ],
];

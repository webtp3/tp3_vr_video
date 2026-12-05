<?php

/*
 * This file is part of the package web-tp3/tp3_vr_video.
 *
 * For the full copyright and license information, please read the
 * LICENSE file that was distributed with this source code.
 */

namespace Tp3\Tp3VrVideo\Domain\Model;

use TYPO3\CMS\Extbase\DomainObject\AbstractEntity;

class Hotspot extends AbstractEntity
{
    protected string $title = '';
    protected string $bodytext = '';
    protected string $link = '';
    protected float $yaw = 0.0;
    protected float $pitch = 0.0;
    protected float $distance = 4.0;
    protected string $color = '#ff3b30';
    protected string $iconClass = 'tp3-vr-hotspot__icon';
}

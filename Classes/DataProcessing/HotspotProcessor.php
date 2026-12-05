<?php
declare(strict_types=1);

/*
 * This file is part of the package web-tp3/tp3_vr_video.
 *
 * For the full copyright and license information, please read the
 * LICENSE file that was distributed with this source code.
 */

namespace Tp3\Tp3VrVideo\DataProcessing;

use TYPO3\CMS\Core\Database\Connection;
use TYPO3\CMS\Core\Database\ConnectionPool;
use TYPO3\CMS\Core\Resource\FileRepository;
use TYPO3\CMS\Core\Utility\GeneralUtility;
use TYPO3\CMS\Frontend\ContentObject\ContentObjectRenderer;
use TYPO3\CMS\Frontend\ContentObject\DataProcessorInterface;

final class HotspotProcessor implements DataProcessorInterface
{
    public function process(
        ContentObjectRenderer $cObj,
        array $contentObjectConfiguration,
        array $processorConfiguration,
        array $processedData
    ): array {
        $targetVariableName = $processorConfiguration['as'] ?? 'hotspots';
        $contentUid = (int)($processedData['data']['uid'] ?? 0);

        if ($contentUid <= 0) {
            $processedData[$targetVariableName] = [];
            return $processedData;
        }

        $queryBuilder = GeneralUtility::makeInstance(ConnectionPool::class)
            ->getQueryBuilderForTable('tx_tp3vrvideo_domain_model_hotspot');

        $rows = $queryBuilder
            ->select('*')
            ->from('tx_tp3vrvideo_domain_model_hotspot')
            ->where(
                $queryBuilder->expr()->eq('tt_content', $queryBuilder->createNamedParameter($contentUid, Connection::PARAM_INT)),
                $queryBuilder->expr()->eq('deleted', 0),
                $queryBuilder->expr()->eq('hidden', 0)
            )
            ->orderBy('sorting')
            ->executeQuery()
            ->fetchAllAssociative();

        $fileRepository = GeneralUtility::makeInstance(FileRepository::class);
        foreach ($rows as &$row) {
            $row['position'] = $this->calculatePosition(
                (float)($row['yaw'] ?? 0),
                (float)($row['pitch'] ?? 0),
                (float)($row['distance'] ?? 4)
            );
            $row['url'] = $this->resolveLink($cObj, (string)($row['link'] ?? ''));
            $row['markerImage'] = null;
            $row['markerWidth'] = max(0.1, min(2.0, (float)($row['marker_width'] ?? 0.4)));
            $row['markerHeight'] = $row['markerWidth'];
            if ((int)($row['marker_image'] ?? 0) > 0) {
                $files = $fileRepository->findByRelation(
                    'tx_tp3vrvideo_domain_model_hotspot',
                    'marker_image',
                    (int)$row['uid']
                );
                $row['markerImage'] = $files[0] ?? null;
                if ($row['markerImage'] !== null) {
                    $imageWidth = (int)$row['markerImage']->getProperty('width');
                    $imageHeight = (int)$row['markerImage']->getProperty('height');
                    if ($imageWidth > 0 && $imageHeight > 0) {
                        $row['markerHeight'] = $row['markerWidth'] * $imageHeight / $imageWidth;
                    }
                }
            }
        }

        unset($row);
        $processedData[$targetVariableName] = $rows;
        return $processedData;
    }

    private function calculatePosition(float $yaw, float $pitch, float $distance): string
    {
        $yawRad = deg2rad($yaw);
        $pitchRad = deg2rad($pitch);

        $x = -$distance * sin($yawRad) * cos($pitchRad);
        $y = $distance * sin($pitchRad);
        $z = -$distance * cos($yawRad) * cos($pitchRad);

        return sprintf('%.3f %.3f %.3f', $x, $y, $z);
    }

    private function resolveLink(ContentObjectRenderer $cObj, string $link): string
    {
        if ($link === '') {
            return '';
        }

        try {
            return $cObj->typoLink_URL(['parameter' => $link]);
        } catch (\Throwable $e) {
            return '';
        }
    }
}

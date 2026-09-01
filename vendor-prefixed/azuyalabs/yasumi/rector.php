<?php

declare (strict_types=1);
namespace CouponsPlusDependencies;

use CouponsPlusDependencies\Rector\CodeQuality\Rector\Class_\InlineConstructorDefaultToPropertyRector;
use CouponsPlusDependencies\Rector\Config\RectorConfig;
use CouponsPlusDependencies\Rector\Set\ValueObject\SetList;
return static function (RectorConfig $rectorConfig): void {
    $rectorConfig->paths([__DIR__ . '/src', __DIR__ . '/tests']);
    // single rules
    $rectorConfig->rule(InlineConstructorDefaultToPropertyRector::class);
    // sets of rules
    $rectorConfig->sets([SetList::CODE_QUALITY, SetList::DEAD_CODE, SetList::EARLY_RETURN, SetList::PHP_74, SetList::TYPE_DECLARATION]);
};

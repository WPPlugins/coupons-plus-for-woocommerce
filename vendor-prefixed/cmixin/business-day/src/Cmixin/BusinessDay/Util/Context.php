<?php

namespace CouponsPlusDependencies\Cmixin\BusinessDay\Util;

use CouponsPlusDependencies\Cmixin\BusinessDay\MixinBase;
final class Context
{
    public static function isNotMixin($context, $mixin): bool
    {
        return $context !== $mixin && !$context instanceof MixinBase;
    }
}

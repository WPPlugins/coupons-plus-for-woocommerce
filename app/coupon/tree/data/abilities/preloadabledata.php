<?php

namespace CouponsPlus\App\Coupon\Tree\Data\Abilities;

use CouponsPlus\Original\Collections\Collection;

interface PreloadableData
{
    public static function preloadedData(): Collection  ;
}
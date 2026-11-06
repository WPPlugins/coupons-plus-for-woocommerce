<?php

namespace CouponsPlus\App\Coupon\Tree\Sets\Abilities;

use CouponsPlus\Original\Collections\Collection;

interface CanIgnoreFilterTypes
{
    public function getFilterTypesToIgnore(): Collection;
}
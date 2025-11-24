<?php

namespace CouponsPlus\App\Coupon\Tree\Abilities;

use CouponsPlus\App\Conditions\ItemsSet;
use CouponsPlus\Original\Collections\Collection;

interface FilterableGroup
{
    public function filter(Collection $testables, ItemsSet $passsedItems): ItemsSet;
}
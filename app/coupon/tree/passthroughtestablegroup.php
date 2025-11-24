<?php

namespace CouponsPlus\App\Coupon\Tree;

use CouponsPlus\App\Conditions\ItemsSet;
use CouponsPlus\Original\Collections\Collection;
use CouponsPlus\App\Coupon\Tree\Abilities\FilterableGroup;

class PassThroughTestableGroup implements FilterableGroup
{
    public function filter(Collection $testables, ItemsSet $passsedItems): ItemsSet
    {
        return $passsedItems;
    }
}
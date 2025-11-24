<?php

namespace CouponsPlus\App\Coupon\Tree\Sets\Abilities;

use CouponsPlus\App\Conditions\ItemsSet;

interface ItemsSetSorterInterface
{
    public function sort(ItemsSet $itemsSet) : array;
}
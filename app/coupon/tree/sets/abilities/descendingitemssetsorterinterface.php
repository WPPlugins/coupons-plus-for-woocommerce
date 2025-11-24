<?php

namespace CouponsPlus\App\Coupon\Tree\Sets\Abilities;

use CouponsPlus\App\Conditions\ItemsSet;

interface DescendingItemsSetSorterInterface
{
    public function sortDescending(ItemsSet $itemsSet) : array;
}
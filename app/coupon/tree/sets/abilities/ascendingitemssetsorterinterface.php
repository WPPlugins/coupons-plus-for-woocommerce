<?php

namespace CouponsPlus\App\Coupon\Tree\Sets\Abilities;

use CouponsPlus\App\Conditions\ItemsSet;

interface AscendingItemsSetSorterInterface
{
    public function sortAscending(ItemsSet $itemsSet) : array;
}
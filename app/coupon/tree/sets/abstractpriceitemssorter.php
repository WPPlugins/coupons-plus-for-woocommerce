<?php

namespace CouponsPlus\App\Coupon\Tree\Sets;

use CouponsPlus\App\Conditions\ItemsSet;
use CouponsPlus\App\Coupon\Tree\Sets\Abilities\ItemsSetSorterInterface;

abstract class AbstractPriceItemsSorter implements ItemsSetSorterInterface
{
    protected ItemsSetSorterInterface $activePriceItemsSetSorter;

    public function __construct(ItemsSetSorterInterface $activePriceItemsSetSorter)
    {
        $this->activePriceItemsSetSorter = $activePriceItemsSetSorter;
    }
}

<?php

namespace CouponsPlus\App\Coupon\Tree\Sets\Abilities;

interface HasItemsSetSorter
{
    public function getItemsSorter(): ItemsSetSorterInterface;
}
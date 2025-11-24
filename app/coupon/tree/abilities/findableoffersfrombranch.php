<?php

namespace CouponsPlus\App\Coupon\Tree\Abilities;

use CouponsPlus\App\Conditions\ItemsSet;
use CouponsPlus\App\Coupon\CartComponentsSet;

interface FindableOffersFromBranch
{
    public function findOffers(ItemsSet $itemsSet, Branch $branch): CartComponentsSet;
}
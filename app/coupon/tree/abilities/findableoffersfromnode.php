<?php

namespace CouponsPlus\App\Coupon\Tree\Abilities;

use CouponsPlus\App\Conditions\ItemsSet;
use CouponsPlus\App\Coupon\CartComponentsSet;

interface FindableOffersFromNode
{
    public function findOffers(ItemsSet $itemsSet, NodeData $node): CartComponentsSet;
}
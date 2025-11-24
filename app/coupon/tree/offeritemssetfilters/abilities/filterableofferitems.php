<?php

namespace CouponsPlus\App\Coupon\Tree\Offeritemssetfilters\Abilities;

use CouponsPlus\App\Conditions\ItemsSet;
use CouponsPlus\Original\Collections\MappedObject;

interface FilterableOfferItems
{
    public function filterSet(MappedObject $options, ItemsSet $itemsSet) : ItemsSet;
}
<?php

namespace CouponsPlus\App\Coupon\Tree\Finders\Sets;

use CouponsPlus\App\Conditions\ItemsSet;
use CouponsPlus\App\Coupon\CartComponentsSet;
use CouponsPlus\App\Coupon\Tree\Abilities\CardData;
use CouponsPlus\App\Coupon\Tree\Abilities\TestableData;
use CouponsPlus\Original\Collections\Collection;

class OffersDataSet extends CartComponentsSet
{
    protected $itemsSet;
    /**
     * This class has some duplication wit OffersSet. It was not that well thought out but it'll have to do for now...
     */
    public function __construct(...$parameters)
    {
        $this->itemsSet = new ItemsSet([]);

        parent::__construct(...$parameters);
    }

    public function setItemsSet(ItemsSet $itemsSet)
    {
        $this->itemsSet = $itemsSet;
    }

    public function getItemsSet() : ItemsSet
    {
        return $this->itemsSet;
    }

    protected function getInitialItemsCollection(array $items) : Collection
    {
        return (new Collection($items))->filter(function($offerData) {
            return $offerData instanceof CardData;
        });
    }
}
<?php

namespace CouponsPlus\App\Offers;

use CouponsPlus\App\Conditions\ItemsSet;
use CouponsPlus\App\Coupon\CartComponentsSet;
use CouponsPlus\App\Coupon\Tree\Finders\Sets\OffersDataSet;
use CouponsPlus\App\Offers\Abilities\Offers;
use CouponsPlus\App\Offers\OffersScheduler;
use CouponsPlus\App\Offers\OffersSet;
use CouponsPlus\Original\Collections\Collection;

#[\AllowDynamicProperties]
Class OffersSetCollection extends CartComponentsSet implements Offers
{
    public function apply(OffersScheduler $offersScheduler)
    {
        foreach ($this->getOffersSets()->asArray() as $offersSet) {
            $offersSet->apply($offersScheduler);
        }
    }

    public function canBeApplied() : bool
    {
        foreach ($this->getOffersSets()->asArray() as $offersSet) {
            if ($offersSet->canBeApplied()) {
                return true;
            }
        }

        return false;
    }

    public function getItemSets() : Collection
    {
        return $this->getItems()->map(function(/*OffersSet | OffersDataSet*/ $offersSet) : ItemsSet {
            return $offersSet->getItemsSet();
        });
    }

    public function isValid(): bool
    {
        foreach ($this->getItems()->asArray() as $offersSet) {
            if ($offersSet->isValid()) {
                return true;
            }
        }

        return false;
    }     
    /**
     * A collection of OffersSet objects
     */
    public function addOffersSet(OffersSet $offersSet)
    {
        $this->items->push($offersSet);
    }
 
    protected function getInitialItemsCollection(array $items) : Collection
    {
        return (new Collection($items))->filter(function($item) : bool {
            // not ideal at all, but this will have to do for now...
            return $item instanceof OffersSet || $item instanceof OffersDataSet;
        });
    }
     
    public function getOffersSets() : Collection
    {
        return $this->items;
    }

    public function getIds(): Collection
    {
        $ids = new Collection([]);

        /** @var OffersSet $offersSet */
        foreach ($this->getOffersSets()->asArray() as $offersSet) {
            $ids = $ids->concat($offersSet->getIds());
        }

        return $ids;
    }
}
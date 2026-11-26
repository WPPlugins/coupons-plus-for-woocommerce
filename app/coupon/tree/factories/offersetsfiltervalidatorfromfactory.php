<?php

namespace CouponsPlus\App\Coupon\Tree\Factories;

use CouponsPlus\App\Offers\OffersSetCollection;
use CouponsPlus\Original\Collections\Collection;

class OfferSetsFilterValidatorFromFactory extends OfferSetsFromCollectionFactoryComposite
{
    private Collection $filters;
    public function setFilters(array $filters): void
    {
        $this->filters = new Collection($filters);
    }

    public function create(OffersSetCollection $offersDataSetCollection): OffersSetCollection
    {
        $offers = $this->factory->create($offersDataSetCollection);

        return $this->filters->reduce(
            fn(OffersSetCollection $offersSetCollection, OfferSetsFilter $offerSetsFilter) => $offerSetsFilter->filter($offersSetCollection),
            $offers
        );
    }

}
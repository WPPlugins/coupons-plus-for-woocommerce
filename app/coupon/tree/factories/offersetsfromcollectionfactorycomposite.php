<?php

namespace CouponsPlus\App\Coupon\Tree\Factories;

use CouponsPlus\App\Offers\OffersSetCollection;
use CouponsPlus\Original\Collections\Collection;

abstract class OfferSetsFromCollectionFactoryComposite implements OfferSetsFromCollectionFactory
{
    protected OfferSetsFromCollectionFactory $factory;

    public function __construct(OfferSetsFromCollectionFactory $factory)
    {
        $this->factory = $factory;
    }
}
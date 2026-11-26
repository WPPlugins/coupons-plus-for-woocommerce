<?php

namespace CouponsPlus\App\Coupon\Tree\Factories;

use CouponsPlus\App\Offers\OffersSetCollection;

interface OfferSetsFromCollectionFactory
{
    public function create(OffersSetCollection $offersDataSetCollection) : OffersSetCollection;
}
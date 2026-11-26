<?php

namespace CouponsPlus\App\Coupon\Tree\Factories;

use CouponsPlus\App\Offers\OffersSetCollection;

interface OfferSetsFilter
{
    public function filter(OffersSetCollection $offersDataSetCollection): OffersSetCollection;
}
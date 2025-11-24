<?php

namespace CouponsPlus\App\Coupon\Tree\Abilities;

interface LeafData
{
    public function getAction() : OfferData; 
}
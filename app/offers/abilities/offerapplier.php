<?php

namespace CouponsPlus\App\Offers\Abilities;

interface OfferApplier
{
    public function canHandle($discount): bool;
    public function apply($discount): void;
}